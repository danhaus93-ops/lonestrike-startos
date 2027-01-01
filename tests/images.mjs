// Runs the images pinned in startos/manifest/index.ts the way the package does
// on StartOS: everything in one network namespace, the API on loopback, nginx
// with the config the package renders instead of the image's entrypoint, the
// janitor in the API's image. Needs Docker and Node 24.
//
//   node tests/images.mjs
import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  utimesSync,
  writeFileSync,
  chmodSync,
  existsSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { janitorScript } from '../startos/janitor.ts'
import { renderNginxConfig } from '../startos/nginx.ts'

const manifest = readFileSync(
  new URL('../startos/manifest/index.ts', import.meta.url),
  'utf8',
)
const image = (name) =>
  manifest.match(
    new RegExp(`'(ghcr\\.io/danhaus93-ops/${name}:[^']+@sha256:[0-9a-f]{64})'`),
  )[1]
const API = image('solostrike-api'),
  UI = image('solostrike-ui'),
  CKPOOL = image('lonestrike-ckpool')
const version = readFileSync(
  new URL('../startos/versions/current.ts', import.meta.url),
  'utf8',
).match(/version: '([\d.]+):\d+'/)[1]
const docker = (...a) =>
  execFileSync('docker', a, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const dir = mkdtempSync(join(tmpdir(), 'lonestrike-')),
  started = []
const run = (name, ...a) => {
  started.push(name)
  return docker('run', '-d', '--name', name, ...a)
}
const logs = (name) => {
  try {
    return execFileSync('sh', ['-c', `docker logs ${name} 2>&1 | tail -40`], {
      encoding: 'utf8',
    })
  } catch {
    return ''
  }
}
const ok = (what) => console.log('  ok   ' + what)
for (const d of ['config', 'logs', 'ckpool']) {
  mkdirSync(join(dir, d))
  chmodSync(join(dir, d), 0o777)
}

try {
  assert.ok(
    API.includes(`:v${version}@`) && UI.includes(`:v${version}@`),
    'the images are of the version the package says',
  )
  ok(`the package and its images are ${version}`)

  // One network namespace for all, and only nginx's port reaches the outside
  run(
    'ls-net',
    '-p',
    '127.0.0.1:18080:8080',
    '--entrypoint',
    'sleep',
    API,
    '3600',
  )

  // ── the API, with what startos/main.ts sets that does not need Bitcoin
  run(
    'ls-api',
    '--network',
    'container:ls-net',
    '--user',
    '1000',
    '-w',
    '/app',
    '-v',
    `${dir}/config:/app/config`,
    '-v',
    `${dir}/logs:/var/log/ckpool:ro`,
    '-v',
    `${dir}/ckpool:/etc/ckpool`,
    ...Object.entries({
      NODE_ENV: 'production',
      LS_PLATFORM: 'startos',
      LISTEN_HOST: '127.0.0.1',
      APP_PASSWORD: 'a-test-password-1',
      CKPOOL_LOG_DIR: '/var/log/ckpool',
      CKPOOL_CONFIG_DIR: '/etc/ckpool',
      CONFIG_DIR: '/app/config',
      BITCOIN_RPC_HOST: '127.0.0.1',
      BITCOIN_RPC_PORT: '1',
      BITCOIN_RPC_USER: 'u',
      BITCOIN_RPC_PASS: 'p',
      STRATUM_PORT: '3333',
      STRATUM_PORT_HOBBY: '3334',
      STRATUM_PORT_NICEHASH: '4334',
      STRATUM_PORT_TLS: '49153',
      STRATUM_PORT_SV2: '3336',
      STRATUM_HOST: 'startos.local',
      STRATUM_CHECK_HOST: '127.0.0.1',
    }).flatMap(([k, v]) => ['-e', `${k}=${v}`]),
    '--entrypoint',
    '/usr/local/bin/node',
    API,
    'src/server.js',
  )

  // ── the web server, as the package starts it
  const template = docker(
    'run',
    '--rm',
    '--entrypoint',
    'cat',
    UI,
    '/etc/nginx/templates/default.conf.template',
  )
  writeFileSync(join(dir, 'default.conf'), renderNginxConfig(template))
  run(
    'ls-ui',
    '--network',
    'container:ls-net',
    '-v',
    `${dir}/default.conf:/etc/nginx/conf.d/default.conf:ro`,
    '--entrypoint',
    'nginx',
    UI,
    '-g',
    'daemon off;',
  )
  const get = async (path) => {
    const r = await fetch('http://127.0.0.1:18080' + path)
    return {
      status: r.status,
      type: r.headers.get('content-type') || '',
      text: await r.text(),
    }
  }
  let health
  for (let i = 0; i < 60; i++) {
    try {
      health = await get('/api/health')
      if (health.status === 200) break
    } catch {
      /* not yet */
    }
    await sleep(500)
  }
  assert.equal(health && health.status, 200, 'the API answers through nginx')
  ok('nginx takes the rendered config and reaches the API on loopback')
  const page = await get('/')
  assert.equal(page.status, 200)
  assert.match(page.text, /<title>LoneStrike<\/title>/)
  const coin = await get('/coin.js')
  assert.match(coin.type, /javascript/)
  assert.match(coin.text, /__LS_COIN='btc'/)
  ok('the page is the Bitcoin app')
  for (const src of [
    ...page.text.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
  ].map((m) => m[1]))
    assert.equal((await get(src)).status, 200, src)
  for (const icon of [
    '/apple-touch-icon.png',
    '/icon-192.png',
    '/manifest.webmanifest',
  ])
    assert.equal((await get(icon)).status, 200, icon)
  ok('its scripts, styles and icons are there')
  const mode = JSON.parse((await get('/api/auth/mode')).text)
  assert.deepEqual(
    [mode.mode, mode.platform, mode.coin],
    ['password', 'startos', 'btc'],
  )
  assert.equal((await get('/api/state')).status, 401)
  const login = await fetch('http://127.0.0.1:18080/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: 'a-test-password-1' }),
    }),
    { key } = await login.json()
  assert.ok(key)
  const state = await (
    await fetch('http://127.0.0.1:18080/api/state', {
      headers: { 'x-api-key': key },
    })
  ).json()
  assert.equal(state.version, version)
  ok('it asks for the dashboard password, and knows that it runs on StartOS')
  const ports = await (
    await fetch('http://127.0.0.1:18080/api/ports', {
      headers: { 'x-api-key': key },
    })
  ).json()
  assert.deepEqual(
    [String(ports.main), String(ports.tls), ports.host, ports.platform],
    ['3333', '49153', 'startos.local', 'startos'],
  )
  ok('it shows the ports and the name StartOS gave it')

  // ── the janitor, in the API's image (BusyBox)
  const block = (name, files) => {
    const d = join(dir, 'logs', name)
    mkdirSync(d)
    chmodSync(d, 0o777)
    for (const [f, minutes] of files) {
      writeFileSync(join(d, f), 'x')
      chmodSync(join(d, f), 0o666)
      const t = Date.now() / 1000 - minutes * 60
      utimesSync(join(d, f), t, t)
    }
  }
  block('000e8d0a', [
    ['a.workinfo', 500],
    ['a.sharelog', 500],
  ])
  block('000e8d0b', [
    ['b.workinfo', 20],
    ['b.sharelog', 20],
    ['c.workinfo', 5],
  ])
  mkdirSync(join(dir, 'logs', 'pool'))
  writeFileSync(join(dir, 'logs', 'pool', 'pool.status'), '{}')
  const old = Date.now() / 1000 - 9e4
  utimesSync(join(dir, 'logs', 'pool', 'pool.status'), old, old)
  run(
    'ls-janitor',
    '--network',
    'container:ls-net',
    '--user',
    '1000',
    '-v',
    `${dir}/logs:/var/log/ckpool`,
    '-e',
    'KEEP_HOURS=6',
    '-e',
    'WORKINFO_MINUTES=15',
    '-e',
    'LOG_MAX_MB=50',
    '--entrypoint',
    'sh',
    API,
    '-c',
    janitorScript('/var/log/ckpool'),
  )
  await sleep(4000)
  assert.match(docker('ps', '--format', '{{.Names}}'), /ls-janitor/)
  assert.deepEqual(readdirSync(join(dir, 'logs', '000e8d0b')).sort(), [
    'b.sharelog',
    'c.workinfo',
  ])
  assert.ok(!existsSync(join(dir, 'logs', '000e8d0a', 'a.sharelog')))
  assert.ok(existsSync(join(dir, 'logs', 'pool', 'pool.status')))
  ok('the janitor keeps what is new, and the stats')

  // ── the engine is the one the package names
  const engine = docker(
    'run',
    '--rm',
    '--entrypoint',
    'sh',
    CKPOOL,
    '-c',
    'ckpool --help 2>&1 | head -3; ls -l "$(command -v ckpool)"',
  )
  assert.match(engine, /ckpool/)
  ok('the engine starts')
  console.log('all good')
} catch (e) {
  for (const n of started) console.log(`--- ${n}\n${logs(n)}`)
  throw e
} finally {
  for (const n of started.reverse())
    try {
      docker('rm', '-f', n)
    } catch {
      /* gone */
    }
}

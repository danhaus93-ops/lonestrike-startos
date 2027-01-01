import { readFile } from 'fs/promises'
import { FileHelper, utils } from '@start9labs/start-sdk'
import { manifest as bitcoinManifest } from 'bitcoin-core-startos/startos/manifest'
import {
  rpcCookieName,
  rpcLocalHostId,
  rpcPortLocal,
  rpcVolumeId,
  zmqHostId,
  zmqPortBlock,
} from 'bitcoin-core-startos/startos/utils'
import { socksHostId, socksPort } from 'tor-startos/startos/utils'
import { ckpoolConf, listenUrls, sv2ListenUrls } from './fileModels/ckpool.conf'
import { configJson } from './fileModels/config.json'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { janitorScript } from './janitor'
import { renderNginxConfig } from './nginx'
import { sdk } from './sdk'
import {
  apiConfigDir,
  apiConfigSubpath,
  apiPort,
  appUid,
  bitcoindMountpoint,
  blockpoll,
  ckpoolConfigDir,
  ckpoolConfigSubpath,
  ckpoolLogDir,
  ckpoolLogSubpath,
  highDiffPort,
  highDifficulty,
  hobbyPort,
  mainHostId,
  maxDifficulty,
  minDifficulty,
  poolSignature,
  registryPubkey,
  splitHostPort,
  startDifficulty,
  stratumInterfaceId,
  stratumPort,
  sv2Port,
  tlsPreferredPort,
  uiPort,
  updateInterval,
} from './utils'

// A Bitcoin address as the dashboard saves it, before ckpool is given it.
const looksLikeAddress = (a: unknown): a is string =>
  typeof a === 'string' && /^[A-Za-z0-9]{26,90}$/.test(a)

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting LoneStrike!'))

  /**
   * ======================== Bitcoin ========================
   *
   * bitcoind's own RPC listener and its ZMQ block topic, over the bridge. RPC
   * goes straight to bitcoind, not through its RPC proxy: ckpool asks for a
   * new block template many times a second and never for old blocks, so it
   * needs nothing the proxy adds, and a pruned node works as it is.
   */
  const bitcoindSharesCookie = await sdk
    .getServiceManifest(
      effects,
      'bitcoind',
      (m) => !!m?.volumes.includes(rpcVolumeId),
    )
    .const()
  const rpc = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: rpcLocalHostId,
      internalPort: rpcPortLocal,
    })
    .const()
  const zmq = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: zmqHostId,
      internalPort: zmqPortBlock,
    })
    .const()

  // Until Bitcoin is there, LoneStrike runs nothing and says why. Each read
  // above re-runs this when it changes.
  const waiting = (message: string) =>
    sdk.Daemons.of(effects).addHealthCheck('bitcoin', {
      ready: {
        display: i18n('Bitcoin'),
        fn: () => ({ result: 'loading', message, waiting: true }),
      },
      requires: [],
    })
  if (!bitcoindSharesCookie)
    return waiting(
      i18n('Install Bitcoin, or update it to a version LoneStrike supports'),
    )
  if (!zmq)
    return waiting(
      i18n('Turn on ZMQ in Bitcoin: run the task StartOS shows for it'),
    )
  if (!rpc) return waiting(i18n('Waiting for Bitcoin to start'))

  // The API's subcontainer also mounts Bitcoin's public volume, read-only,
  // for its RPC cookie: a new one each time bitcoind starts, and reading it
  // here restarts LoneStrike with it.
  const apiSub = sdk.SubContainer.of(
    effects,
    { imageId: 'api' },
    sdk.Mounts.of()
      .mountVolume({
        volume: sdk.volumes.main,
        subpath: ckpoolLogSubpath,
        mountpoint: ckpoolLogDir,
        readonly: true,
      })
      .mountVolume({
        volume: sdk.volumes.main,
        subpath: ckpoolConfigSubpath,
        mountpoint: ckpoolConfigDir,
        readonly: false,
      })
      .mountVolume({
        volume: sdk.volumes.main,
        subpath: apiConfigSubpath,
        mountpoint: apiConfigDir,
        readonly: false,
      })
      .mountDependency<typeof bitcoinManifest>({
        dependencyId: 'bitcoind',
        volumeId: rpcVolumeId,
        subpath: null,
        mountpoint: bitcoindMountpoint,
        readonly: true,
      }),
    'api',
  )
  const cookie = await FileHelper.string(
    `${await apiSub.rootfs}${bitcoindMountpoint}/${rpcCookieName}`,
  )
    .read()
    .const(effects)
  const sep = cookie ? cookie.indexOf(':') : -1
  if (!cookie || sep < 1)
    return waiting(i18n('Waiting for Bitcoin to share its RPC cookie'))
  const rpcUser = cookie.slice(0, sep)
  const rpcPass = cookie.slice(sep + 1).trim()

  /**
   * ======================== Addresses ========================
   *
   * The ports StartOS gave each stratum binding (it picks others when a port
   * is taken, by Public Pool say), and the address miners connect to: the
   * server's IP in the home network, else its .local name. Many miners can't
   * look up .local names, so the dashboard's setup asked people to type the
   * IP. The home network is the one the .local name is announced in: a VPN
   * or a tunnel has private addresses, too, that no miner at home reaches.
   */
  const own = await sdk.host
    .getOwn(effects, mainHostId, (host) => {
      const port = (p: number, ssl = false) => {
        const net = host?.bindings[p]?.net
        return (ssl ? net?.assignedSslPort : net?.assignedPort) ?? null
      }
      const addrs =
        host?.bindings[stratumPort]?.interfaces[stratumInterfaceId]?.addressInfo
          ?.nonLocal
      const local = addrs?.filter({
        kind: 'mdns',
        predicate: (h) => !h.ssl,
      }).hostnames[0]
      const ips =
        addrs?.filter({
          kind: 'ipv4',
          visibility: 'private',
          predicate: (h) => !h.ssl,
        }).hostnames ?? []
      const at = local?.metadata.kind === 'mdns' ? local.metadata.gateways : []
      const home =
        ips.find(
          (h) => h.metadata.kind === 'ipv4' && at.includes(h.metadata.gateway),
        ) ?? ips[0]
      const name = home?.hostname ?? local?.hostname ?? null
      return {
        main: port(stratumPort) ?? stratumPort,
        tls: port(stratumPort, true) ?? tlsPreferredPort,
        hobby: port(hobbyPort) ?? hobbyPort,
        highDiff: port(highDiffPort) ?? highDiffPort,
        sv2: port(sv2Port) ?? sv2Port,
        name,
      }
    })
    .const()

  // The API checks the TLS port the way a miner reaches it: through
  // StartOS's TLS port, here on the bridge.
  const tlsBridge = await sdk.host
    .getBridgeAddress(effects, {
      hostId: mainHostId,
      internalPort: stratumPort,
      ssl: true,
    })
    .const()
  const osIp = await sdk.getOsIp(effects)
  const tlsCheck = tlsBridge
    ? splitHostPort(tlsBridge)
    : { host: osIp, port: String(own.tls) }

  // Tor's SOCKS port, for Pulse when the user routes it through Tor. The port
  // is all that is read, so installing Tor later restarts nothing.
  const torPort = await utils.Watchable.combine(
    effects,
    [
      sdk.host.getBridgeAddress(effects, {
        packageId: 'tor',
        hostId: socksHostId,
        internalPort: socksPort,
        fallbackPort: socksPort,
      }),
    ],
    ([address]) => splitHostPort(address).port,
  ).const()

  /**
   * ======================== The dashboard password ========================
   *
   * The API trades it for its API key. Until the Dashboard Password action
   * has made one, the API gets a random password that nobody is shown, so
   * the first browser to arrive cannot pair (the critical task asks for it).
   */
  const password =
    (await storeJson.read((s) => s.dashboardPassword).const(effects)) ||
    utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })

  /**
   * ======================== ckpool's config ========================
   *
   * The connection to Bitcoin and the fixed values, before ckpool reads it.
   * The payout address comes from the dashboard's settings when they have
   * one, as on Umbrel (in solo mode it only pays a miner whose username is
   * not an address; every other miner is paid to its username).
   */
  const payoutAddress = await configJson.read((c) => c.payoutAddress).once()
  await ckpoolConf.merge(
    effects,
    {
      _lonestrike_tpl_version: 3,
      btcd: [{ url: rpc, auth: rpcUser, pass: rpcPass }],
      ...(looksLikeAddress(payoutAddress) ? { btcaddress: payoutAddress } : {}),
      btcsig: poolSignature,
      blockpoll,
      update_interval: updateInterval,
      serverurl: listenUrls,
      sv2url: sv2ListenUrls,
      sv2_authority_key: `${ckpoolConfigDir}/sv2_authority.key`,
      sv2_static_key: `${ckpoolConfigDir}/sv2_static.key`,
      mindiff: minDifficulty,
      startdiff: startDifficulty,
      maxdiff: maxDifficulty,
      highdiff: highDifficulty,
      logdir: ckpoolLogDir,
      zmqblock: `tcp://${zmq}`,
    },
    { allowWriteAfterConst: true },
  )

  /**
   * ======================== The dashboard's web server ========================
   *
   * The UI image renders its nginx config from a template at start, with the
   * API's address. Here the API is on loopback, so the package renders it.
   */
  const uiSub = sdk.SubContainer.of(effects, { imageId: 'ui' }, null, 'ui')
  const template = await readFile(
    await uiSub.subpath('/etc/nginx/templates/default.conf.template'),
    'utf8',
  )
  await uiSub.writeFile(
    '/etc/nginx/conf.d/default.conf',
    renderNginxConfig(template),
  )

  /**
   * ======================== Daemons ========================
   */
  return sdk.Daemons.of(effects)
    .addOneshot('chown', {
      // StartOS mounts volumes owned by root, and the package writes ckpool's
      // config as root. ckpool and the API run as UID 1000: hand them
      // whatever they do not own yet.
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'api' },
        sdk.Mounts.of().mountVolume({
          volume: sdk.volumes.main,
          subpath: null,
          mountpoint: '/data',
          readonly: false,
        }),
        'chown',
      ),
      exec: {
        command: [
          'sh',
          '-c',
          `set -e
mkdir -p /data/${ckpoolConfigSubpath} /data/${ckpoolLogSubpath} /data/${apiConfigSubpath}
find /data/ckpool /data/${apiConfigSubpath} ! -user ${appUid} -exec chown ${appUid}:${appUid} {} +
chmod 640 /data/${ckpoolConfigSubpath}/ckpool.conf`,
        ],
        user: 'root',
      },
      requires: [],
    })
    .addDaemon('ckpool', {
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'ckpool' },
        sdk.Mounts.of()
          .mountVolume({
            volume: sdk.volumes.main,
            subpath: ckpoolConfigSubpath,
            mountpoint: ckpoolConfigDir,
            readonly: false,
          })
          .mountVolume({
            volume: sdk.volumes.main,
            subpath: ckpoolLogSubpath,
            mountpoint: ckpoolLogDir,
            readonly: false,
          }),
        'ckpool',
      ),
      // The image's entrypoint clears ckpool's sockets in /tmp, then runs
      // ckpool --btcsolo --log-shares --config /etc/ckpool/ckpool.conf.
      exec: {
        command: sdk.useEntrypoint(),
        sigtermTimeout: 60_000,
        // The C library gives freed memory back, as on Umbrel: ckpool gets a
        // block template of 4 to 5 MB twice a minute, and would otherwise hold
        // hundreds of MB of old ones.
        env: {
          MALLOC_ARENA_MAX: '1',
          MALLOC_MMAP_THRESHOLD_: '131072',
          MALLOC_TRIM_THRESHOLD_: '131072',
        },
      },
      ready: {
        display: i18n('Stratum Server'),
        gracePeriod: 30_000,
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, stratumPort, {
            successMessage: i18n('Miners can connect'),
            errorMessage: i18n('The stratum server is not listening'),
          }),
      },
      requires: ['chown'],
    })
    .addDaemon('api', {
      subcontainer: apiSub,
      exec: {
        command: ['/usr/local/bin/node', 'src/server.js'],
        cwd: '/app',
        sigtermTimeout: 30_000,
        env: {
          NODE_ENV: 'production',
          LS_PLATFORM: 'startos',
          // Only nginx, in the UI's subcontainer, talks to the API.
          LISTEN_HOST: '127.0.0.1',
          APP_PASSWORD: password,
          CKPOOL_LOG_DIR: ckpoolLogDir,
          CKPOOL_CONFIG_DIR: ckpoolConfigDir,
          CONFIG_DIR: apiConfigDir,
          SS_REGISTRY_PUBKEY: registryPubkey,
          BITCOIN_RPC_HOST: splitHostPort(rpc).host,
          BITCOIN_RPC_PORT: splitHostPort(rpc).port,
          BITCOIN_RPC_USER: rpcUser,
          BITCOIN_RPC_PASS: rpcPass,
          BITCOIN_ZMQ_HASHBLOCK: `tcp://${zmq}`,
          POOL_SIGNATURE: poolSignature,
          START_DIFFICULTY: String(startDifficulty),
          MIN_DIFFICULTY: String(minDifficulty),
          MAX_DIFFICULTY: String(maxDifficulty),
          HIGH_DIFFICULTY: String(highDifficulty),
          BLOCKPOLL: String(blockpoll),
          UPDATE_INTERVAL: String(updateInterval),
          // What the dashboard tells miners to connect to.
          STRATUM_PORT: String(own.main),
          STRATUM_PORT_HOBBY: String(own.hobby),
          STRATUM_PORT_NICEHASH: String(own.highDiff),
          STRATUM_PORT_TLS: String(own.tls),
          STRATUM_PORT_SV2: String(own.sv2),
          ...(own.name ? { STRATUM_HOST: own.name } : {}),
          // Where the API checks those ports: ckpool on loopback, TLS through
          // StartOS.
          STRATUM_CHECK_HOST: '127.0.0.1',
          STRATUM_TLS_CHECK_HOST: tlsCheck.host,
          STRATUM_TLS_CHECK_PORT: tlsCheck.port,
          PULSE_TOR_URL: `socks5h://${osIp}:${torPort}`,
        },
      },
      ready: {
        display: null,
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, apiPort, {
            successMessage: i18n('The dashboard API is ready'),
            errorMessage: i18n('The dashboard API is not ready'),
          }),
      },
      requires: ['chown', 'ckpool'],
    })
    .addDaemon('janitor', {
      subcontainer: sdk.SubContainer.of(
        effects,
        { imageId: 'api' },
        sdk.Mounts.of().mountVolume({
          volume: sdk.volumes.main,
          subpath: ckpoolLogSubpath,
          mountpoint: ckpoolLogDir,
          readonly: false,
        }),
        'janitor',
      ),
      exec: {
        command: ['sh', '-c', janitorScript(ckpoolLogDir)],
        env: { KEEP_HOURS: '6', WORKINFO_MINUTES: '15', LOG_MAX_MB: '50' },
      },
      ready: {
        display: null,
        fn: () => ({ result: 'success', message: null }),
      },
      requires: ['chown'],
    })
    .addDaemon('ui', {
      subcontainer: uiSub,
      exec: { command: ['nginx', '-g', 'daemon off;'] },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The dashboard is ready'),
            errorMessage: i18n('The dashboard is not ready'),
          }),
      },
      requires: ['api'],
    })
})

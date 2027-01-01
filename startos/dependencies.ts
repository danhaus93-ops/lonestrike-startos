import { autoconfig } from 'bitcoin-core-startos/startos/actions/config/autoconfig'
import { configJson } from './fileModels/config.json'
import { i18n } from './i18n'
import { bitcoindDescription, torDescription } from './manifest/i18n'
import { sdk } from './sdk'

// Bitcoin: block templates and block submission over RPC, new blocks over ZMQ.
// The versions are the ones that publish the RPC cookie on their `public`
// volume and have the ZMQ setting (the same range as Public Pool).
const bitcoind = sdk.Dependency.required('bitcoind', {
  description: bitcoindDescription,
  metadata: {
    title: 'Bitcoin',
    icon: 'https://raw.githubusercontent.com/Start9Labs/bitcoin-core-startos/feec0b1dae42961a257948fe39b40caf8672fce1/dep-icon.svg',
  },
  versionRange:
    '(>=28.4:42 && <29) || (>=29.5:4 && <30) || (>=30.4:4 && <31) || >=31.2:4 || >=#knotsprerdts:29.3:33 || >=#roots:29.4:1',
  kind: 'running',
  healthChecks: ['bitcoind'],
}).withInit(async (effects) => {
  await sdk.action.createTask(effects, 'bitcoind', autoconfig, 'critical', {
    input: {
      kind: 'partial',
      accept: [{ zmqEnabled: true }],
      set: { zmqEnabled: true },
    },
    reason: i18n(
      'Turn on ZMQ in Bitcoin, so LoneStrike hears about new blocks',
    ),
    when: { condition: 'input-not-matches', once: false },
  })
})

// Tor: only when the user routes Pulse through it (Settings → Pulse → Route
// via Tor in the dashboard). Pulse falls back to a direct connection while
// Tor is not running.
const tor = sdk.Dependency.optional('tor', {
  description: torDescription,
  metadata: {
    title: 'Tor',
    icon: 'https://raw.githubusercontent.com/Start9Labs/tor-startos/65faea17febc739d910e8c26ff4e61f6333487a8/icon.svg',
  },
  kind: 'running',
  versionRange: '>=0.4.9.17:4',
  healthChecks: [],
  enabled: async ({ effects }) =>
    !!(await configJson.read((c) => c.pulseTorEnabled).const(effects)),
})

export const dependencies = sdk.Dependencies.of()
  .addDependency(bitcoind)
  .addDependency(tor)

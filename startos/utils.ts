// Constants shared across this package's startos/ code.

/**
 * One host carries the dashboard and every stratum port, so they share the
 * server's addresses: a miner connects to the same name or IP the dashboard is
 * opened at, on the stratum port.
 */
export const mainHostId = 'main'

// Ports inside the container. They are the same as on Umbrel.
export const uiPort = 8080
export const apiPort = 3001
/** Stratum V1 for any miner. StartOS adds a TLS port in front of it. */
export const stratumPort = 3333
/** Stratum V1 again, on a second port for small miners (works the same). */
export const hobbyPort = 3334
/** Stratum V1 starting at 500,000 difficulty, for rented hashrate. */
export const highDiffPort = 4334
/** Stratum V2 (Noise-encrypted). */
export const sv2Port = 3336
/** The external port StartOS's TLS port in front of `stratumPort` asks for. */
export const tlsPreferredPort = 4333

// Interface ids, exported on `mainHostId`.
export const uiInterfaceId = 'ui'
export const stratumInterfaceId = 'stratum'
export const hobbyInterfaceId = 'stratum-hobby'
export const highDiffInterfaceId = 'stratum-high-diff'
export const sv2InterfaceId = 'stratum-v2'

// Where the data lives on the `main` volume, and where each container sees it
// (the same paths as the Umbrel compose file).
export const ckpoolConfigSubpath = 'ckpool/config'
export const ckpoolLogSubpath = 'ckpool/logs'
export const apiConfigSubpath = 'config'
export const ckpoolConfigDir = '/etc/ckpool'
export const ckpoolLogDir = '/var/log/ckpool'
export const apiConfigDir = '/app/config'

/** Where the API's subcontainer sees Bitcoin's `public` volume (its RPC cookie). */
export const bitcoindMountpoint = '/mnt/bitcoind'

/** ckpool and the API run as this user in their images. */
export const appUid = 1000

/** The coinbase signature: blocks found say they came from LoneStrike on StartOS. */
export const poolSignature = 'LoneStrike on StartOS/'

/** The developer's alias-registry key (the same one the Umbrel app uses). */
export const registryPubkey =
  '5bf81c72c7e55ccf53698185691e55a47159a5cce6343fa1f558405ea623a362'

// The engine's difficulty settings, the same as on Umbrel.
export const startDifficulty = 10000
export const minDifficulty = 1
export const maxDifficulty = 0
export const highDifficulty = 500000
export const blockpoll = 50
export const updateInterval = 30

/** Placeholder payout address until the user sets theirs (never paid in solo mode). */
export const placeholderAddress = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'

/**
 * Splits a bridge address (`host:port`, an IPv6 host in brackets) into its
 * host and port.
 */
export function splitHostPort(addr: string): { host: string; port: string } {
  const at = addr.lastIndexOf(':')
  return { host: addr.slice(0, at), port: addr.slice(at + 1) }
}

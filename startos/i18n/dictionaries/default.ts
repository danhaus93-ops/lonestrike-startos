export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting LoneStrike!': 0,
  Bitcoin: 1,
  'Install Bitcoin, or update it to a version LoneStrike supports': 2,
  'Turn on ZMQ in Bitcoin: run the task StartOS shows for it': 3,
  'Waiting for Bitcoin to start': 4,
  'Waiting for Bitcoin to share its RPC cookie': 5,
  'Stratum Server': 6,
  'Miners can connect': 7,
  'The stratum server is not listening': 8,
  'The dashboard API is ready': 9,
  'The dashboard API is not ready': 10,
  'Web Interface': 11,
  'The dashboard is ready': 12,
  'The dashboard is not ready': 13,

  // interfaces.ts
  Dashboard: 14,
  'The LoneStrike dashboard: your miners, hashrate, block odds and settings': 15,
  Stratum: 16,
  'Where miners connect, with your Bitcoin address as the username. Also offered over TLS.': 17,
  'Stratum (hobby)': 18,
  'The same as Stratum, on a second port for small miners such as Bitaxe and NerdQAxe': 19,
  'Stratum (high difficulty)': 20,
  'Stratum starting at 500,000 difficulty, for NiceHash and other rented hashrate': 21,
  'Stratum V2': 22,
  "Encrypted Stratum V2. The full address, with the pool's key, is on the dashboard's Stratum card.": 23,

  // dependencies.ts
  'Turn on ZMQ in Bitcoin, so LoneStrike hears about new blocks': 24,

  // actions/dashboardPassword.ts
  'Dashboard Password': 25,
  'Make a new password for the LoneStrike dashboard and show it. A browser enters it once to pair. LoneStrike restarts to use it, so miners reconnect.': 26,
  'Replaces the current dashboard password.': 27,
  'Open the dashboard and enter this password to pair your browser.': 28,

  // init/watchPassword.ts
  'Run Dashboard Password to get the password the LoneStrike dashboard asks for': 29,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict

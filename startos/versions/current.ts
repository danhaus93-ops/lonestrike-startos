import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.4:0',
  releaseNotes: {
    en_US: 'First release of LoneStrike for StartOS',
    es_ES: 'Primera versión de LoneStrike para StartOS',
    de_DE: 'Erste Version von LoneStrike für StartOS',
    pl_PL: 'Pierwsze wydanie LoneStrike dla StartOS',
    fr_FR: 'Première version de LoneStrike pour StartOS',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.63:0',
  releaseNotes: {
    en_US:
      'LoneStrike 3.9.63, the same version as on Umbrel: new looks, 19 languages, trophies, miner care and a manual',
    es_ES:
      'LoneStrike 3.9.63, la misma versión que en Umbrel: nuevos temas, 19 idiomas, trofeos, cuidado de mineros y un manual',
    de_DE:
      'LoneStrike 3.9.63, dieselbe Version wie auf Umbrel: neue Designs, 19 Sprachen, Trophäen, Miner-Pflege und ein Handbuch',
    pl_PL:
      'LoneStrike 3.9.63, ta sama wersja co na Umbrelu: nowe motywy, 19 języków, trofea, opieka nad koparkami i podręcznik',
    fr_FR:
      'LoneStrike 3.9.63, la même version que sur Umbrel : nouveaux thèmes, 19 langues, trophées, suivi des mineurs et un manuel',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.68:0',
  releaseNotes: {
    en_US:
      'LoneStrike 3.9.68, the same version as on Umbrel: smart plugs, reporting a problem from inside the app, and Pulse finds relays that work',
    es_ES:
      'LoneStrike 3.9.68, la misma versión que en Umbrel: enchufes inteligentes, avisar de un problema desde la propia app, y Pulse encuentra relés que funcionan',
    de_DE:
      'LoneStrike 3.9.68, dieselbe Version wie auf Umbrel: smarte Steckdosen, Probleme direkt in der App melden, und Pulse findet Relays, die funktionieren',
    pl_PL:
      'LoneStrike 3.9.68, ta sama wersja co na Umbrelu: inteligentne gniazdka, zgłaszanie problemów prosto z aplikacji, a Pulse znajduje działające przekaźniki',
    fr_FR:
      'LoneStrike 3.9.68, la même version que sur Umbrel : prises connectées, signaler un problème depuis l’app, et Pulse trouve des relais qui fonctionnent',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

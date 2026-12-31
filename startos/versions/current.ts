import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.70:0',
  releaseNotes: {
    en_US:
      'LoneStrike 3.9.70, the same version as on Umbrel: numbers can be typed again on a phone, and an Antminer S19 XP with TNA-OS gets a page made for phones',
    es_ES:
      'LoneStrike 3.9.70, la misma versión que en Umbrel: se pueden volver a escribir números en el móvil, y un Antminer S19 XP con TNA-OS tiene una página hecha para el móvil',
    de_DE:
      'LoneStrike 3.9.70, dieselbe Version wie auf Umbrel: Zahlen lassen sich am Handy wieder eintippen, und ein Antminer S19 XP mit TNA-OS bekommt eine eigene Seite fürs Handy',
    pl_PL:
      'LoneStrike 3.9.70, ta sama wersja co na Umbrelu: liczby znów można wpisywać na telefonie, a Antminer S19 XP z TNA-OS ma własną stronę na telefon',
    fr_FR:
      'LoneStrike 3.9.70, la même version que sur Umbrel : on peut de nouveau saisir des nombres sur un téléphone, et un Antminer S19 XP sous TNA-OS a sa propre page pour téléphone',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

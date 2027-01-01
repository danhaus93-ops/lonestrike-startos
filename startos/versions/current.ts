import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.71:0',
  releaseNotes: {
    en_US:
      'LoneStrike 3.9.71, the same version as on Umbrel: the top of the screen says when your Bitcoin node is gone or the pool has stopped, and the card of a rental goes on striking',
    es_ES:
      'LoneStrike 3.9.71, la misma versión que en Umbrel: la parte de arriba de la pantalla avisa cuando tu nodo de Bitcoin no responde o el pool se ha parado, y la tarjeta de un alquiler sigue golpeando',
    de_DE:
      'LoneStrike 3.9.71, dieselbe Version wie auf Umbrel: Oben auf dem Bildschirm steht jetzt, wenn dein Bitcoin-Node nicht antwortet oder der Pool steht, und die Karte einer Miete schlägt weiter zu',
    pl_PL:
      'LoneStrike 3.9.71, ta sama wersja co na Umbrelu: góra ekranu mówi, kiedy twój węzeł Bitcoina nie odpowiada albo pool stanął, a karta wynajętej mocy dalej uderza',
    fr_FR:
      'LoneStrike 3.9.71, la même version que sur Umbrel : le haut de l’écran indique quand votre nœud Bitcoin ne répond plus ou que le pool est arrêté, et la carte d’une location continue de frapper',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

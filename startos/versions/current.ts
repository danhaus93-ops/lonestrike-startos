import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.9.73:0',
  releaseNotes: {
    en_US:
      'LoneStrike 3.9.73, the same version as on Umbrel: whatever you paste as the address of your server, only the address goes into the QR codes for your miners, and its IP is filled in from the start',
    es_ES:
      'LoneStrike 3.9.73, la misma versión que en Umbrel: pegues lo que pegues como dirección de tu servidor, en los códigos QR para tus mineros solo entra la dirección, y su IP ya está puesta desde el principio',
    de_DE:
      'LoneStrike 3.9.73, dieselbe Version wie auf Umbrel: Was du auch als Adresse deines Servers einfügst, in die QR-Codes für deine Miner kommt nur die Adresse, und seine IP steht von Anfang an da',
    pl_PL:
      'LoneStrike 3.9.73, ta sama wersja co na Umbrelu: cokolwiek wkleisz jako adres swojego serwera, do kodów QR dla koparek trafia tylko sam adres, a jego IP jest wpisane od początku',
    fr_FR:
      'LoneStrike 3.9.73, la même version que sur Umbrel : quoi que vous colliez comme adresse de votre serveur, seule l’adresse va dans les codes QR pour vos mineurs, et son IP est remplie dès le départ',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

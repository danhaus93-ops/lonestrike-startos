import { sdk } from './sdk'

// Hex digits for the engine's per-block share-log folders (8 hex digits).
const hex = '[0-9a-f]'

/**
 * Everything but ckpool's per-block share logs and its main log. Those are
 * large, the dashboard reads only the last two hours of them, and the janitor
 * deletes them after six hours anyway. What a restore brings back: the dashboard's
 * settings, API key and history, ckpool's config and Stratum V2 keys, its
 * pool and per-user stats, and the dashboard password.
 */
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withOptions()
    .addVolume('main', {
      options: {
        delete: true,
        exclude: [`/ckpool/logs/${hex.repeat(8)}/`, '/ckpool/logs/ckpool.log'],
      },
    })
    .addVolume('startos'),
)

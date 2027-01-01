import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { apiConfigSubpath } from '../utils'

/**
 * The dashboard's own settings file, written by its API. The package seeds it
 * on install (Pulse and the alias registry start off, as on Umbrel) and
 * otherwise only reads it: the payout address, so ckpool starts with it, and
 * whether the user routes Pulse through Tor. Loose at every level, so the
 * API's other settings are never touched.
 */
const shape = z.looseObject({
  payoutAddress: z.string().optional().catch(undefined),
  pulseTorEnabled: z.boolean().optional().catch(undefined),
})

export const configJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: `${apiConfigSubpath}/config.json` },
  shape,
)

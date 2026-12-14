import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// This package's own state, on the `startos` volume, which no container mounts.
const shape = z.looseObject({
  /** The password the dashboard trades for its API key (APP_PASSWORD). */
  dashboardPassword: z.string().optional().catch(undefined),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)

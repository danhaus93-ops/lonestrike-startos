import { mkdir } from 'fs/promises'
import { configJson } from '../fileModels/config.json'
import { sdk } from '../sdk'
import {
  apiConfigSubpath,
  ckpoolConfigSubpath,
  ckpoolLogSubpath,
} from '../utils'

/**
 * On install only: the data folders, and the dashboard's settings with Pulse
 * and the alias registry off, as on Umbrel. The user turns them on under
 * Settings → Privacy. Main hands the folders to the containers' user on
 * every start.
 */
export const seedFiles = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return

  for (const sub of [ckpoolConfigSubpath, ckpoolLogSubpath, apiConfigSubpath]) {
    await mkdir(sdk.volumes.main.subpath(sub), { recursive: true })
  }
  if (!(await configJson.read().once())) {
    await configJson.write(effects, {
      privacy: { pulse: false, registry: false },
    })
  }
})

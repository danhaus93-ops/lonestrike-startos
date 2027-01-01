import { dashboardPassword } from '../actions/dashboardPassword'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

// Until a dashboard password exists, a critical task asks for one.
export const watchPassword = sdk.setupOnInit(async (effects) => {
  const password = await storeJson
    .read((s) => s.dashboardPassword)
    .const(effects)

  if (!password) {
    await sdk.action.createOwnTask(effects, dashboardPassword, 'critical', {
      reason: i18n(
        'Run Dashboard Password to get the password the LoneStrike dashboard asks for',
      ),
    })
  }
})

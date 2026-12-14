import { utils } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

/**
 * Makes the password the dashboard asks for, stores it and shows it. The
 * dashboard's API trades it for its API key: a browser enters it once to
 * pair. Rotating it leaves browsers that already paired as they are, since
 * they hold the key, not the password.
 */
export const dashboardPassword = sdk.Action.withoutInput(
  'dashboard-password',

  async ({ effects }) => ({
    name: i18n('Dashboard Password'),
    description: i18n(
      'Make a new password for the LoneStrike dashboard and show it. A browser enters it once to pair. LoneStrike restarts to use it, so miners reconnect.',
    ),
    warning: (await storeJson.read((s) => s.dashboardPassword).const(effects))
      ? i18n('Replaces the current dashboard password.')
      : null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const password = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    await storeJson.merge(effects, { dashboardPassword: password })

    return {
      version: '1',
      title: i18n('Dashboard Password'),
      message: i18n(
        'Open the dashboard and enter this password to pair your browser.',
      ),
      result: {
        type: 'single',
        value: password,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)

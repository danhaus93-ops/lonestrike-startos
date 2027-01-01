import { sdk } from '../sdk'
import { dashboardPassword } from './dashboardPassword'

export const actions = sdk.Actions.of().addAction(dashboardPassword)

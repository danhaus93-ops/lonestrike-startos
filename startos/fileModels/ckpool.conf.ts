import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import {
  blockpoll,
  ckpoolConfigDir,
  ckpoolConfigSubpath,
  ckpoolLogDir,
  highDiffPort,
  highDifficulty,
  hobbyPort,
  maxDifficulty,
  minDifficulty,
  placeholderAddress,
  poolSignature,
  startDifficulty,
  stratumPort,
  sv2Port,
  updateInterval,
} from '../utils'

/**
 * ckpool's config: LoneStrike's template v3, the same keys as on Umbrel.
 *
 * Two writers share it. `main` sets the connection to Bitcoin and the fixed
 * values below before every start; the dashboard's API rewrites it (keeping
 * every key) when the payout address is saved. ckpool reads it only when it
 * starts. Every level is loose, so keys this model does not name survive.
 */
const btcd = z.looseObject({
  url: z.string().catch(''),
  auth: z.string().catch(''),
  pass: z.string().catch(''),
})

export const listenUrls = [
  `0.0.0.0:${stratumPort}`,
  `0.0.0.0:${hobbyPort}`,
  `0.0.0.0:${highDiffPort}`,
]
export const sv2ListenUrls = [`0.0.0.0:${sv2Port}`]

const shape = z.looseObject({
  _lonestrike_tpl_version: z.number().catch(3),
  btcd: z.array(btcd).catch([]),
  btcaddress: z.string().catch(placeholderAddress),
  btcsig: z.string().catch(poolSignature),
  blockpoll: z.number().catch(blockpoll),
  update_interval: z.number().catch(updateInterval),
  serverurl: z.array(z.string()).catch(listenUrls),
  sv2url: z.array(z.string()).catch(sv2ListenUrls),
  sv2_authority_key: z.string().catch(`${ckpoolConfigDir}/sv2_authority.key`),
  sv2_static_key: z.string().catch(`${ckpoolConfigDir}/sv2_static.key`),
  mindiff: z.number().catch(minDifficulty),
  startdiff: z.number().catch(startDifficulty),
  maxdiff: z.number().catch(maxDifficulty),
  highdiff: z.number().catch(highDifficulty),
  logdir: z.string().catch(ckpoolLogDir),
  zmqblock: z.string().catch(''),
})

export const ckpoolConf = FileHelper.json(
  { base: sdk.volumes.main, subpath: `${ckpoolConfigSubpath}/ckpool.conf` },
  shape,
)

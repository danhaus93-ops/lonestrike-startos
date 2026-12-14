import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  highDiffInterfaceId,
  highDiffPort,
  hobbyInterfaceId,
  hobbyPort,
  mainHostId,
  stratumInterfaceId,
  stratumPort,
  sv2InterfaceId,
  sv2Port,
  tlsPreferredPort,
  uiInterfaceId,
  uiPort,
} from './utils'

// Stratum URLs carry their scheme, so the addresses StartOS shows can be
// pasted into a miner as they are.
const stratumScheme = { ssl: 'stratum+ssl', noSsl: 'stratum+tcp' }

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  // One host for the dashboard and every stratum port, so they share the
  // server's addresses.
  const multi = sdk.MultiHost.of(effects, mainHostId)

  // The dashboard
  const uiOrigin = await multi.bindPort(uiPort, { protocol: 'http' })
  const ui = sdk.createInterface(effects, {
    name: i18n('Dashboard'),
    id: uiInterfaceId,
    description: i18n(
      'The LoneStrike dashboard: your miners, hashrate, block odds and settings',
    ),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })
  const uiReceipt = await uiOrigin.export([ui])

  // Stratum V1, plain on 3333, with TLS that StartOS adds in front of it. The
  // plain port stays on regular LAN gateways (secure: ssl false); stratum
  // has no encryption of its own.
  const stratumOrigin = await multi.bindPort(stratumPort, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: stratumPort,
    addSsl: { preferredExternalPort: tlsPreferredPort, alpn: null },
    secure: { ssl: false },
  })
  const stratum = sdk.createInterface(effects, {
    name: i18n('Stratum'),
    id: stratumInterfaceId,
    description: i18n(
      'Where miners connect, with your Bitcoin address as the username. Also offered over TLS.',
    ),
    type: 'api',
    masked: false,
    schemeOverride: stratumScheme,
    username: null,
    path: '',
    query: {},
  })
  const stratumReceipt = await stratumOrigin.export([stratum])

  // The same stratum on a second port, for small miners such as Bitaxe.
  const hobbyOrigin = await multi.bindPort(hobbyPort, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: hobbyPort,
    addSsl: null,
    secure: { ssl: false },
  })
  const hobby = sdk.createInterface(effects, {
    name: i18n('Stratum (hobby)'),
    id: hobbyInterfaceId,
    description: i18n(
      'The same as Stratum, on a second port for small miners such as Bitaxe and NerdQAxe',
    ),
    type: 'api',
    masked: false,
    schemeOverride: stratumScheme,
    username: null,
    path: '',
    query: {},
  })
  const hobbyReceipt = await hobbyOrigin.export([hobby])

  // Stratum starting at 500,000 difficulty, for rented hashrate.
  const highDiffOrigin = await multi.bindPort(highDiffPort, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: highDiffPort,
    addSsl: null,
    secure: { ssl: false },
  })
  const highDiff = sdk.createInterface(effects, {
    name: i18n('Stratum (high difficulty)'),
    id: highDiffInterfaceId,
    description: i18n(
      'Stratum starting at 500,000 difficulty, for NiceHash and other rented hashrate',
    ),
    type: 'api',
    masked: false,
    schemeOverride: stratumScheme,
    username: null,
    path: '',
    query: {},
  })
  const highDiffReceipt = await highDiffOrigin.export([highDiff])

  // Stratum V2. Its Noise encryption is its own, so the port is exposed as
  // it is (secure: ssl false).
  const sv2Origin = await multi.bindPort(sv2Port, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: sv2Port,
    addSsl: null,
    secure: { ssl: false },
  })
  const sv2 = sdk.createInterface(effects, {
    name: i18n('Stratum V2'),
    id: sv2InterfaceId,
    description: i18n(
      "Encrypted Stratum V2. The full address, with the pool's key, is on the dashboard's Stratum card.",
    ),
    type: 'api',
    masked: false,
    schemeOverride: { ssl: null, noSsl: 'stratum2+tcp' },
    username: null,
    path: '',
    query: {},
  })
  const sv2Receipt = await sv2Origin.export([sv2])

  return [uiReceipt, stratumReceipt, hobbyReceipt, highDiffReceipt, sv2Receipt]
})

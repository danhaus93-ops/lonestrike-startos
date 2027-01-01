import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'lonestrike',
  title: 'LoneStrike',
  license: 'AGPL-3.0',
  packageRepo: 'https://github.com/danhaus93-ops/lonestrike-startos',
  upstreamRepo: 'https://github.com/danhaus93-ops/solostrike-umbrel',
  marketingUrl: 'https://github.com/danhaus93-ops/solostrike-umbrel',
  donationUrl: null,
  description: { short, long },
  // `main` holds ckpool's config and share logs and the dashboard's settings;
  // `startos` holds this package's own state (the dashboard password) and is
  // mounted into no container.
  volumes: ['main', 'startos'],
  images: {
    // The engine: ckpool in solo mode with LoneStrike's Stratum V2 patches,
    // built by github.com/danhaus93-ops/lonestrike-ckpool.
    ckpool: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/lonestrike-ckpool:v1.9.2-c7f288b-r14@sha256:5943bc6acaad97c3ac5e18c06341ec591256a1c13d8c21dd6fc8db71f2e109be',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard's API (Node). Also runs the share-log janitor.
    api: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-api:v3.9.71@sha256:5202e5d3fd20302c4756337a8a7d4c1bc1754369a48e583d1e1c53f6194180ab',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard itself, served by nginx.
    ui: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-ui:v3.9.71@sha256:6dc750f2455f50e3a10d11508e63662eed3fb759661c1f7ce6f644a4c1d1f00f',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})

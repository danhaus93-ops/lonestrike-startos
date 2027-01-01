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
          'ghcr.io/danhaus93-ops/solostrike-api:v3.9.73@sha256:e42bc54057a8d80d30c58b99cdb3d853a6763b302f166940caf6b7b8821d377b',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard itself, served by nginx.
    ui: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-ui:v3.9.73@sha256:1d9b0dd624f3c9587af7c378f36c121d5e07b202aeaefc61e701fb3b0cb19807',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})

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
          'ghcr.io/danhaus93-ops/solostrike-api:v3.9.70@sha256:0acd388795c0f1daf9e301223e3ebece6bd982d546051595f63b4545aba7f767',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard itself, served by nginx.
    ui: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-ui:v3.9.70@sha256:a1576256f9f353764479dc0f24164c9cf306c74ccd2ea5170aeca302517fc841',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})

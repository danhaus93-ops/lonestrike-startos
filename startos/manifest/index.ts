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
          'ghcr.io/danhaus93-ops/lonestrike-ckpool:v1.2.0-216-c6650dd-r6@sha256:1b5d99c9ad80f697f21fcfd89e4222481c02fbcddc55eaf473732be7c3c9de0c',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard's API (Node). Also runs the share-log janitor.
    api: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-api:v3.9.4@sha256:27452f6035026c701ae02b4fd944c0608cd38146d35687b42ddee1e511a29b04',
      },
      arch: ['x86_64', 'aarch64'],
    },
    // The dashboard itself, served by nginx.
    ui: {
      source: {
        dockerTag:
          'ghcr.io/danhaus93-ops/solostrike-ui:v3.9.4@sha256:a26c5f128cda0ec479e097a07f739a58d075e6179712f63ee4706b34bf99a9c3',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})

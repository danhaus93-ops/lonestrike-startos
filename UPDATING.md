# Updating the upstream version

Upstream is LoneStrike's three images, pinned by tag and multi-arch index digest in `startos/manifest/index.ts`. The API and UI images are built and published by [danhaus93-ops/solostrike-umbrel](https://github.com/danhaus93-ops/solostrike-umbrel) for each release, and its CI pins their digests in the community app's `danhaus93-solostrike/docker-compose.yml`. The engine image is built by [danhaus93-ops/lonestrike-ckpool](https://github.com/danhaus93-ops/lonestrike-ckpool) and changes less often.

## Determining the upstream version

The current release is the `version` in `danhaus93-solostrike/umbrel-app.yml` on solostrike-umbrel's `main`, and the images and digests it ships are in `danhaus93-solostrike/docker-compose.yml` beside it:

```bash
gh api repos/danhaus93-ops/solostrike-umbrel/contents/danhaus93-solostrike/docker-compose.yml \
  -H 'Accept: application/vnd.github.raw' | grep -E 'image: ghcr.io/danhaus93-ops/(lonestrike-ckpool|solostrike-(api|ui)):'
```

## Applying the bump

1. Copy the three `image:` values for `lonestrike-ckpool`, `solostrike-api` and `solostrike-ui` (tag and `@sha256:` digest) into the matching `dockerTag` fields of `startos/manifest/index.ts`. They are index digests, so they cover both architectures. Skip `solostrike-stunnel`: StartOS provides the TLS port.
2. Set `version` in `startos/versions/current.ts` to the new upstream version with revision `:0`, for example `3.9.5:0`.
3. If the release adds an environment variable to the `api` or `ckpool` service in the compose file, add it to that daemon's `env` in `startos/main.ts`; if it changes the ckpool config template (`_lonestrike_tpl_version`), mirror the new keys in `startos/fileModels/ckpool.conf.ts`.
4. If it changes the `janitor` service's script or settings, copy them to `startos/janitor.ts` and the `janitor` daemon's `env` (a `$$` there is a `$` here).
5. If the UI image's nginx template uses a new name (its `NGINX_ENVSUBST_FILTER` in the UI's Dockerfile lists them), add its value to `startos/nginx.ts`. Without it nginx does not start.

`tests/images.mjs` runs the pinned images the way the package does (nginx with the rendered template, the API on loopback, the janitor), and CI runs it for every pull request. It fails when one of the steps above was missed.

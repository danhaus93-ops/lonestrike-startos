<p align="center">
  <img src="icon.svg" alt="LoneStrike Logo" width="21%">
</p>

# LoneStrike on StartOS

> Everything not listed in this document should behave the same as upstream
> LoneStrike. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

LoneStrike is a solo Bitcoin mining pool with a real-time dashboard: the ckpool-solo engine with LoneStrike's Stratum V2 patches, a Node API and a React dashboard. Upstream: [danhaus93-ops/solostrike-umbrel](https://github.com/danhaus93-ops/solostrike-umbrel), where it ships as an Umbrel app.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs upstream's own images, unmodified and pinned by digest, for x86_64 and aarch64. Umbrel's `init-permissions` and `stunnel` containers are not used: the package does their work itself, and StartOS provides the TLS port.

| Subcontainer | Image | Runs | User |
| --- | --- | --- | --- |
| `chown` (oneshot) | `solostrike-api` | Creates the data folders and hands anything not owned by UID 1000 to it | root |
| `ckpool` | `lonestrike-ckpool` | The image's entrypoint: clears ckpool's sockets in `/tmp`, then `ckpool --btcsolo --log-shares --config /etc/ckpool/ckpool.conf` | 1000 |
| `api` | `solostrike-api` | `node src/server.js` in `/app`, listening on 127.0.0.1:3001 only | 1000 |
| `janitor` | `solostrike-api` | Upstream's share-log cleanup script, every 15 minutes (`sh -c`), unchanged | 1000 |
| `ui` | `solostrike-ui` | `nginx -g 'daemon off;'` on 8080, serving the dashboard and proxying `/api/` to the API | 101 |

The UI image normally renders its nginx config from a template at container start. The package bypasses that entrypoint and renders the same template itself (`startos/nginx.ts`), with the API at 127.0.0.1 and `LS_COIN=btc`. ckpool gets the same `MALLOC_*` settings as on Umbrel, so it hands freed memory back. All subcontainers share one network namespace, so the API, the stratum checks and nginx reach each other on loopback.

## Volume and Data Layout

Two volumes. Everything the pool and dashboard keep is on `main`; `startos` holds the package's own state and is mounted into no container.

| Volume path | Mounted at | Mounted in | Contents |
| --- | --- | --- | --- |
| `main:ckpool/config` | `/etc/ckpool` | `ckpool`, `api` (read-write) | `ckpool.conf`, the Stratum V2 key files |
| `main:ckpool/logs` | `/var/log/ckpool` | `ckpool`, `janitor` (read-write), `api` (read-only) | ckpool's log, `pool/` and `users/` stats, one folder of share logs per block |
| `main:config` | `/app/config` | `api` | The dashboard's settings (`config.json`), API key, device key, Pulse identity, history |
| `startos:store.json` | — | — | The dashboard password |

Bitcoin's `public` volume is mounted read-only at `/mnt/bitcoind` in the `api` subcontainer, for its RPC cookie (see [Dependencies](#dependencies)). The API itself does not read it.

## File Models

Three files, all JSON.

- **`main:ckpool/config/ckpool.conf`** (ckpool's config). Before every start, the package writes the connection to Bitcoin (`btcd` with the RPC cookie's user and password, `zmqblock`), the payout address from the dashboard's settings when they have one (`btcaddress`), and the fixed values: listen addresses (`0.0.0.0` on 3333, 3334, 4334 and 3336), key paths, log directory, signature `LoneStrike on StartOS/`, and the difficulty and polling settings. The API rewrites the file too, keeping every key, when it starts and when the payout address is saved; ckpool reads it only at start. Hand edits to the keys above do not survive a start; other keys do.
- **`main:config/config.json`** (the dashboard's settings, owned by its API). The package writes it once, on install, with Pulse and the alias registry off (`{"privacy":{"pulse":false,"registry":false}}`), and otherwise only reads it: `payoutAddress` for `ckpool.conf`, and `pulseTorEnabled` to decide whether Tor is needed.
- **`startos:store.json`**. `dashboardPassword`, written by the Dashboard Password action. Changing it restarts the service.

The API is configured by environment variables, set on every start. The ones that differ from Umbrel: `LS_PLATFORM=startos` (the dashboard names StartOS, not Umbrel), `LISTEN_HOST=127.0.0.1`, `APP_PASSWORD` (the dashboard password; a random one nobody is shown until the action has run), `STRATUM_PORT*` (the ports StartOS assigned), `STRATUM_HOST` (the server's IP in the home network, else its `.local` name, which the dashboard gives miners: many of them can't look up `.local` names), `STRATUM_CHECK_HOST=127.0.0.1`, `STRATUM_TLS_CHECK_HOST`/`PORT` (StartOS's TLS port on the bridge), `PULSE_TOR_URL` (Tor's SOCKS port on the bridge), `POOL_SIGNATURE=LoneStrike on StartOS/`, and the `BITCOIN_RPC_*` and `BITCOIN_ZMQ_HASHBLOCK` values above.

## Dependencies

- **Bitcoin** (`bitcoind`, required, must be running with its `bitcoind` health check passing). LoneStrike uses bitcoind's own RPC listener (`rpc-local`, not the RPC proxy: ckpool polls it many times a second and never asks for old blocks) and its ZMQ block topic, both on the bridge, and authenticates with bitcoind's RPC cookie from its `public` volume. A new cookie each time bitcoind starts restarts LoneStrike with it. Pruned nodes work. On install, StartOS puts a critical task on Bitcoin to turn ZMQ on.
- **Tor** (`tor`, optional). Needed only while the dashboard's Settings → Pulse → Route via Tor is on: Pulse then connects to its relays through Tor's SOCKS port. With Tor not running, Pulse connects directly, as upstream does when its Tor proxy is unreachable.

## Network Access and Interfaces

All interfaces share one host, so the dashboard and the stratum ports have the same addresses.

| Interface | Type | Container port | Protocol | Purpose |
| --- | --- | --- | --- | --- |
| `ui` (Dashboard) | ui | 8080 | HTTP | The dashboard and its API (`/api/`, the WebSocket, `/metrics`) |
| `stratum` (Stratum) | api | 3333, with TLS added by StartOS (prefers 4333) | Stratum V1 | Any miner |
| `stratum-hobby` | api | 3334 | Stratum V1 | The same, for small miners |
| `stratum-high-diff` | api | 4334 | Stratum V1 | Starts at 500,000 difficulty, for rented hashrate |
| `stratum-v2` | api | 3336 | Stratum V2 (Noise) | SV2 miners; the dashboard shows the pool key for the full address |

Each stratum binding prefers the same external port as its container port. StartOS assigns another when one is taken, and the package passes the assigned ports to the dashboard. Miners' source addresses reach ckpool unchanged, which the dashboard's miner telemetry relies on.

Outbound, the API connects to your miners on the LAN (their HTTP or cgminer APIs, for telemetry and tuning), to mempool.space and price feeds unless Private Mode is on, and to nostr relays when Pulse or the registry is on.

## Installation and First-Run Flow

The dashboard is closed until a password exists. Upstream pairs the first browser that asks when it has no app password; here the API always gets one, a random password nobody is shown until the Dashboard Password action runs, so no other service or visitor can pair first. On install the package also writes the dashboard's settings with Pulse and the alias registry off, as on Umbrel. The rest of setup (payout address, miners) happens in the dashboard as upstream.

## Actions

- **Dashboard Password** (`dashboard-password`). Run it to get the password the dashboard asks for: on first setup, to pair another browser, or to change it. It generates a new 32-character password, stores it in `store.json` and shows it. LoneStrike restarts with the new password, which drops miners' connections for a few seconds while they reconnect. Paired browsers stay paired: they hold the dashboard's API key, which does not change. Safe to repeat; each run replaces the previous password.

## Tasks

- **Dashboard Password** (critical, on LoneStrike). Raised while `store.json` has no dashboard password; running the action clears it.
- **Turn on ZMQ** (critical, on Bitcoin, from the dependency). Raised while Bitcoin's ZMQ setting is off; running Bitcoin's config action with ZMQ on clears it.

## Health Checks

- **Bitcoin** (`bitcoin`). Only present while LoneStrike waits for Bitcoin: not installed or too old, ZMQ off, not started, or no RPC cookie yet. Its message says which. Nothing else runs until it clears.
- **Stratum Server** (`ckpool`). ckpool is listening on 3333. A failure after the 30-second grace period means ckpool exited or cannot start; its log shows why (usually Bitcoin's RPC).
- **Web Interface** (`ui`). nginx is listening on 8080.

The API's own check (`api`, port 3001 on loopback) is not shown. The dashboard's System Health card reports the rest, including each stratum port and ZMQ.

## Backups and Restore

Backups hold both volumes, except ckpool's per-block share-log folders and `ckpool.log`: those are large, the dashboard reads only their last two hours, and the janitor deletes them after six hours. A restore brings back the dashboard's settings, API key and history, ckpool's config and Stratum V2 keys (so SV2 miners keep the same pool key), its pool and per-user stats, and the dashboard password.

## Limitations and Differences

- **IPv4 only for stratum.** ckpool listens on `0.0.0.0`. StartOS lists IPv6 addresses for the stratum interfaces, and connections to them are refused. Upstream's miner telemetry and per-miner stats key on the IPv4 address a miner connects from, which a dual-stack socket would present as `::ffff:…`.
- **No home-screen widget.** Umbrel's widget has no StartOS equivalent.
- **The device API is HTTPS.** The dashboard is served through StartOS's HTTPS proxy, so a gadget reading the device API must accept StartOS's certificate.
- **Ports can differ from Umbrel's.** Umbrel maps 32222–32227; StartOS uses 3333, 3334, 4334, 4333 and 3336 unless taken.

---

## Quick Reference for AI Consumers

```yaml
package_id: lonestrike
image:
  - ghcr.io/danhaus93-ops/lonestrike-ckpool
  - ghcr.io/danhaus93-ops/solostrike-api
  - ghcr.io/danhaus93-ops/solostrike-ui
architectures: [x86_64, aarch64]
subcontainers: [chown, ckpool, api, janitor, ui]
volumes:
  main: /etc/ckpool (ckpool/config), /var/log/ckpool (ckpool/logs), /app/config (config)
  startos: not mounted
file_models:
  - main:ckpool/config/ckpool.conf
  - main:config/config.json
  - startos:store.json
startos_managed_env_vars:
  - LS_PLATFORM
  - LISTEN_HOST
  - APP_PASSWORD
  - BITCOIN_RPC_HOST
  - BITCOIN_RPC_PORT
  - BITCOIN_RPC_USER
  - BITCOIN_RPC_PASS
  - BITCOIN_ZMQ_HASHBLOCK
  - STRATUM_PORT
  - STRATUM_PORT_HOBBY
  - STRATUM_PORT_NICEHASH
  - STRATUM_PORT_TLS
  - STRATUM_PORT_SV2
  - STRATUM_HOST
  - STRATUM_CHECK_HOST
  - STRATUM_TLS_CHECK_HOST
  - STRATUM_TLS_CHECK_PORT
  - PULSE_TOR_URL
  - POOL_SIGNATURE
dependencies: [bitcoind (required), tor (optional)]
interfaces:
  ui: { type: ui, port: 8080 }
  stratum: { type: api, port: 3333 }
  stratum-hobby: { type: api, port: 3334 }
  stratum-high-diff: { type: api, port: 4334 }
  stratum-v2: { type: api, port: 3336 }
actions:
  - dashboard-password
tasks:
  - { action: dashboard-password, severity: critical }
  - { action: bitcoind/autoconfig, severity: critical }
health_checks:
  - bitcoin
  - ckpool
  - ui
```

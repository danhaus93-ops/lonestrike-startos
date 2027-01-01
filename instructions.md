# LoneStrike

## Documentation

- [LoneStrike manual](https://danhaus93-ops.github.io/solostrike-umbrel/) — every card and every setting with pictures, as a PDF for phones or computers. The dashboard also links it in its settings.
- [LoneStrike README](https://github.com/danhaus93-ops/solostrike-umbrel/blob/main/README.md) — features, ports, supported miners and the FAQ. Both are written for Umbrel: on StartOS the ports are the ones StartOS shows, and there is no app password from Umbrel (see below).

## What you get on StartOS

- **A solo mining pool on your own node.** Your miners connect to LoneStrike, LoneStrike builds block templates from your Bitcoin node, and a block one of your miners finds pays its whole reward to that miner's address. There is no pool fee.
- **The dashboard** (the Dashboard interface): every miner with its hashrate, best share and health, your pool's hashrate history, your odds of finding a block, network blocks and fees, and settings.
- **Stratum ports** (the Stratum interfaces), each with the address to give your miners:
  - **Stratum**: any miner. StartOS also offers it over TLS.
  - **Stratum (hobby)**: the same, on a second port, for small miners such as Bitaxe and NerdQAxe.
  - **Stratum (high difficulty)**: starts at 500,000 difficulty, for NiceHash and other rented hashrate.
  - **Stratum V2**: encrypted Stratum V2, for miners with SV2 firmware. Its full address includes the pool's key, which the dashboard's Stratum card shows.

## Getting set up

1. **Bitcoin.** LoneStrike needs Bitcoin installed and running, with ZMQ on. StartOS shows a task on Bitcoin to turn ZMQ on; run it. Until Bitcoin is ready, LoneStrike's Bitcoin health check says what it is waiting for. A pruned node works.
2. **Get the dashboard password.** Run the **Dashboard Password** action. It shows a password: copy it.
3. **Open the dashboard** from the Dashboard interface and enter the password. Your browser pairs and stays paired, so you only do this once per browser.
4. **Set your payout address** in the dashboard's setup. It is the fallback for a miner whose username isn't a Bitcoin address.
5. **Point your miners at LoneStrike.** Copy an address from a Stratum interface (or from the dashboard's Stratum card) into your miner's pool settings. The username is your Bitcoin address, optionally followed by `.` and a name for that miner (for example `bc1q….garage`); the password is `x`.

## Using LoneStrike

### Actions

- **Dashboard Password** makes a new password and shows it. Run it again whenever you need the password for another browser or want to change it. Browsers that already paired stay paired. LoneStrike restarts to use the new password, so your miners reconnect, which takes a few seconds.

### Privacy

Pulse (the community map of solo pools) and the alias registry start turned off. You can turn them on under **Settings → Privacy** in the dashboard. To send Pulse through Tor, turn on **Route via Tor** there and install Tor on StartOS; StartOS then lists Tor as needed by LoneStrike.

## Limitations

- **The ports are the ones StartOS shows.** LoneStrike asks for 3333, 3334, 4334, 4333 (TLS) and 3336 (Stratum V2). If another service already uses one, StartOS gives LoneStrike another port. The dashboard and the interfaces always show the real one.
- **Miners connect over IPv4.** StartOS lists IPv6 addresses for the Stratum interfaces too, but LoneStrike's pool accepts IPv4 connections only.
- **The device API** (Settings → Privacy → Device API) is served over HTTPS with StartOS's certificate, so a gadget has to accept that certificate to read it.

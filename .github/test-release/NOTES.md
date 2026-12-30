**Test build, not a finished release.** The first one passed a basic test on StartOS. This one needs time on real servers with real miners. If anything looks off, please report it.

### New in test build 2
LoneStrike 3.9.63, the same version as on Umbrel. Since the first test build (3.9.4) that means, among other things:
- new looks (Steampunk, Sapphire, Holidays), 19 languages and a wall mode for a spare screen
- trophies, a year in review, and a card for rented hashrate
- miner care: a Bitaxe, NerdQAxe or Avalon that hangs is restarted, if you switch that on
- ckpool 1.9.2, and much less memory
- a [manual with pictures](https://danhaus93-ops.github.io/solostrike-umbrel/) for every card and setting (written for Umbrel; on StartOS the ports are the ones StartOS shows)

### Which file
- `lonestrike_x86_64.s9pk`: Intel or AMD machines (Start9 servers, mini PCs, VMs)
- `lonestrike_aarch64.s9pk`: Raspberry Pi 4 and other ARM boards

### What you need
- StartOS 0.4.3 or newer
- Bitcoin (Core or Knots) installed on StartOS. LoneStrike mines once Bitcoin is synced. A pruned node works, and a brand-new node can catch up in hours with Bitcoin's **Download UTXO Snapshot** action.

### Install
1. In StartOS, click **Sideload** and pick your file. StartOS may warn that the package's signing key isn't trusted. That's expected: this test build is signed with a one-time key from CI. If you have the first test build, sideload this one over it: StartOS updates it and should keep your settings.
2. If StartOS shows a task on Bitcoin to turn on ZMQ, run it.
3. In LoneStrike, run the **Dashboard Password** action and copy the password.
4. Open the **Dashboard** interface, enter the password, and set your payout address.
5. Point a miner at an address from a **Stratum** interface, or from the dashboard's Stratum card. Use the IPv4 address: the pool doesn't accept IPv6, and some miners can't look up `.local` names. Username: your Bitcoin address, optionally followed by `.` and a name for the miner. Password: `x`.

### What to report
- Your hardware, StartOS version, and which file you used
- Did it install and start? Did any health check stay red?
- Did the dashboard load, and did your miner connect and show shares?
- Is it still fine after a day, and after you restarted the server?
- Screenshots of anything that looks wrong

Report to OldSchool on Discord, or open an issue on this repo.

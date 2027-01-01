**Test build, not a finished release.** It has only had basic tests on StartOS so far. It needs time on real servers with real miners. If anything looks off, please report it.

### New in test build 6
LoneStrike 3.9.73, the same version as in the Umbrel test store. Since test build 5 (3.9.71), thanks to the first tester here:
- your server's IP is filled in from the start, in the setup and on the Stratum card. Until now it was the `.local` name, which many miners can't look up
- if you type or paste an address yourself, only the address stays. `https://` and a port used to go into the QR codes, too. One that was saved that way is right again by itself
- and from 3.9.72: a header that stands still on iPhones while the page scrolls, and a tidier page for an Antminer S19 XP

If you come from an older test build, there is more:
- the top of the screen says when your Bitcoin node is gone or still starting, or when the pool itself has stopped, and for how long
- an Antminer S19 XP with TNA-OS gets a page of its own, made for phones: chips, speed, fans, restart
- **Report a problem** from inside the app: Settings → Help. Text, a screenshot if you like, and facts about the app that you see first. It is encrypted, and only the developer can read it
- smart plugs (Kasa, Tapo, Shelly, Tasmota, Home Assistant, Govee): a miner that hangs gets its power cut and comes back, if you switch that on
- a miner that keeps hanging is marked, and Pulse picks eight relays that work from a longer list

Smart plugs have not been tried on StartOS yet.

There is a [manual with pictures](https://danhaus93-ops.github.io/solostrike-umbrel/) for every card and setting. It is written for Umbrel; on StartOS the ports are the ones StartOS shows.

### Which file
- `lonestrike_x86_64.s9pk`: Intel or AMD machines (Start9 servers, mini PCs, VMs)
- `lonestrike_aarch64.s9pk`: Raspberry Pi 4 and other ARM boards

### What you need
- StartOS 0.4.3 or newer
- Bitcoin (Core or Knots) installed on StartOS. LoneStrike mines once Bitcoin is synced. A pruned node works, and a brand-new node can catch up in hours with Bitcoin's **Download UTXO Snapshot** action.

### Install
1. In StartOS, click **Sideload** and pick your file. StartOS may warn that the package's signing key isn't trusted. That's expected: this test build is signed with a one-time key from CI. If you have an earlier test build, sideload this one over it: StartOS updates it and should keep your settings.
2. If StartOS shows a task on Bitcoin to turn on ZMQ, run it.
3. In LoneStrike, run the **Dashboard Password** action and copy the password.
4. Open the **Dashboard** interface, enter the password, and set your payout address.
5. Point a miner at the address on the dashboard's Stratum card, or at one from a **Stratum** interface. There, use the IPv4 address: the pool doesn't accept IPv6, and some miners can't look up `.local` names. Username: your Bitcoin address, optionally followed by `.` and a name for the miner. Password: `x`.

### What to report
- Your hardware, StartOS version, and which file you used
- Did it install and start? Did any health check stay red?
- Did the dashboard load, and did your miner connect and show shares?
- Is it still fine after a day, and after you restarted the server?
- Screenshots of anything that looks wrong

The easiest way is **Settings → Help → Report a problem** in the dashboard. If the dashboard doesn't open, write in the Start9 forum topic, to OldSchool on Discord, or open an issue on this repo.

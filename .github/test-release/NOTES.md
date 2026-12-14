**Test build, not a finished release.** This is the first public test of LoneStrike on StartOS. If anything looks off, please report it.

### Which file
- `lonestrike_x86_64.s9pk`: Intel or AMD machines (Start9 servers, mini PCs, VMs)
- `lonestrike_aarch64.s9pk`: Raspberry Pi 4 and other ARM boards

### What you need
- StartOS 0.4.3 or newer
- Bitcoin (Core or Knots) installed on StartOS. LoneStrike mines once Bitcoin is synced. A pruned node works, and a brand-new node can catch up in hours with Bitcoin's **Download UTXO Snapshot** action.

### Install
1. In StartOS, click **Sideload** and pick your file. StartOS may warn that the package's signing key isn't trusted. That's expected: this test build is signed with a one-time key from CI.
2. If StartOS shows a task on Bitcoin to turn on ZMQ, run it.
3. In LoneStrike, run the **Dashboard Password** action and copy the password.
4. Open the **Dashboard** interface, enter the password, and set your payout address.
5. Point a miner at an address from a **Stratum** interface, or from the dashboard's Stratum card. Use the IPv4 address: the pool doesn't accept IPv6, and some miners can't look up `.local` names. Username: your Bitcoin address, optionally followed by `.` and a name for the miner. Password: `x`.

### What to report
- Your hardware, StartOS version, and which file you used
- Did it install and start? Did any health check stay red?
- Did the dashboard load, and did your miner connect and show shares?
- Screenshots of anything that looks wrong

Report to OldSchool on Discord, or open an issue on this repo.

### Checksums (SHA-256)
```
975f66e3e77eda320e8215c736343fb57e9219fd1da817af7073f2766ee5df17  lonestrike_x86_64.s9pk
227021e5b1158a29645f575349aab521b5d6fcb7621f9a946b4c4bb4557402dd  lonestrike_aarch64.s9pk
```

Built by CI for pull request #1, from commit 39b7475.

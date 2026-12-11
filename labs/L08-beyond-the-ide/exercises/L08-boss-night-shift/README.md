# L08 Boss: Night shift

*Pager Duty*

## Symptom
You are on call for a small internal service with three endpoints (`/export`, `/search`, `/session`). The handover note says: "the nightly export got slower over the last months, the service stops answering for a moment when somebody searches for something with a typo, and it needs a restart every few days because it runs out of memory." Nothing is installed on the server except Node and a shell.

`service.ts` is the service. `workload.ts` is a *driver*: it starts the service on a free port and sends it a batch of traffic (100 exports, 24 searches, 200 sessions). Treat the driver as the load test; don't change it.

There are no pointers beyond this: use what you have learned in Lab 8.

## Goal
Find what is wrong **using only command-line tools**, fix it in `service.ts`, keep every response byte-for-byte the same (same checksum), and pass:

| Budget | Value |
|---|---|
| Median time | 140 ref-ms |
| Longest event-loop stall | 20 ref-ms |
| Median still reachable after a full GC | 3 MB |

## Note
- Edit `service.ts`. Don't edit `workload.ts` or `spec.ts`.
- **Diagnose with the command line only**: Node's own flags, `npm run lab`, and standard shell tools.
- Run it with
```
npm run lab -- run L08-boss
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)): for each symptom, the command, what it printed and what you concluded.
- Stuck? `HINTS.md`. Solution: `../../solutions/L08-boss-night-shift`, only after you pass.

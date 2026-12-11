# L08-01 - Mystery service

*Command Line Only*

## Symptom
You have inherited a small internal service with three endpoints (`/login`, `/events`, `/report`) and a note from the last owner:
"it is slow under load, it freezes for other callers every so often, and the memory graph climbs after every batch of
traffic. I never found out why." Your own laptop has no profiler UI installed, and on the real server you will have nothing but a shell.

`service.ts` is the service. `workload.ts` is a *driver*: it starts the service on a free port and sends it a mixed batch of
traffic (30 sign-ins, 200 event subscriptions, 30 reports). Treat the driver as the load test; don't change it.

## Goal
Find what is wrong **using only command-line tools**, fix it in `service.ts`, keep every response byte-for-byte the same (same checksum), and pass:

| Budget | Value |
|---|---|
| Median time | 400 ref-ms |
| Median allocated | 100 MB |
| Longest event-loop stall | 25 ref-ms |
| Median still reachable after a full GC | 3 MB |

## Note
- Edit `service.ts`. Don't edit `workload.ts` or `spec.ts`.
- **Diagnose with the command line only**: Node's own flags, `npm run lab`, and standard shell tools. No IDE profiler, no DevTools UI. (Reading a `.cpuprofile` with `npm run lab -- lines`, or with a few lines of Node, counts as the command line.)
- Run it with
```
npm run lab -- run L08-01
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). For **each** symptom, write down the command you ran, what it printed, and what you concluded. That log is the real deliverable of this lab.
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L08-01-mystery-service`, only after you pass.

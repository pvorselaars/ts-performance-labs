# L05-01 - Dashboard load

*Morning Dashboard*

## Symptom
Opening the dashboard takes about a sixth of a second per user, and the page makes 16 requests to get there. On a fast office
network the server answers each one in about 10 ms and the server's CPU is idle; on a phone, where each round trip is
longer, the same page takes seconds. The network panel of the browser shows the requests lined up one after another like
a staircase, each starting where the last one ended.

## Goal
Keep the same dashboards (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 240 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 10 MB |

## Note
- Edit `workload.ts`, but only `loadDashboard`. The stand-in network and the `api` object are not yours to change; use any of its calls.
- Run it with
```
npm run lab -- run L05-01
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)). The CPU profile is nearly empty, because nothing here is computing; the timeline of the requests is what matters.
```
npm run lab -- profile L05-01 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L05-01-dashboard-load`, only after you pass.

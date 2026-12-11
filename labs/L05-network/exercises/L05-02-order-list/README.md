# L05-02 - Order list

*Order History*

## Symptom
The orders page shows 25 orders at a time. Opening it and paging through the first four pages takes about a second and a half,
and each page takes about the same time as the one before, even though every page is only 25 rows. In the browser's network panel
each request is a few megabytes. On the office network that is merely sluggish; on a slower link the page would not load at all.
Server CPU and client CPU are both mostly idle during the wait.

## Goal
Keep the same rows on the same pages (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 130 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 5 MB |

## Note
- Edit `workload.ts`, but only `loadPage`. The stand-in server and link (`get`) are not yours to change; read the comment above it for what it can do.
- Run it with
```
npm run lab -- run L05-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L05-02 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L05-02-order-list`, only after you pass.

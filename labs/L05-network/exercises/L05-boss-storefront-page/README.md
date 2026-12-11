# L05 Boss: storefront page

*Black Friday, Slow Lane*

## Symptom
Opening a category page takes about 0.5 seconds on this simulated network (two pages, about 1 s in the benchmark). Nothing is slow in the code: a CPU profile is almost entirely idle. The page shows a session-based header with twelve small parts (cart, promo, banners, ...) and the 24 best-ranked products of a category with their prices. On the network panel there is a long staircase of requests, one large response, and a column of tiny ones.

**More than one thing is wrong**, and each hides the cost of the others.

## Goal
Keep the same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 250 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 20 MB |

## Note
- Edit `loadPage` in `workload.ts`. Don't edit the simulated network and shop server (everything above "The page"), and don't edit `spec.ts`. You may call anything in `api`.
- The network allows **6 requests in flight at once** and each request costs a round trip plus its body's transfer time.
- **There are no per-defect hints.** `HINTS.md` has only general advice.
- Run it with
```
npm run lab -- run L05-boss
```
- Keep a lab log ([template](../../../../templates/LAB-LOG.md)). When you pass, write the post-mortem ([template](../../../../templates/POSTMORTEM.md)) **before** you open the solution.
- Solution: `../../solutions/L05-boss-storefront-page`, only after you pass and have written the post-mortem.

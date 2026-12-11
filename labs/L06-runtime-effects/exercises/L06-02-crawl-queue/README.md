# L06-02 - Crawl queue

*Fine At Ten Thousand*

## Symptom
A crawler walks a site breadth-first: it takes the oldest unvisited page off the front of a queue, records it, and adds the pages
it links to at the back. On the test site of 10,000 pages the crawl takes under two milliseconds and nobody looked at it again.
On the production site (160,000 pages) it takes over a third of a second. That is not the 16 times longer that 16 times
more pages would suggest: it is hundreds of times longer, and doubling the site again makes it about ten times worse. Allocation is
exactly what the data needs.

## Goal
Keep the same visiting order (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 10 ref-ms |
| Median allocated | 40 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L06-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L06-02 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L06-02-crawl-queue`, only after you pass.

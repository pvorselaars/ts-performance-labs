# L09-02: Live dashboard

*Wall Screen*

## Symptom
A plant-status dashboard hangs on a wall screen with 150 gauges. Every second the clock in the heading moves, and every fifth second the feed delivers a new reading for one gauge. After 40 seconds the app has built the text of a gauge 6,300 times (150 gauges x 42 passes) although only 8 of them ever changed, and a run takes about 100 ms. The operators say the page "gets hot".

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 30 ref-ms |
| Median allocated | 5 MB |
| `describeCalls` (exact) | 600 |

## Note
- Edit `workload.ts`, including the code that simulates the feed (it is part of the app). Don't edit `spec.ts`.
- A fast page that shows a stale reading does not count: the checksum is of the final text on screen.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L09-02
```
- Keep a lab log. Solution: `../../solutions/L09-02-live-dashboard`, only after you pass.

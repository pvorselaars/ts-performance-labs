# L09 Boss: Ops board

*Shift Handover*

## Symptom
The operations board on the control-room wall shows a stock table, a plant panel and a message list on one page. The heading clock moves every second, and during 30 seconds on screen the gauges get 6 new readings and 15 new messages arrive. A run takes about 500 ms and the room's old PC runs hot. Counted over the 30 seconds, the table's formatting code ran 19,800 times, the gauge text was built 3,300 times and the message time was formatted 1,600 times.

There are no pointers beyond this: use what you have learned in Lab 9.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 60 ref-ms |
| Median allocated | 8 MB |
| `formatCalls` (exact) | 700 |
| `describeCalls` (exact) | 150 |
| `renders` (exact) | 150 |

## Note
- Edit `workload.ts`, including the code that simulates the feeds (it is part of the app). Don't edit `spec.ts`.
- A fast page that shows a stale reading does not count: the checksum is of the final text on screen.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L09-boss
```
- Keep a lab log. Solution: `../../solutions/L09-boss-ops-board`, only after you pass.

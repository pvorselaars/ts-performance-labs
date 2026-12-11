# L14-02: Order wall

*Capstone: The Wall That Never Forgets*

## Symptom
A warehouse manager opens the order wall, watches the live feed for a minute, goes to other pages, and comes back. After a day of this the wall gets slower: the browser's memory graph climbs, each feed update takes longer to show, and the server team sees product requests for the same five products at a rate nobody can explain. The wall lists 12 orders, each with a product name, and re-sorts nothing, so it should be cheap.

There are no pointers beyond this: use what you have learned in Levels 3, 9, 11 and 12.

## Goal
Keep the exact same page (same checksum: what the wall shows on six visits) and pass every budget, counted over the whole run (six visits, ten feed updates each, then ten more updates after the manager has left):

| Budget | Value |
|---|---|
| `backendRequests` (requests that reach the server) | 8 |
| `openCalls` (times the list of open orders is computed) | 100 |
| `handledEvents` (feed updates processed by wall instances) | 80 |
| `liveSubscribers` (feed listeners still alive at the end) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L14-02
```
- Keep a lab log. Solution: `../../solutions/L14-02-order-wall`, only after you pass.

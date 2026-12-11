# L14-01: Support console

*Capstone: Monday Morning*

## Symptom
The help-desk console shows the 120 open tickets and polls the server for a fresh list. Agents say the list flickers and loses the row they were reading every time it refreshes, and the browser's network tab shows two identical `GET /api/tickets` requests for every poll. The shift clock in the header ticks once a second and the page's CPU never settles. The server team is asking why a console used by thirty people sends twice the traffic it should.

The page was written by three people over a year, and each of them fixed their own part. There are no pointers beyond this: use what you have learned in Levels 9 to 12.

## Goal
Keep the exact same page (same checksum: the text on the screen after six polls and the clock ticks) and pass every budget, counted over the whole run:

| Budget | Value |
|---|---|
| `backendRequests` (requests that reach the server) | 8 |
| `rowsCreated` (ticket row components created) | 150 |
| `labelCalls` (times a ticket's label text is built) | 1,000 |

There is no time budget: the three counters are what matters, and they are exact.

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L14-01
```
- The ticket data from the server (a stand-in) is part of the exercise: the server returns new objects on every call, as a real one would.
- Keep a lab log. Solution: `../../solutions/L14-01-support-console`, only after you pass.

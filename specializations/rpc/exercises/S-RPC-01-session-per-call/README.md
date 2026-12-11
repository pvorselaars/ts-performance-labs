# S-RPC-01-session-per-call: Session per call

*Basket Prices*

## Symptom
A basket page asks a price service for 150 items, ten at a time. The service speaks HTTP/2 and the requests are tiny, yet the page spends about 33 ms on them. The service's connection log shows 150 sessions for 150 requests: every price was fetched on a connection of its own, which was closed straight after.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time (plain ms, not scaled) | 20 |
| `sessions` (exact, counted by the server) | 2 |
| `requestsServed` (exact) | 150 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-RPC-01-session-per-call
```
- Keep a lab log. Solution: `../../solutions/S-RPC-01-session-per-call`, only after you pass.

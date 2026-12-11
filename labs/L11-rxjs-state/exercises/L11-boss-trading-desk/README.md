# L11 Boss: Trading desk

*Open Positions*

## Symptom
A trading desk page has a product search, an order list with a refresh button and a price panel shown in two places. In a session where the trader types two searches a key at a time, refreshes the orders five times and receives 600 price quotes, the search service got 13 requests and the order service 30. The price panel was built 3,602 times for 600 quotes, and 2,364 of those builds showed a net price, a VAT amount and an exchange rate that did not belong to the same quote. After the trader leaves the page, 12 streams are still open.

There are no pointers beyond this: use what you have learned in Lab 11.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| `searchRequests` (exact) | 4 |
| `orderRequests` (exact) | 8 |
| `formatCalls` (exact) | 700 |
| `glitches` (exact) | 0 |
| `openSubscriptions` (exact, after the page is destroyed) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- The time is dominated by the waits of the simulated services, so it is not a budget here.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L11-boss
```
- Keep a lab log. Solution: `../../solutions/L11-boss-trading-desk`, only after you pass.

# L11-02: Order page

*The Order Page*

## Symptom
The order page loads one list of 60 orders and shows a heading, a list and a footer. Over a session of ten loads (the first, and nine refreshes) the order service sees **50 requests**, five for every load, and the service team has noticed that the numbers are exactly five times what the page needs. The page looks fine: the same list is shown every time.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 350 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 5 MB |
| `requests` (exact) | 15 |
| `openSubscriptions` (exact, after the page is destroyed) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`. The order service (`fetchOrders`) is a stand-in: every subscription to its observable is one request.
- The page's text must stay exactly the same.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L11-02
```
- Keep a lab log. Solution: `../../solutions/L11-02-order-page`, only after you pass.

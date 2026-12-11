# L12 Boss: Storefront

*Opening Hours*

## Symptom
A shop's page server renders six pages for one shopper, a minute apart. Each page has four widgets, the catalog, the shop configuration and six item details, and the whole session sends 144 requests to the API and downloads 386 KB. The security team's audit step parsed its 400-rule policy document 144 times and serialized 144 response bodies just to count their characters. The catalog changed once, after the third page. Everything the shopper saw is correct, and the team wants the load on the API to come down.

There are no pointers beyond this: use what you have learned in Lab 12.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| `backendRequests` (exact) | 100 |
| `kilobytesTransferred` (exact) | 200 |
| `policyParses` (exact) | 5 |
| `bodySerializations` (exact) | 10 |

## Note
- Edit `workload.ts`, including the interceptors (they are part of the app). Don't edit `spec.ts`.
- Writes (the view events) must still go out, one per widget, with their own receipt: the checksum includes them.
- The time is not a budget here: the simulated API answers in about 2 ms.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L12-boss
```
- Keep a lab log. Solution: `../../solutions/L12-boss-storefront`, only after you pass.

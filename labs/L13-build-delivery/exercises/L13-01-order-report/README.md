# L13-01: Order report

*Small Report, Big Download*

## Symptom
The dashboard shows an order report: the five best customers by revenue and the busiest day. The code that computes it is a dozen lines and uses eight small helper functions from a utility library. The first page load downloads **72.6 KB** of minified JavaScript (26.5 KB gzipped) for the report page, and the page does not start until it has arrived and been parsed. The product owner asks why a dozen lines cost as much as a small framework.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| `initialKB` (minified, not gzipped) | 30 |

## Note
- Edit `workload.ts` (the app's entry point). Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L13-01
npm run lab -- run L13-01 --analyze     # what the initial download is made of
```
- Keep a lab log. Solution: `../../solutions/L13-01-order-report`, only after you pass.

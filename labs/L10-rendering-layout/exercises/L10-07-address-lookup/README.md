# L10-07-address-lookup: Address lookup

*Postcode Please*

## Symptom
A clerk types a postcode (four digits and two letters) and the form shows the street and city. The address service team asks why the lookup endpoint receives six requests for every postcode and why most of them are errors. The form shows the right address in the end; the answers to out-of-date questions are thrown away after they arrive.

## Goal
Keep the exact same page (same checksum) and pass every budget, counted over the whole run (the counters are exact: they are the same on any machine):

| Budget | Value |
|---|---|
| `backendRequests` (requests that reach the server, 8 postcodes) | 12 |
| `staleResponses` (answers that arrived for a value no longer in the field) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- The time the run takes is mostly waiting (it types and waits), so there is no time budget.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-07
```
- Keep a lab log. Solution: `../../solutions/L10-07-address-lookup`, only after you pass.

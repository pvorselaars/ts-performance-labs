# S-BOOT-01-eager-registry: Eager registry

*Cold Start*

## Symptom
A function that prices order lines is started cold for every burst of traffic. The first request after a start takes about 70 ms; every later request takes a fraction of a millisecond, so the median over a long run looks excellent and the dashboard shows nothing wrong. Users and the platform's timeouts see the first request. The function's own code for a request only looks at two of its six reference tables.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time (warm) | 5 ref-ms |
| First run (cold, one measurement) | 45 ref-ms |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-BOOT-01-eager-registry
```
- Keep a lab log. Solution: `../../solutions/S-BOOT-01-eager-registry`, only after you pass.

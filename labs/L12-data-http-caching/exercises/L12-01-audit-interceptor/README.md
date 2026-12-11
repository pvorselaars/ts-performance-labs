# L12-01: Audit interceptor

*Paper Trail*

## Symptom
A product grid loads 1,200 items, twenty at a time, and takes about 245 ms for it while allocating over 110 MB, although the items add up to about 2.5 MB. Nothing in the components is slow. The team added an audit interceptor last quarter that checks each request against the company's audit policy and records each response, and the grid has been "a bit heavier" ever since.

## Goal
Keep the exact same behaviour (same checksum, same audit trail length) and pass:

| Budget | Value |
|---|---|
| Median time | 200 ref-ms |
| Median allocated | 45 MB |
| `policyParses` (exact) | 5 |

`policyParses` counts how many times the audit policy document was parsed during the run.

## Note
- Edit `workload.ts`. Don't edit `spec.ts`. The stand-in server is not yours to change.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L12-01
```
- Keep a lab log. Solution: `../../solutions/L12-01-audit-interceptor`, only after you pass.

# S-PAT-01-limiter-and-idempotency: Limiter and idempotency

*Fair Use*

## Symptom
An API gateway limits each client to 300 requests per 5 seconds and replays the stored answer when a request repeats an idempotency key it has seen in the last 5 seconds. In a test with 40,000 requests, two heavy clients send 40% of them. A run takes about 33 ms and allocates about 127 MB. The limiter looked at 4.9 million timestamps to make 40,000 decisions, and at its busiest the idempotency store held 26,613 answers, although none of them is of use after 5 seconds.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 20 ref-ms |
| Median allocated | 40 MB |
| `scans` (exact) | 100,000 |
| `peakKeys` (exact) | 6,000 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-PAT-01-limiter-and-idempotency
```
- Keep a lab log. Solution: `../../solutions/S-PAT-01-limiter-and-idempotency`, only after you pass.

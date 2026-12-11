# S-MSG-01-consumer-batches: Consumer batches

*Backlog*

## Symptom
A consumer stores 300 queued messages in a database where every call is a round trip of about a millisecond, whatever the number of rows. Draining the queue takes about 360 ms, and the queue is getting longer every day. The database was called 357 times for 300 messages, and 60 of those calls were rejected. The same three messages cause every rejection.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time (plain ms, not scaled) | 100 |
| `dbWrites` (exact) | 40 |
| `failedWrites` (exact) | 5 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-MSG-01-consumer-batches
```
- Keep a lab log. Solution: `../../solutions/S-MSG-01-consumer-batches`, only after you pass.

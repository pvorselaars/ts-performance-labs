# S-SER-01-schema-validation: Schema validation

*Bad Rows*

## Symptom
An import endpoint checks 20,000 incoming JSON lines against a schema and counts the accepted and rejected ones per field. One line in five is bad. A run takes about 21 ms and allocates about 26 MB, which is a lot for 20,000 small records. Over the run the validation library compiled 91,010 checkers for a schema that has five rules, and 3,992 times the validation stopped by throwing.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 12 ref-ms |
| Median allocated | 8 MB |
| `compilations` (exact) | 10 |
| `throws` (exact) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-SER-01-schema-validation
```
- Keep a lab log. Solution: `../../solutions/S-SER-01-schema-validation`, only after you pass.

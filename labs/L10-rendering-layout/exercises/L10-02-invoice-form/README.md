# L10-02: Invoice form

*A Hundred And Fifty Lines*

## Symptom
The invoice page is one reactive form with 150 line items. A clerk edits 60 fields one after another, and some of the edits push the total over the invoice limit, which shows an error message. Each keystroke feels sluggish: the amounts next to all 150 fields are re-formatted, the total is added up from scratch, and the form's own validation runs over every field again. Over the 60 edits the test formats currency about 9,500 times and adds up about 41,000 field values, where 60 edits could be handled with a few hundred operations.

## Goal
Keep what the page shows the same (same checksum: the total and the error message after every edit) and pass:

| Budget | Value |
|---|---|
| Median time | 120 ref-ms |
| Median allocated | 80 MB |
| `formatCalls` (exact) | 500 |
| `summedValues` (exact) | 1,000 |
| `validatorRuns` (exact) | 5 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`. The form keeps its 150 `FormControl`s and the page keeps showing a per-line amount, a total, and the over-limit message.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-02
```
- Keep a lab log. Solution: `../../solutions/L10-02-invoice-form`, only after you pass.

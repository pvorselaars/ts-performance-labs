# L10-06-booking-rules: Booking rules

*Draft Saved*

## Symptom
A booking form has a start date, an end date and a number of guests; the number of nights, the nightly rate and the total follow from them. The form also saves a draft whenever it changes. The numbers are right, but the draft is saved several times for a single edit (the network tab shows bursts), and a developer tracing the code finds that changing one field sets other fields, which set other fields.

## Goal
Keep the exact same page (same checksum) and pass every budget, counted over the whole run (the counters are exact: they are the same on any machine):

| Budget | Value |
|---|---|
| `autosaves` (times the draft was saved, 80 edits) | 100 |
| `recalculations` (times a derived field was recomputed) | 100 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-06
```
- Keep a lab log. Solution: `../../solutions/L10-06-booking-rules`, only after you pass.

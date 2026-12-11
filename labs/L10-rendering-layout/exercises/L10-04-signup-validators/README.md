# L10-04-signup-validators: Signup validators

*Sluggish On Old Phones*

## Symptom
The signup form has eight fields, each with a validator that normalises and pattern-matches its value. Marketing says typing feels sluggish on older phones. In the profile, validation is most of the time, and a developer who counted found that one keystroke in one field runs the validators of **all** the fields, although the other seven did not change. The form's validity is correct; the work to compute it is not proportional to what changed.

## Goal
Keep the exact same page (same checksum) and pass every budget, counted over the whole run (the counters are exact: they are the same on any machine):

| Budget | Value |
|---|---|
| `validatorCalls` (total validator runs, 60 edits) | 300 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-04
```
- Keep a lab log. Solution: `../../solutions/L10-04-signup-validators`, only after you pass.

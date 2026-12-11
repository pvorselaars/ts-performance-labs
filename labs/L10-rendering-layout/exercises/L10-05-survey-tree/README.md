# L10-05-survey-tree: Survey tree

*Opening Night*

## Symptom
A survey is built from a questionnaire definition sent by the server: 40 sections of 10 questions. Opening the survey is slow before the respondent has typed anything, and a progress summary on the page flickers through hundreds of intermediate values while the form is built. Once built, the survey is fine. The form has a validator on every section and one on the whole survey.

## Goal
Keep the exact same page (same checksum) and pass every budget, counted over the whole run (the counters are exact: they are the same on any machine):

| Budget | Value |
|---|---|
| `validatorCalls` (section and survey validators, build plus 100 answers) | 400 |
| `summaryUpdates` (times the progress summary was recomputed) | 110 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-05
```
- Keep a lab log. Solution: `../../solutions/L10-05-survey-tree`, only after you pass.

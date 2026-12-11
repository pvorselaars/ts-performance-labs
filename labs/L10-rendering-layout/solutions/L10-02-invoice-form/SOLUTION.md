# L10-02: Invoice form - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, `@angular/forms`, server-side DOM):

| Version | `formatCalls` | `summedValues` | `validatorRuns` | Median time |
|---|---|---|---|---|
| Exercise | 9,514 | 41,250 | 212 | about 212 ms |
| Solution | 272 | 120 | 0 | about 44 ms |

About 44 ms of the solution is building the form and the DOM for 150 fields and starting the app.

## Root cause
Three things walk all 150 fields for every edit:
1. **The group validator** (`withinLimit`) adds up every control. It ran 212 times: once per edit (60), and, by my arithmetic from the counters, about 150 more times at start-up while the 150 inputs registered themselves with their controls. I did not isolate the start-up runs directly.
2. **`totalText()`** in the template adds up every control again on every change-detection pass.
3. **`amountText(i)`** formats the amount of every line on every pass, 150 per tick.

## The fix
Keep the page's numbers as data, updated by the one control that changed: a `valueChanges` subscription per control updates that line's value and amount text, adjusts the running total by the *difference* (`total += new - old`), and recomputes the over-limit flag from it. The template reads fields. The group validator is gone: the rule is checked where the total is kept.

## What this changes in the design
- The over-limit rule no longer lives in the form's validity (`form.errors`). If other code needs `form.valid` to reflect it, the running total can set an error on the group when it crosses the limit: one `setErrors` call per edit instead of a pass over every field.
- The 60 edits are not the whole story: the start-up work (building 150 controls) is the same in both versions.

## Take-aways
1. **Work per keystroke should be proportional to what changed.** Here that is one field, not 150.
2. **A form-level validator is a loop over the form**, and it runs on every change anywhere in it.
3. **Count the runs you did not trigger**: 150 validator runs happened before the user typed anything.

## Go further
- Replace the three hand-written updates with `computed()` signals over a signal per line. What does the template look like, and what does Angular track for you?
- Use `updateOn: 'blur'` for the controls. How do the counters and the user's experience change?
- Put the group validator back, but make it incremental. What would it need to remember?

## Further reading
- [[59]](../../../../docs/READING-LIST.md#ref59): reactive forms.
- [[60]](../../../../docs/READING-LIST.md#ref60): form validation.

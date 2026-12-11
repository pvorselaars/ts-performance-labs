# L10-05: Survey tree - Solution

## What the measurements show
Counters over one run (the build and 100 answers), measured in this repository's harness. The middle rows are the exercise with only one change applied, in a copy:

| Version | `validatorCalls` | `summaryUpdates` |
|---|---|---|
| Exercise | 1,081 | 540 |
| Quiet adds only (`emitEvent: false`) | 1,081 | 100 |
| Build each section before attaching it only | 281 | 140 |
| Both (the solution) | 282 | 100 |

The two fixes address different counters: quiet adds stop the announcements but not the validations; attaching complete sections stops most validations but still announces once per section.

## Root cause
`addControl` revalidates the control's ancestors and, by default, emits `valueChanges` up the tree. The exercise attaches an empty section to the form and then adds ten questions to it one at a time, so each of the 400 questions triggers the section validator, the survey validator and an announcement that the progress summary handles.

## The fix
Create each section with its controls already in it, attach it with `{ emitEvent: false }`, and revalidate the whole form once at the end.

## Take-aways
1. **A tree is cheapest built from the leaves up**, and attached once.
2. **Building is not the same as editing.** Nobody needs to hear about the form while it is being created.
3. **Count before the user does anything.** The setup cost showed up in the counters at zero edits.

## Go further
- Construct the whole `FormGroup` in one expression from the schema: what are the counters?
- With 400 controls, what does each *edit* cost? The 100 answers cost about 2 validator runs each; what would make that grow with the form's size?
- Where would `FormArray` fit in a questionnaire with a variable number of answers?

## Further reading
See Level 10 in [the reading list](../../../../docs/READING-LIST.md#level-10-angular-rendering-forms).

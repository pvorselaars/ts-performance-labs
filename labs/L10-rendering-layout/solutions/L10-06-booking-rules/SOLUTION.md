# L10-06: Booking rules - Solution

## What the measurements show
Counters over one run (80 edits), measured in this repository's harness:

| Version | `autosaves` | `recalculations` |
|---|---|---|
| Exercise | 240 | 160 |
| Solution | 80 | 80 |

I only measured the two ends: not the single-change variants.

## Root cause
Each derived field has its own subscription to the field it depends on, and setting a derived field announces itself like any change. A change to *end* sets *nights*, which sets *total*, and every one of those setValue calls also makes the **form** announce a change, which saves the draft. One edit produced up to three saves and two recalculations.

## The fix
One subscription per input computes all three derived values together and sets them with `{ emitEvent: false }`. The form announces the change once, when the input itself changed, and by then the derived values are already in place, so the saved draft is complete.

## Take-aways
1. **A derived value is a function, not a chain of reactions.** Compute it in one place.
2. **Setting a control announces by default.** Decide who needs to hear.
3. **Check the draft, not only the screen**: the checksum includes the saved JSON, so a fix that saves an incomplete draft fails.

## Go further
- Replace the subscriptions with a signal `computed` per derived value. What disappears?
- With `updateOn: 'blur'` on the three inputs, how many saves does typing a date cause?
- What would happen if two derived fields depended on each other?

## Further reading
See Level 10 in [the reading list](../../../../docs/READING-LIST.md#level-10-angular-rendering-forms).

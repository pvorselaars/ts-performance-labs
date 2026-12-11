# L10-04: Signup validators - Solution

## What the measurements show
Counter over one run (60 edits), measured in this repository's harness:

| Version | `validatorCalls` |
|---|---|
| Exercise | 1,114 |
| Solution | 162 |

## Root cause
The form subscribes to its own `valueChanges` and calls `updateValueAndValidity()` on every control "to keep the Sign up button honest". Angular already does that for the control that changed and for its parents. The subscription re-runs all eight validators (and, through the parent, the group validator) after every edit. It is also easy to miss: validity was already correct, so removing it changes no output.

## The fix
Remove the blanket revalidation. The one real dependency (the confirmation field depends on the password) gets a targeted `confirm.updateValueAndValidity({ emitEvent: false })` when the password changes.

## Take-aways
1. **Validity is already maintained.** Code that "makes sure" of it is usually doing the work twice.
2. **Keep dependencies explicit and narrow**: one field, one trigger.
3. **`emitEvent: false` matters here**: without it, revalidating from a `valueChanges` handler re-emits and can loop.

## Go further
- Where would a validator that depends on several siblings go: on the group, or on each control? What does each cost per keystroke?
- What changes with `updateOn: 'blur'`?
- Make the pattern validators cheaper: which of the eight does the most work per call?

## Further reading
See Level 10 in [the reading list](../../../../docs/READING-LIST.md#level-10-angular-rendering-forms).

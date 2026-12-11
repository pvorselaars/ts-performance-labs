# L10 Boss: Onboarding - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `validatorCalls` | `autosaves` | `recalculations` | `backendRequests` | `staleResponses` |
|---|---|---|---|---|---|
| Exercise | 925 | 171 | 87 | 24 | 20 |
| Solution | 81 | 84 | 29 | 4 | 0 |

The median time is about 200 ms in both versions: it is dominated by the waits for the simulated service, which is why this exercise has no time budget.

## Root causes
Five counters, three causes.
1. **`validatorCalls`: revalidating everything.** A `valueChanges` subscription on the whole group calls `updateValueAndValidity` on every control after each edit. Each control already validates itself when it changes. The only control that depends on another is `confirm` (it compares with `password`), so that one is revalidated when `password` changes.
2. **`autosaves` and `recalculations`: a cascade of `setValue` calls.** Each derived field has its own subscriber, and each `setValue` emits again and triggers the group's autosave. One edit to `plan` becomes three recalculations and three saves. Working the derived fields out once from the two inputs, and setting them with `emitEvent: false`, leaves one save per edit.
3. **`backendRequests` and `staleResponses`: a request per keystroke.** Every partial postcode is sent, most are rejected, and slower answers can land after the customer typed on. `debounceTime` plus a completeness `filter` plus `switchMap` (which cancels the request that is out of date) leaves one request per postcode and no stale answers.

## Take-aways
1. **Read forms by event count.** Each `valueChanges` subscriber is a multiplier on every edit.
2. **`emitEvent: false` is a tool for derived values, not a way to hide a change.** Here the page and the saved draft are checked against the checksum.
3. **A request that is not cancelled is a request that can lose a race.**

## Go further
- Replace the derived-field subscribers with a `computed` over signals. What happens to `recalculations`?
- Debounce the autosave as well. What would the checksum have to say about the draft that is saved last?
- What happens to the address lookup when the user types a postcode, then deletes it again?

## Further reading
See the Lab 10 and Lab 11 entries of the [reading list](../../../../docs/READING-LIST.md).

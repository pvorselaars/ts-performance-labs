# S-SIG-01: Alarm banner - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `bannerFormats` | `notifications` |
|---|---|---|
| Exercise | 61 | 31 |
| Solution | 4 | 2 |

## Root cause
A `computed` notifies its readers when its new value is different from the old one, and by default "different" means `!Object.is`. `alarms` builds a new array on every evaluation (`filter().map()`), so even when the same ids are in it, it is a new object, and everything that reads it runs again: the banner's input changes (so the `OnPush` banner is checked and its text rebuilt), and the effect runs and counts one more notification. The readings are new every second, so the chain is set off every second.

## The fix
Give the `computed` an `equal` function that compares the content (`sameIds`). When it returns true, the computed keeps its old array, the input does not change, the banner is not checked and the effect does not run. It still runs every second, which is the cheap part: 200 comparisons. The banner is rebuilt four times: at the start, when two sensors go over the limit (second 20), when they clear (second 35) and when sensor 150 goes over (second 45).

## Take-aways
1. **Signals compare by reference unless you say otherwise.** Derived objects and arrays need an `equal` function.
2. **The cost of a derived value is what it triggers.** An effect that runs 30 times for nothing is a pager that rings 30 times for nothing.
3. **Cut the chain at the first node that can say "nothing changed".**

## Go further
- Use `distinctUntilChanged` on an RxJS stream for the same job: what does the comparison function look like?
- Replace the effect with a `computed` that returns a notification text, and call the pager from where the data arrives. Which version is easier to test?
- What happens if `sameIds` compares only the lengths?

## Further reading
See the Lab 9 and Lab 11 entries of the [reading list](../../../../docs/READING-LIST.md).

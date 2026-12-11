# L14-01: Support console - Solution

## What the measurements show
Counters over one run (7 loads of the list: the first, then six polls), measured in this repository's harness. Each row is the exercise with only one fix applied, in a copy:

| Version | `backendRequests` | `rowsCreated` | `labelCalls` |
|---|---|---|---|
| Exercise | 14 | 840 | 4,560 |
| + `shareReplay(1)` only | 7 | 840 | 4,560 |
| + `track t.id` only | 14 | 120 | 4,560 |
| + label built once per ticket only (OnPush row) | 14 | 840 | 840 |
| All three (the solution) | 7 | 120 | 840 |

The three counters are independent: each fix moves only its own counter, which is why a "fix" can look like progress without being finished.

## Root causes
1. **Two subscriptions, two requests.** `tickets$ | async` appears twice (the header and the list) and `tickets$` is a cold observable: every subscription makes its own request. Seven loads became fourteen requests.
2. **`track t` tracks by object identity.** The server returns new objects on every poll, so Angular sees 120 removed and 120 new items and destroys and re-creates every row. That is also why the agent loses their place.
3. **A method call in the template, on a component that is checked every time.** `label()` ran on every change-detection pass, and the shift clock caused four passes per poll.

## The fixes
1. `shareReplay(1)` on `tickets$`: all subscribers share one request per refresh.
2. `track t.id`: the same ticket keeps the same row; only its input changes.
3. The row is `OnPush` (the default in Angular 22) and builds its text in the input setter, once per new ticket.

## Take-aways
1. **A capstone is three small defects, not one big one.** Use the counters to separate them.
2. **Exact counters make partial fixes visible**: each fix moved exactly one number.
3. **Check the fix against the checksum**, because a page that is quicker and different is wrong.

## Go further
- `shareReplay(1)` keeps the subscription alive: what does `{ bufferSize: 1, refCount: true }` change, and which is right here?
- With `track t.id` and the row's input setter, the label is rebuilt for all 120 tickets on every poll. How would you rebuild only the ones that changed?
- Turn the template call into a signal `computed`, or a pure pipe. What do you gain?

## Further reading
See Levels 9 to 12 in [the reading list](../../../../docs/READING-LIST.md).

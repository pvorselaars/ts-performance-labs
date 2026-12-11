# L14-02: Order wall - Solution

## What the measurements show
Counters over one run, measured in this repository's harness. The middle rows are the exercise with only one fix applied, in a copy:

| Version | `backendRequests` | `openCalls` | `handledEvents` | `liveSubscribers` |
|---|---|---|---|---|
| Exercise | 72 | 264 | 270 | 6 |
| + shared product requests only | 5 | 264 | 270 | 6 |
| + unsubscribe on destroy only | 72 | 264 | 60 | 0 |
| + open list computed per update only | 72 | 276 | 270 | 6 |
| All three (the solution) | 5 | 66 | 60 | 0 |

The last single-fix row is higher (276, not lower than 264) for a reason worth noting: the wall instances that were never unsubscribed also keep recomputing, so with the leak in place the list is computed in 6 walls instead of 1. Fixing the leak is a precondition for the other numbers to mean anything.

## Root causes
1. **A leak.** `OrderWall` subscribes to the app-wide feed in its constructor and never unsubscribes. Each visit adds a listener that stays alive after its wall is gone: six visits leave six, and each update is handled by all of them (270 handled events instead of 60). Each dead wall also keeps its whole component alive.
2. **One request per row.** Every `ProductName` asks the server for its product when it is created: 12 rows on each of 6 visits, for five products.
3. **A getter in the template.** `open` filtered the list on every pass of change detection, though it only changes when a feed update arrives.

## The fixes
1. `inject(DestroyRef).onDestroy(() => sub.unsubscribe())` (or `takeUntilDestroyed`).
2. Share the answer per product, for the whole app: a `Map` of `http.get(...).pipe(shareReplay(1))`. In a real app this is a service, or an interceptor cache.
3. Compute `open` in the update handler, once per update.

## Take-aways
1. **A subscription has an owner.** If you cannot say who ends it, nobody does.
2. **A leak makes every other number worse**: do it first.
3. **Counts are exact in a way timings are not.** All four numbers here would be identical on any machine.

## Go further
- A first attempt at the product fix put `http.get(...)` in a template method with the `async` pipe. In this harness the run never finished (I stopped it): every response started a new change-detection pass, which created a new request. I did not investigate why real apps behave differently; find out, and say why the cache has to hold the *same observable* between passes.
- Where should the product cache be invalidated?
- Use `takeUntilDestroyed()`, and compare it with the `DestroyRef` version.

## Further reading
See Levels 3, 9, 11 and 12 in [the reading list](../../../../docs/READING-LIST.md).

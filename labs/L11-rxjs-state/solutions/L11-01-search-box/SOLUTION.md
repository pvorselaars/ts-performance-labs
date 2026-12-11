# L11-01: Search box - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, RxJS 7.8.2):

| Version | `requests` | `openSubscriptions` after destroy |
|---|---|---|
| Exercise | 13 | 12 |
| Solution | 2 | 0 |

Time is about 640 ms for both: the run is mostly the 10 ms typing gaps and the 250 ms pauses, so the time budget does not decide anything here.

## Root cause
`typed$.subscribe(query => search(query).subscribe(results => ... liveStock(...).subscribe(...)))`: a subscription inside a subscription inside a subscription.
- Every keystroke starts a request (13).
- Nothing connects an inner subscription to the next keystroke, so a previous query's result list, and its stock stream, are never replaced: each result list starts a new stock stream and none are closed (12).
- The outermost subscription is to a `Subject` that never completes, so nothing ends the chain when the component is destroyed.

## The fix
One pipeline: `debounceTime(100)` (wait for a pause), `distinctUntilChanged()`, `switchMap(search)` (a newer query replaces the older one), `switchMap` into the stock stream (a new result list replaces the old stock stream), and `takeUntil(destroyed$)`, completed in `ngOnDestroy`.

## Which operator fixes which counter
I removed one piece at a time from the solution:

| Version | `requests` | `openSubscriptions` |
|---|---|---|
| Debounce only, nested subscribes kept | 2 | 1 |
| `switchMap` + `takeUntil`, **no debounce** | 13 | 0 |
| Debounce + `switchMap`, **no `takeUntil`** | 2 | 1 |
| All of them | 2 | 0 |

- **`switchMap` does not reduce the number of requests.** It unsubscribes from the older query when a new one arrives, which can cancel the response, but the request has already been sent: the counter still says 13.
- **`debounceTime` is what reduces requests.** It does nothing for the leak.
- **`takeUntil` is the only thing that ends the chain** when the page goes away. Without it, one live stock stream remains.

## Take-aways
1. **Count at the service boundary.** Cancelling a stream is not the same as not sending the request.
2. **A nested `subscribe` is a subscription nobody owns.** If you cannot say what ends it, nothing does.
3. **Three problems, three operators.** `debounceTime` for how often, `switchMap` for which one counts, `takeUntil`/`takeUntilDestroyed` for how long.

## Go further
- Replace `takeUntil(destroyed$)` with `takeUntilDestroyed()` from `@angular/core/rxjs-interop`. What does it need from the injection context?
- What does the user see if the service answers the older query *after* the newer one in the exercise's version? (The exercise's fixed latency hides this.)
- Add `shareReplay` to the search stream. Does it change either counter?

## Further reading
- [[47]](../../../../docs/READING-LIST.md#ref47): `switchMap`.
- [[51]](../../../../docs/READING-LIST.md#ref51): `takeUntilDestroyed`.

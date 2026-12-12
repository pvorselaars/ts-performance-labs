# L11 Boss: Trading desk - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `searchRequests` | `orderRequests` | `formatCalls` | `glitches` | `openSubscriptions` |
|---|---|---|---|---|---|
| Exercise | 13 | 30 | 3,602 | 2,364 | 12 |
| Solution | 2 | 6 | 601 | 0 | 0 |

The median time is about 710 ms in both versions: it is dominated by the waits for the simulated services (and the pauses of the simulated user), which is why this exercise has no time budget.

## Root causes
1. **`searchRequests` and `openSubscriptions`: an unmanaged chain of subscriptions.** Each keystroke starts a request, and each answer starts a live stock stream that nobody closes. `debounceTime` + `distinctUntilChanged` sends one request per pause in typing, `switchMap` replaces the old request and the old stock stream, and `takeUntil` on destroy closes the last one.
2. **`orderRequests`: five `async` pipes on a cold stream.** Each pipe is its own subscription and so its own request. Subscribing once, with `@if (orders$ | async; as orders)`, shares the value with the whole block.
3. **`formatCalls` and `glitches`: one quote, three selectors joined again.** `combineLatest` over three streams derived from the same source emits once per source for every quote (three builds, two of them from a mixed state), and two `async` pipes subscribe separately. Deriving the panel from the quote in one `map` removes the mixed states, and `shareReplay({ bufferSize: 1, refCount: true })` builds the text once for both places.

## Take-aways
1. **Every `subscribe` needs an end, and every cold stream read twice runs twice.**
2. **Derive from one source in one step.** Joining streams that come from the same source brings back glitches that did not exist in the source.
3. **`refCount: true` matters.** Without it the shared stream would stay open after the page is destroyed, and `openSubscriptions` would not be 0.

## Go further
- Replace the stores with `signal` and `computed`. Which of the three causes can no longer happen?
- What does `shareReplay` do if the page later shows the panel in a third place after the first two are gone?
- Add `retry` to the order request. What happens to `orderRequests` when the service fails once?

## Further reading
See the Lab 11 entries of the [reading list](../../../../docs/READING-LIST.md).

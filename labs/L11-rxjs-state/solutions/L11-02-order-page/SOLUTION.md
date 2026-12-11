# L11-02: Order page - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, RxJS 7.8.2):

| Version | `requests` | `openSubscriptions` after destroy | Median time |
|---|---|---|---|
| Exercise | 50 | 0 | about 130 ms |
| Solution | 10 | 0 | about 129 ms |

The time is the same: it is dominated by the waiting between refreshes (10 x 12 ms), which both versions do.

## Root cause
The template has five `orders$ | async` expressions: one in the `@if` condition, two in the heading, one in the `@for`, one in the footer. `orders$` is a *cold* stream, so each `async` pipe subscribes on its own and each subscription sends its own request.

## The fix
`@if (orders$ | async; as orders) { ... }` subscribes once and puts the value in a template variable that everything inside the block reads.

## The other fix, and its trap
Sharing the stream with `shareReplay` also gives 10 requests, but only one of the two spellings lets go:

| Change to the exercise | `requests` | `openSubscriptions` after destroy |
|---|---|---|
| `.pipe(shareReplay(1))` | 10 | **1** |
| `.pipe(shareReplay({ bufferSize: 1, refCount: true }))` | 10 | 0 |
| One `@if ... as orders` (the solution) | 10 | 0 |

`shareReplay(1)` keeps its subscription to the source open even when the last subscriber has left, so the stream (and anything it holds) outlives the page. `refCount: true` closes it when the subscriber count drops to zero. The request counter alone would have called both fixes fine.

## Take-aways
1. **One subscription per template, not one per expression.** `as` is the cheapest sharing there is.
2. **`shareReplay` needs `refCount: true`** unless you really want the stream to live forever.
3. **Read the leak counter after the destroy.** The request counter does not see it.

## Go further
- The first draft of this exercise completed the source stream in `ngOnDestroy`, and then `shareReplay(1)` looked fine. Why does completing the source hide the leak?
- Replace the `async` pipe with `toSignal()`. What does that do to the number of subscriptions?
- What does the page show between a refresh and its answer? What would you want it to show?

## Further reading
- [[49]](../../../../docs/READING-LIST.md#ref49): `AsyncPipe`.
- [[48]](../../../../docs/READING-LIST.md#ref48): `shareReplay`.

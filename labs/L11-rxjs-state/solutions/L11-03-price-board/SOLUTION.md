# L11-03: Price board - Solution

## What the measurements show
Measured with the harness on Node 24.22 (RxJS 7.8.2):

| Version | `formatCalls` | `glitches` | Median time |
|---|---|---|---|
| Exercise | 13,503 | 8,907 | about 5.6 ms |
| Solution | 1,501 | 0 | about 1.2 ms |

## Root cause: two multipliers
1. **Three emissions per quote.** `net$`, `vat$` and `rate$` all come from `quote$`. When a quote arrives, they emit one after the other, and `combineLatest` emits after *each* one: first with the new net and the old VAT and rate, then with new net and VAT, then with all three new. Two of the three screens are built from mixed state (the glitches).
2. **Three subscribers, no sharing.** `panel$` is cold, so the header, the cart and the checkout each run the whole pipeline: 3 x 3 = 9 per quote.

(1,500 quotes x 9 = 13,500, plus 3 for the first value of each subscriber.)

## The fix
Derive the panel from **one** emission of the **one** source: `quote$.pipe(map(q => formatPanel(q.netCents, q.vatCents, q.rate)))`, and share it with `shareReplay({ bufferSize: 1, refCount: true })` so the three places reuse the same result.

## Each half alone
| Version | `formatCalls` | `glitches` |
|---|---|---|
| Keep `combineLatest`, add `shareReplay` | 4,501 | 2,969 |
| Single `map` from `quote$`, no sharing | 4,503 | 0 |
| Both (the solution) | 1,501 | 0 |

Sharing divides the work by three but leaves the glitches. The single `map` removes the glitches but still does the work three times. Only both reach the budget.

## Take-aways
1. **`combineLatest` of streams from one source is a diamond.** It will emit more than once per change, with intermediate states that never existed.
2. **A cold stream is work per subscriber.** Sharing turns n into one.
3. **Count wrong states, not only calls.** The `glitches` counter shows a defect that the call count only hints at.

## Go further
- Keep three separate selectors but add `debounceTime(0)` (or `auditTime`). Does the glitch counter go to zero, and what did you pay?
- What does `distinctUntilChanged()` on `quote$` do if two quotes are equal?
- Write the same store with signals and `computed()`. Which of the two multipliers goes away by design?

## Further reading
- [[50]](../../../../docs/READING-LIST.md#ref50): `combineLatest`.
- [[48]](../../../../docs/READING-LIST.md#ref48): `shareReplay`.

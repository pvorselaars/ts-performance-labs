# L09-01: Catalog table - Solution

## What the measurements show
The CPU profile is flat; the counter is what shows the problem. Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `formatCalls` | Median time | Allocated |
|---|---|---|---|
| Exercise | 32,400 | about 398 ms | about 17 MB |
| Solution | 1,200 | about 26 ms | about 4.3 MB |

400 products x 3 formatted cells = 1,200 calls for one pass over the table. The exercise did 27 passes: one per tick (25), and two at start-up. I did not look into the two start-up passes any further.

## Root cause
The template calls `priceWithVat(p)`, `stockLabel(p)` and `reservedValue(p)` for every row. Angular does not know that these methods only depend on `p`: with the `Eager` strategy it re-evaluates every binding of the component on every tick, so a change to the clock re-formats the whole table.

## The fix
Work out the display text once, when the data is created, and let the template read plain fields (`{{ r.price }}`). Nothing in the template calls a function any more, so a tick costs only the property reads.

## Other fixes I measured
| Change | `formatCalls` | Verdict |
|---|---|---|
| `OnPush` on the component, clock as a `signal` | 31,200 | **Does not help.** The clock is read in this component's template, so the component is dirty on every tick, and a dirty component re-runs all of its bindings. |
| Three **pure pipes** (`{{ p \| price }}`) | 1,200 | Works: a pure pipe is only called again when its input object changes. |
| Precomputed rows (the solution) | 1,200 | Works, and the template stays trivial. |

I did not measure moving the clock into its own `OnPush` component, which should also work because the table's component would no longer be dirty on a clock tick.

## Take-aways
1. **A method in a template is a loop you did not write.** Its call count is (rows x bindings x ticks).
2. **Count, don't profile.** The profile has no hot function; the counter has an obviously wrong number.
3. **`OnPush` skips a component only when nothing in it is dirty.** Putting the changing value in the same component keeps it dirty.

## Go further
- Make `clock` change every 100 ms instead of every second. What does each of the three fixes cost now?
- Add a sort control that reorders the rows. When does the precomputed version have to recompute, and what does it cost?
- Try a `computed()` signal for the rows. Does the template-call count still drop?

## Further reading
- [[43]](../../../../docs/READING-LIST.md#ref43): runtime performance.
- [[44]](../../../../docs/READING-LIST.md#ref44): `ChangeDetectionStrategy`.

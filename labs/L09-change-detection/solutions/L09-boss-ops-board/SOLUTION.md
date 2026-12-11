# L09 Boss: Ops board - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `formatCalls` | `describeCalls` | `renders` | Median time | Allocated |
|---|---|---|---|---|---|
| Exercise | 19,800 | 3,300 | 1,600 | about 508 ms | about 15.8 MB |
| Solution | 600 | 106 | 115 | about 28 ms | about 3.9 MB |

## Root causes
Three independent causes, one per section of the page. Each counter points at exactly one of them.
1. **`formatCalls`: formatting from the template.** The stock table calls `priceWithVat()`, `stockLabel()` and `reservedValue()` for each row on every tick, and the clock makes every tick a full pass over 200 rows. The data does not change, so the formatted rows can be computed once (the fix builds a `rows` array when the board is created).
2. **`describeCalls`: `Eager` gauge components.** Each `GaugeComponent` is checked on every tick because it uses the `Eager` strategy. Making it `OnPush` means it runs again only when its input reference changes. The feed used to change a gauge in place, so it has to replace the object instead (`{ ...g, value: g.value + 123 }`), otherwise the gauge shows a stale value and the checksum is wrong.
3. **`renders`: `track $index`.** A new message goes in at the top, so every message moves one position down. With `track $index` Angular sees a new item in every slot and rebuilds all 100 children each time. `track m.id` lets it move the existing ones.

## Take-aways
1. **A boss is read counter by counter.** The three counters separate causes that the time alone would blur together.
2. **Fixes interact.** `OnPush` needs immutable updates, and an immutable feed is only worth it if the child skips its check.
3. **Check the page, not only the counters.** A fix that skips a needed check shows a stale value, and only the checksum tells.

## Go further
- Move the formatting into a pure pipe instead of precomputed rows. Which counter changes?
- Make the clock a `signal` and the board `OnPush`. Which components run on a tick now?
- Make the table 2,000 rows long. Which fix still pays off, and what would you add?

## Further reading
- [[44]](../../../../docs/READING-LIST.md#ref44): `ChangeDetectionStrategy`.
- [[45]](../../../../docs/READING-LIST.md#ref45): skipping subtrees.

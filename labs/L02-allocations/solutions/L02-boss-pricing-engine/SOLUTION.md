# L02 Boss: pricing engine - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profiles show
Measured with the harness, a raw `.cpuprofile` and subsets of the fixes, on Node 24.22 (V8 13.6). **Three** defects, all already seen in Lab 2:

| # | Defect | In the profiles | Earlier exercise |
|---|---|---|---|
| 1 | `revenueBySku` is a `reduce` that returns `{ ...acc, [key]: ... }` for every line: each step copies up to 100 keys | **57%** of CPU samples on that one line, and about **1.3 GB** of the allocation | [L02-01](../../../L02-allocations/solutions/L02-01-customer-totals/SOLUTION.md) |
| 2 | `priceLine` creates seven closures on every call (about 500,000 calls, so about 3.5 million functions) | About **280 MB** of allocation; only about 20 ms of time | [L02-03](../../../L02-allocations/solutions/L02-03-record-validation/SOLUTION.md) |
| 3 | `parseLine` adds optional properties conditionally, in an order that depends on the feed: several hundred different hidden classes (479 in a sample of 20,000 lines, counted with `%HaveSameMap`), so every property read in the hot loop is megamorphic | **No allocation at all**; about 75 ms of time, spread over the `rules` and `priceLine` frames rather than on any one line | [L02-02](../../../L02-allocations/solutions/L02-02-sensor-readings/SOLUTION.md) |

Harness output before: about 450 ms, about 1,675 MB allocated. After: about 58 ms, about 51 MB. The checksum is identical.

## How they mask each other
Measured by applying subsets of the fixes (median of 3 to 5 warmed runs; budgets: 150 ms and 100 MB):

| Shapes | Closures | Spread | Median time | Allocated |
|---|---|---|---|---|
| | | | 443 ms | 1,675 MB |
| x | | | 315 ms | 1,667 MB |
| | x | | 407 ms | 1,395 MB |
| | | x | 168 ms | 337 MB |
| x | x | | 303 ms | 1,387 MB |
| x | | x | 81 ms | 330 MB |
| | x | x | 136 ms | **59 MB** |
| x | x | x | 60 ms | 51 MB |

*The rows were measured in one session and the summary above in another, so the same configuration differs by a few milliseconds (443 vs 450 ms before, 60 vs 58 ms after). That is run-to-run noise: compare rows within the table, not against the summary.*

- **#1 (spread) hides everything else in the profile.** While it is 57% of the samples, the closures and the shapes look like noise. Fix it and the profile gets flat.
- **#2 (closures) only shows in the allocation row.** After fixing #1 the run takes 81 ms with the closures still there, but allocates 330 MB against a budget of 100.
- **#3 (shapes) only shows in the time row, and only mildly:** it costs about 75 ms on a run that would otherwise take 60. With #1 and #2 fixed but #3 not, the run takes 136 ms and **still passes the time budget of 150 ms**. This budget does not force you to fix #3: **a passing gate is a floor, not the end of the investigation.** Your post-mortem should list it anyway, because the `rules` and `priceLine` frames in a CPU profile (23% together) are slower than a loop of this size should be, and `%HaveSameMap` on a few lines shows why.

## Fixes
1. A `Map` accumulator updated in place, converted with `Object.fromEntries` once at the end (same key order: the first appearance of each SKU).
2. Build the rule functions once, at module level, and pass the line and the tier in as arguments.
3. Construct every `Line` with one literal that lists all ten properties in the same order, with `undefined` for the ones a feed doesn't give. Every line then has one hidden class.

## A good post-mortem for this one
> **Pricing engine, 100,000 lines.** *Summary.* Each run took ~0.4 s and allocated ~1.7 GB. *Root causes.* (1) Spread-copy reducer: ~1.3 GB and 57% of CPU. (2) Seven closures per `priceLine` call: ~280 MB. (3) Lines built with feed-dependent property order: ~480 hidden classes, so megamorphic reads in the hot loop: ~75 ms and no allocation. *Masking.* #1 hid the rest in the profile; after fixing it, #2 was still above the allocation budget and #3 was only visible as slow `rules` frames. *Detection.* An allocation-per-run budget catches #1 and #2; #3 needed a time budget tighter than the gate, or a shape-count check. *What I got wrong.* (Typical) "The release added two fields, so the parsing must be the cost": the parsing was a small part; most of the change came from lines no longer sharing a shape. *Prevention.* Time and allocation budgets in CI on a production-sized order book; a unit test that asserts every parsed line has the same keys in the same order.

## Take-aways
1. **Read both numbers.** Time and allocation each hid a defect from the other.
2. **After every fix, profile again.** The first fix changed the whole picture twice.
3. **Some defects cost nothing in the allocation row.** Shapes are only visible in time, and only mildly: look for frames that are slow for what they do.
4. **A passing budget is not proof that you found everything.**

## Go further
- Make the budget tight enough to force #3 (about 100 ms). How much noise does that budget now have to survive on your machine?
- Add one more optional field to the feeds and measure the time with and without the shape fix. What happens to the cost as the number of distinct shapes grows?
- Try `class Line` with a constructor instead of the literal. Is there any difference?

## Further reading
- [[16]](../../../../docs/READING-LIST.md#ref16): how V8 stores objects.
- [[42]](../../../../docs/READING-LIST.md#ref42): shapes and inline caches.
- [[4]](../../../../docs/READING-LIST.md#ref4): why bulk garbage is expensive even though each object is cheap.

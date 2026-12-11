# L06 Boss: telemetry ingest - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profiles show
Measured with the harness, a raw `.cpuprofile`, a sampling heap profile and subsets of the fixes, on Node 24.22 (V8 13.6). **Three** defects, all in the style of Lab 6:

| # | Defect | In the profiles | Earlier exercise |
|---|---|---|---|
| Q | The intake queue is an 80,000-element array drained with `shift()` | About **89%** of CPU samples are self time in `workload`, where the built-in `shift` is inlined; the cost grows with the length of the array | [L06-02](../../../L06-runtime-effects/solutions/L06-02-crawl-queue/SOLUTION.md) |
| S | `scrub` removes two properties with `delete`, which moves every event into **dictionary mode** (checked with `%HasFastProperties`: `true` before, `false` after the first `delete`) | About 64 MB of extra allocation in the heap profile, and slower reads of `host`, `ms`, `level` and `trace` six times per event | [L06-01](../../../L06-runtime-effects/solutions/L06-01-strip-secrets/SOLUTION.md) |
| F | `formatLine` builds the formatter with `new Function(...)` for each event | The largest allocation source (about 65 MB extra); 4.7% of CPU in `formatLine`, the rest of its cost in the garbage collector | (new in this fight) |

Harness output before: about 1,046 ms, about 112 MB allocated. After: about 17 ms, about 22 MB. The checksum is identical.

## How they interact
Applying subsets of the fixes (median of warmed runs; budgets 40 ms and 60 MB; allocation by sampling heap profile in a scratch script, so not the same figures as the harness):

| Scrub with literal | Index instead of `shift` | Format function hoisted | Median time | Allocated (scratch) |
|---|---|---|---|---|
| | | | 1,065 ms | 161 MB |
| | | x | 214 ms | 96 MB |
| | x | | 83 ms | 168 MB |
| | x | x | 35 ms | 96 MB |
| x | | | 490 ms | 125 MB |
| x | | x | 198 ms | 31 MB |
| x | x | | 54 ms | 125 MB |
| x | x | x | 17 ms | 32 MB |

- **The time cost is not additive.** Q alone removes 980 ms and F alone removes 850 ms, from a total of 1,065. The three costs overlap: with the queue still using `shift`, every fix to the *other* two steps changes the time considerably. I did not isolate the mechanism, so treat the interaction as measured rather than explained. The practical consequence is the same: **fix one, measure again.**
- **Time alone does not force S.** With only Q and F fixed the run takes 35 ms and passes the time budget of 40 ms; allocation (96 MB against a budget of 60) is what catches it.
- **Allocation alone does not force Q.** With S and F fixed the run allocates 31 MB, and still takes 198 ms.
- **The two budgets together force all three.**

## Fixes
- **Q**: keep a `head` index and read `incoming[head++]`. Nothing is moved.
- **S**: return a new object literal with all seven properties in one fixed order (the scrubbed fields set to `''`), so the shape stays fast.
- **F**: write `formatLine` as a plain function (or arrow) at module level.

## A good post-mortem for this one
> **Telemetry ingest, 80,000 events.** *Summary.* ~1 s and >100 MB per batch for a few MB of data. *Root causes.* (Q) `Array.shift()` on a large array, (S) `delete` turning every event into a dictionary-mode object, (F) a function compiled with `new Function` for each event. *Interaction.* The three costs overlapped, so each fix on its own looked smaller than its profile share. *Detection.* The CPU profile named the function but not the cause; the allocation profile and `%HasFastProperties` supplied the rest. *What I got wrong.* Tuning the hash and the logging, which were never on the profile. *Prevention.* A time and an allocation budget on a production-sized batch; code review for `shift()` in loops, `delete` on hot objects, and `new Function` / `eval`.

## Take-aways
1. **One profile row can hide several defects.** 89% in `workload` was the queue; the other two were in different rows (allocation and shapes).
2. **Budgets are complementary.** Neither time nor allocation alone forced all three fixes.
3. **Re-measure after every fix**, because the costs overlap.
4. **Ask V8 directly** (`%HasFastProperties`) before claiming a shape effect.

## Go further
- Replace `delete` with assigning `undefined`: is the object still in fast mode, and does the checksum change?
- Move the batch size from 80,000 to 20,000 and to 320,000. Which of the three scales worst?
- Replace the head index with a ring buffer; when would it matter?

## Further reading
- [[16]](../../../../docs/READING-LIST.md#ref16): fast versus dictionary-mode properties.
- [[35]](../../../../docs/READING-LIST.md#ref35): monomorphism and uniform shapes.
- [[20]](../../../../docs/READING-LIST.md#ref20): why removing from the front of an array is linear.

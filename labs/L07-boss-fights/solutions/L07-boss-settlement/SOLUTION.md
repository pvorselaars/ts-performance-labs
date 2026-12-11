# L07 Boss: settlement - Solution

Read this only after you have passed *and* written your post-mortem. Then compare yours with the one below.

## What the profiles show
Measured with the harness, a raw `.cpuprofile` and a count of what is retained, on Node 24.22 (V8 13.6). **Three** defects, in the order a CPU profile exposes them:

| # | Defect | Where it shows | Earlier exercise |
|---|---|---|---|
| 1 | Deduplicating with `seen.includes(t.ref)` on an array: O(n²) | **71%** of CPU samples (50% on the `includes` line, 21% on the loop that holds the inlined call) | [L01-01](../../../L01-hot-spots/solutions/L01-01-contact-import/SOLUTION.md) |
| 2 | A reducer that returns `{ ...acc }` for every transaction: each step copies up to 400 keys | 26% of CPU, and **almost all of the 1.9 GB** allocated | [L02-01](../../../L02-allocations/solutions/L02-01-customer-totals/SOLUTION.md) |
| 3 | The audit trail is a module-level `Map` keyed by the transaction object, so every transaction and its trail stay alive forever | **Nothing** in CPU or allocation. About **18 MB retained after each run** | [L03-01](../../../L03-leaks/solutions/L03-01-request-memo/SOLUTION.md) |

Harness output before: about 811 ms, about 1,892 MB allocated, about 18 MB kept. After: about 11 ms, about 42 MB allocated, 0 MB kept. The checksum is identical.

## How they mask each other
- **#1 hides #2 in the CPU profile.** While the `includes` line is 70% of the samples, the spread looks like a minor cost. Only after fixing the dedupe does the spread dominate the profile. But the *allocation* row already pointed at it from the first run: 1.9 GB for a few hundred numbers.
- **#3 is invisible to both of the others' tools.** It passes the time and allocation budgets in every version. Only the retained row, and a heap snapshot, find it.
- **Each fix alone is not enough.** Measured by applying subsets of the fixes (median of 5 warmed runs; time budget 35 ms, retained budget 3 MB):

| Fixes applied | Median time | Kept after GC |
|---|---|---|
| none | 796 ms | 18.4 MB |
| 1 (dedupe) only | 249 ms | 18.8 MB |
| 2 (accumulator) only | 577 ms | 18.6 MB |
| 3 (leak) only | 824 ms | 0.0 MB |
| 1 + 2 | **15 ms** | **18.8 MB** (leak still there) |
| 1 + 3 | 249 ms | 0.0 MB |
| 2 + 3 | 593 ms | 0.0 MB |
| 1 + 2 + 3 | 11 ms | 0.0 MB |

  Fixing #1 and #2 makes the time budget pass but leaves the leak, which only the retained row reports. And the allocation budget only passes once #2 is fixed.

## Fixes
1. `Set` for the seen references. (O(n); first one seen still wins.)
2. A `Map` accumulator updated in place, converted with `Object.fromEntries` once at the end. (Same key order as before: insertion order of the first appearance.)
3. `WeakMap` for the audit trail, keyed by the transaction. Support can still read an entry for as long as the transaction object is alive; it is released with it.

## A good post-mortem for this one

> **Nightly settlement job, 12,000 transactions.**
> *Summary.* The job took ~0.8 s, allocated ~1.9 GB for a few hundred totals, and its memory grew by ~18 MB every night.
> *Root causes (in the order exposed).* (1) Array `includes` for de-duplication, O(n²): 71% of CPU. (2) Spread-copy reducer: ~400 key copies per transaction, ~1.8 GB of garbage. (3) Strong `Map` of audit entries keyed by transaction: 18 MB leaked per night. #1 masked #2 in the CPU profile; #3 was invisible to every CPU or allocation tool.
> *Detection.* Allocation per run, and memory after a full GC after each run, would have caught #2 and #3 months ago. A time budget alone caught only #1, and only once the feed was big.
> *What I got wrong.* (Typical) "The garbage collector is the problem": no, it was a symptom of #2. "The growth must be from the big allocation": no, they were separate defects with separate causes.
> *Prevention.* One budget per defect class: median time, allocation, and retained-after-GC, run in CI on a feed of production size.

## Take-aways
1. **Read every budget, then pick the tool.** Three failing numbers meant three different tools.
2. **Re-profile after every fix.** The second profile is a different picture.
3. **A leak lives outside the CPU profile.** It needs its own measurement.
4. **The expected answer is a small amount of allocation.** Compare the final number with the size of the data.

## Go further
- Revert the three fixes one at a time and record which budget row each one flips. Does the table match the one above?
- At what feed size does the original pass the time budget? What does that tell you about when the problem would have been noticed in production?
- Put the audit trail behind a bounded size (the last 50,000 entries) instead of a `WeakMap`. What changes for support?

## Further reading
- [[36]](../../../../docs/READING-LIST.md#ref36): the USE method: a systematic way to decide which resource to look at first.
- [[37]](../../../../docs/READING-LIST.md#ref37): blameless post-mortems.

# L04 Boss: import pipeline - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profiles show
Measured with the harness, a raw `.cpuprofile` and subsets of the fixes, on Node 24.22 (V8 13.6). **Three** defects, two of which are blocking and one of which is waiting:

| # | Defect | In the profile | Earlier exercise |
|---|---|---|---|
| A | `lookupAccounts` awaits each of 160 account lookups before starting the next: 160 x 4 ms. The service allows 8 at once, so an unbounded `Promise.all` fails with a 503 | **88% of CPU samples are `(idle)`**; about 560 ms of the 710 ms | [L04-02](../../../L04-event-loop/solutions/L04-02-avatar-lookup/SOLUTION.md) |
| B | `parseUpload` is `async` but parses the whole 120,000-line upload in one `JSON.parse` | A stall of about **22 ms**; 2.8% of samples | [L04-01](../../../L04-event-loop/solutions/L04-01-report-upload/SOLUTION.md) |
| C | `drain` awaits `applyRule` for each of 120,000 rows. The function returns a value immediately, so every `await` is only a *microtask* hop. Timers and I/O never get a turn | A stall of about **44 ms**; 5.2% of samples | (new in this fight) |

Harness output before: about 709 ms, about 47 ms loop stall. After: about 144 ms, about 3.7 ms. The checksum is identical.

## How they mask each other
Applying subsets of the fixes (median of 5 warmed runs; budgets: time 400 ms, stall 12 ms):

| A: bounded lookups | B: chunked parse | C: yield in drain | Median time | Loop stall |
|---|---|---|---|---|
| | | | 708 ms | 46 ms |
| x | | | 148 ms | 46 ms |
| | x | | 709 ms | 44 ms |
| | | x | 702 ms | 22 ms |
| | x | x | 708 ms | 4.2 ms |
| x | | x | 141 ms | 23 ms |
| x | x | | 149 ms | 47 ms |
| x | x | x | 145 ms | 4.3 ms |

- **A is the only fix that moves the time row**, and it does nothing for the stall. A profile that is 88% idle points you straight at A and makes the pipeline look "asynchronous, therefore fine".
- **The stall needs both B and C.** C is the larger block (about 44 ms) and B the smaller (about 22 ms): fixing only C leaves a 22 ms stall; fixing only B leaves 44 ms. Only both reach 4 ms.
- **C is the disguised one.** The loop is full of `await`, so it *reads* as asynchronous, but `await` on a promise that is already resolved is a microtask, and the event loop does not run timers or I/O until the microtask queue is empty. A loop of 120,000 such awaits holds the loop just like a plain `for` loop would. This is **microtask starvation**.

## Fixes
- **A**: eight workers pulling the next id from a shared counter, writing into the slot for that id (so order is kept). The service's limit is the pool size.
- **B**: parse in slices of about 128 KB cut on a line boundary, with `await setImmediate()` between slices.
- **C**: `await setImmediate()` every 4,000 rows. `setImmediate` yields to the *macrotask* queue, so pending timers and I/O run.

## A good post-mortem for this one
> **Import pipeline, 120,000 rows.** *Summary.* The import took ~0.7 s, and health checks timed out during it (up to ~46 ms without a turn). *Root causes.* (A) Sequential account lookups: the run was mostly waiting. (B) One synchronous `JSON.parse` for the whole upload: ~22 ms stall. (C) A drain loop that only awaited already-resolved promises: ~44 ms stall, because microtasks never let the loop run. *Masking.* A dominated the time row and the CPU profile; B and C only appeared in the loop-stall measurement and were the same kind of problem as each other. *What I got wrong.* "It's all `async`, so nothing is blocked." *Detection.* An event-loop-delay alert, not a latency average. *Prevention.* A loop-stall budget on a production-sized import in CI.

## Take-aways
1. **Waiting and blocking can both be in one run**, in different places, and one fix does not touch the other.
2. **`async`/`await` does not yield to I/O.** Only a macrotask boundary does: `setImmediate`, a timer, or real I/O.
3. **A promise that is already resolved still only costs a microtask**, and microtasks run before anything else in the loop.
4. **Measure the worst stretch, not the average.**

## Go further
- Replace `await setImmediate()` in `drain` with `await Promise.resolve()`. What does the stall row do, and why?
- Replace the yield every 4,000 rows with a time-based yield (yield when more than 2 ms have passed). What is better about it, and what does it cost?
- Move `drain` into a `worker_threads` worker. What do you pay to send the rows and the account map across?

## Further reading
- [[27]](../../../../docs/READING-LIST.md#ref27): the event loop's phases and where microtasks run relative to them.
- [[28]](../../../../docs/READING-LIST.md#ref28): not blocking the event loop.
- [[29]](../../../../docs/READING-LIST.md#ref29): `monitorEventLoopDelay`.
- [[30]](../../../../docs/READING-LIST.md#ref30): worker threads, for the "go further" question.

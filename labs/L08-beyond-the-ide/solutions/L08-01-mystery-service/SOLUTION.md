# L08-01 - Solution

## What the tools show
Measured with the harness, a raw `.cpuprofile`, and the diagnostic-report and heap-snapshot signals, on Node 24.22 (V8 13.6):

| Symptom | Command | What it printed | Conclusion |
|---|---|---|---|
| Slow | `npm run lab -- profile L08-01 --seconds 5 --cpu-prof`, then `lines` | **68%** of CPU samples on one line: `CUSTOMERS.filter((name, i) => CUSTOMERS.indexOf(name) === i)` in `/report`. **16%** in `pbkdf2Sync` (called from `/login`). 6% on the `sort`. | Two CPU defects: a quadratic de-duplication, and synchronous password hashing |
| Freezes | The harness's loop-stall row: about **100 ms** in the original, about **10 ms** after | The stall is as long as a single `/report` request (the quadratic dedupe) and, once that is fixed, as long as one `pbkdf2Sync` call | Both handlers hold the event loop for their whole run |
| Memory climbs | The harness's retained row: about **31 MB** after every run; two heap snapshots a few seconds apart (`--heapsnapshot-signal`) | The `tick` property of the emitter's internal event table holds an `Array` of about **400 listener closures after two runs** (one per `/events` request, 200 per run), and each closure keeps its 2,000-element snapshot alive | Something is registered on the module-level `bus` per `/events` request and never removed |
| (cross-check) | `kill -USR2` with `--report-on-signal` | A JSON report with `javascriptHeap.usedMemory` around 139 MB after a few loops, and a `libuv` list of handles; the `javascriptStack` is empty if the process was idle when the signal arrived, and shows the running handler if it was in the middle of one | Reports are a *picture of the moment*: good for "what is it doing right now", not for finding growth |

**The CPU profile does not show the leak.** It is not a hot line: it costs almost nothing in time. Only the retained measurement and the snapshots found it.

## Root causes and fixes
1. **`/report`: `filter(... indexOf(name) === i)`** is O(n) per element, so O(n²) over the 3,000 customers, executed synchronously on every request. **Fix:** `[...new Set(CUSTOMERS)]` (the first occurrence of each name wins, as before).
2. **`/login`: `pbkdf2Sync`** hashes on the main thread, so every sign-in blocks the loop for the duration of the hash and nothing else can run. **Fix:** the asynchronous `pbkdf2`, which runs on libuv's thread pool and calls back when done. The total CPU work is the same; the loop is free in the meantime.
3. **`/events`: `bus.on('tick', handler)` with no `off`.** Each request adds a listener whose closure holds a 2,000-element snapshot, and nothing ever removes it, so every request's data stays alive. **Fix:** `res.on('close', () => bus.off('tick', onTick))`. (Node prints "Possible EventEmitter memory leak" at 11 listeners; the service silenced it with `setMaxListeners(0)`, which turned the only warning into silence.)

Harness output before: about 940 ms, 100 ms loop stall, 31 MB retained. After: about 170 ms, about 10 ms, 0 MB. The checksum is identical.

## What the budgets do and do not enforce
Applying subsets of the fixes (median of 5 warmed runs):

| Fixes | Time | Loop stall | Kept after GC |
|---|---|---|---|
| none | 919 ms | 97.5 ms | 30.9 MB |
| report only | 274 ms | 15.4 ms | 30.9 MB |
| events only | 407 ms | 26.8 ms | 0.0 MB |
| login only | 299 ms | 26.3 ms | 31.0 MB |
| report + events | 273 ms | 15.4 ms | 0.0 MB |
| login + report | 178 ms | 9.0 ms | 31.0 MB |
| login + events | 296 ms | 26.4 ms | 0.0 MB |
| all three | 173 ms | 9.6 ms | 0.0 MB |

The retained budget (3 MB) strictly requires fixing `/events`. The time and stall budgets together require fixing `/report`. **Fixing `/login` is not strictly required by any budget** (it costs about 100 ms and about 6 ms of stall on top of the rest), but it is a real defect that the CPU profile shows at 16%. A passing gate is a floor, not the end of the investigation: your lab log should list all three.

## Take-aways
1. **Choose the tool from the symptom**: CPU profile for time, snapshots for retention, a report for "what is it doing now", GC trace for collector load.
2. **A CPU profile misses a leak, and a heap snapshot misses a hot loop.** Run both.
3. **Sync APIs in a server handler block everyone.** `...Sync` in the name is the smell; the async variant moves the work off the main thread.
4. **Every `on` needs an `off`.** Silencing a leak warning silences the only alarm.
5. **On a real server you will have a shell, not a UI.** Practise the flags until they are habit.

## Break your own fix
`pbkdf2` on the thread pool is bounded by the pool size (4 threads by default): a burst of sign-ins queues up behind it, and it shares the pool with file system and DNS calls. If the service must handle many sign-ins, size the pool (`UV_THREADPOOL_SIZE`) on purpose or use a worker. And a `Set` for 3,000 names is fine; with a few hundred thousand, memory becomes the concern.

## Go further
- Remove `bus.setMaxListeners(0)` from the original and run it. What does Node print, and when?
- Add `--trace-gc` to the run. How does the GC output differ between the exercise and the fixed service?
- Start the service for real (outside the harness) and reproduce the three symptoms with `curl` in a loop and `top`, with no harness at all.

## Further reading
- [[38]](../../../../docs/READING-LIST.md#ref38): Node's profiling flags (`--cpu-prof`, `--heap-prof`).
- [[39]](../../../../docs/READING-LIST.md#ref39): the diagnostic report: what it contains and how to trigger it.
- [[26]](../../../../docs/READING-LIST.md#ref26): taking and reading heap snapshots with Node's own tools.
- [[1]](../../../../docs/READING-LIST.md#ref1): methodology for working from symptoms to resources when all you have is a shell.

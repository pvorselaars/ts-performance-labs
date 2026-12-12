# L03 Boss: session gateway - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profiles show
Measured with the harness, heap snapshots (`v8.writeHeapSnapshot()` after two runs) and subsets of the fixes, on Node 24.22 (V8 13.6). **Three** leaks, all already seen in Lab 3, and each one holds up the others:

| # | Defect | What it keeps alive | Earlier exercise |
|---|---|---|---|
| 1 | `memo` is a module-level `Map` keyed by the request | The 700-number summary of every request | [L03-01](../../../L03-leaks/solutions/L03-01-request-memo/SOLUTION.md) |
| 2 | In `openSession`, `total` (a closure used once) and the `describe` closure kept in the registry share one scope; the arrow functions in that scope also capture `req` | The 800-number `history` of every session **and the request object itself** | [L03-02](../../../L03-leaks/solutions/L03-02-report-registry/SOLUTION.md) |
| 3 | A refresh timer is started per session and `close()` never clears it | The 150 live items of every session, **and `req` again**, through the timer's closure scope | (new in this fight) |

Snapshot after two runs (3,000 sessions): about 9,150 element arrays holding about 41 MB, and about 457,000 plain objects (the live items). Harness output before: about **38 MB still reachable after every batch**, 61 ms, 68 MB allocated. After: about **0.8 MB**, 17 ms, 57 MB. The checksum is identical.

## How they hold each other up
Measured by applying subsets of the fixes (median of 5 warmed runs after a full GC):

| `WeakMap` for the memo | Closure removed | Timer cleared | Kept after GC |
|---|---|---|---|
| | | | 38.0 MB |
| x | | | **38.0 MB** (no change) |
| | x | | 28.7 MB |
| | | x | 19.9 MB |
| x | x | | **28.7 MB** (same as closure alone) |
| x | | x | **19.9 MB** (same as timer alone) |
| | x | x | 10.6 MB |
| x | x | x | 0.8 MB |

- **The `WeakMap` does nothing on its own**, which is exactly what the team saw. A weak map only releases a value when its *key* becomes unreachable, and `req` stays reachable through the closure scope (#2) and through the timer's scope (#3). Both must be broken before #1 can have any effect. This is the "break your own fix" case from [L03-01](../../../L03-leaks/solutions/L03-01-request-memo/SOLUTION.md).
- **"Make sure sessions are closed" was already done** (`close()` is called for every session), but `close()` did not clear the timer, so closing changed nothing.
- **Only the three together get to zero.** Any two leave between 10 and 29 MB behind, which is still a leak that grows every batch.

## Fixes
1. `WeakMap` for the memo, as in L03-01.
2. Compute the label's total with a plain loop and capture only the finished `label`, so the closure kept in the registry holds a string and nothing else. (The arrow function in `Array.from` that captured `req` is gone too.)
3. Keep the timer returned from `setInterval` and call `clearInterval` on it in `close()`.

## How to find the interplay
In a heap snapshot, pick one retained `Array` of 700 numbers and follow **Retainers**: the path goes through the `WeakMap`'s table (value held because its key is alive), and when you follow the *key*, the path goes through `registry` → an entry → `describe` → `system / Context` → `req`. That one path shows both why the `WeakMap` didn't help and where the fix has to go next.

## A good post-mortem for this one
> **Session gateway, 1,500 sessions per batch.** *Summary.* Memory after GC grew by ~38 MB per batch. *Root causes.* (1) Strong `Map` memo keyed by request. (2) A closure scope shared by a throw-away function and the registry's `describe`, pinning the history and the request. (3) Per-session refresh timer never cleared, pinning the live items and the request. Each protected the others: the weak-map fix did nothing until #2 and #3 were fixed. *Detection.* Retained-after-GC in CI would have caught it on the first batch; a time or allocation budget never would. *What I got wrong.* "Switching the cache to a `WeakMap` should fix it", and "the sessions are closed, so they're released". *Prevention.* A retained-after-GC budget on a production-sized batch; a test that asserts the number of live timers is zero after `close()`.

## Take-aways
1. **A fix that "does nothing" is a clue, not a failure.** Something else holds the same objects: take a new snapshot and follow the same object again.
2. **Weak references only help when nothing else reaches the key.** Check what keeps the key alive before relying on a `WeakMap`.
3. **A timer, a listener and a callback each hold a scope.** Anything registered on a long-lived object needs the matching removal in `close()`.
4. **Retained memory is a property of the whole object graph.** One snapshot, followed from a leaked object to a root, is worth more than reading code.

## Go further
- Fix them in each of the five other orders. Which orders give "no change" after the first fix, and why?
- `unref()` stops a timer from keeping the *process* alive. Does it stop it from keeping its *callback* alive? Verify with a snapshot.
- Replace the per-session `setInterval` with one shared timer that walks a list of sessions. What does `close()` do now?

## Further reading
- [[22]](../../../../docs/READING-LIST.md#ref22): heap snapshots and retainers.
- [[23]](../../../../docs/READING-LIST.md#ref23): memory terminology.
- [[24]](../../../../docs/READING-LIST.md#ref24): `WeakMap` semantics.
- [[26]](../../../../docs/READING-LIST.md#ref26): heap snapshots in Node.

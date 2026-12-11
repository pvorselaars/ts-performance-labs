# L03-01 - Solution

## What the profile shows
Measured with the harness and a heap snapshot (written with `v8.writeHeapSnapshot()` after two runs), on Node 24.22 (V8 13.6):

- **Harness output:** about 15 ms, about 48 MB allocated: both within budget. **About 25 MB still reachable after a full GC, on every measured run**, against a budget of 3 MB. Only the retained budget failed.
- **Snapshot:** a snapshot taken after two runs (40,000 requests handled) contains about 80,000 plain `Object`s (one per request and one per summary; TypeScript interfaces are erased, so there are no `Request` or `Summary` types in the snapshot) and about 40,000 `Array`s (the `trace` arrays). The count scales with the number of runs. The **Retainers** panel leads from these objects to a `Map` held by the module-level variable `memo`.
- **Pattern:** the number goes up by the same amount after every run. A leak is growth that doesn't level off.

## Root cause
`memo` is a module-level `Map` keyed by the request *object*. A `Map` holds strong references to its keys and values, so every request and its summary stay reachable for as long as the process lives. The requests are never looked up again once their batch is finished, but nothing ever removes them either.

It is easy to write: caching the result of a function per request looks like a plain optimisation, and it is correct. It only goes wrong because the lifetime of the cache (the process) is longer than the lifetime of the keys (a request).

## Fix
A `WeakMap` keyed by the request object. A `WeakMap` doesn't keep its keys alive: once nothing else references a request, the entry (and the summary it points at) can be collected. The logger and the handler still get the same cached summary while the request is alive, so the work is still done once per request.

Retained memory drops from about 25 MB per run to 0. Time and allocation are unchanged, because the problem was never how much was made, only what was kept. The checksum is identical.

## Take-aways
1. **A leak is retained memory that grows with the work done, not a lot of memory.** Compare memory *after a full GC*, across repeated runs.
2. **Time and allocation can both look perfect.** A leak needs a snapshot and retainers to find.
3. **A cache needs an eviction policy or a lifetime.** A module-level `Map` or array that only ever grows is the commonest leak in Node services.
4. **When the cache's lifetime should follow the key's lifetime, use a `WeakMap`.** When it should follow *time or size*, use a bounded LRU.

## Break your own fix
A `WeakMap` only accepts objects as keys and cannot be iterated or sized, so you can't ask "how many entries?" or clear it. And it only helps if you *can* key by the object: a cache keyed by an id (a string or number) never goes away on its own, and needs a size limit or time-to-live. Also, the entry lives as long as the key does: if anything else keeps requests alive, the `WeakMap` can't help.

## Go further
- Keep the `Map` but cap it at 1,000 entries, evicting the oldest. What is the hit rate for this workload, and why?
- Add `memo.size` to a log line in the exercise version. How does it grow across runs?
- Run `node --heapsnapshot-signal=SIGUSR2` on a long-running script, send the signal twice and compare the two snapshots with the **Comparison** view.

## Further reading
- [[17]](../../../../docs/READING-LIST.md#ref17): Node's own guide to finding and fixing memory problems.
- [[22]](../../../../docs/READING-LIST.md#ref22): heap snapshots, retainers and the Comparison view in DevTools.
- [[24]](../../../../docs/READING-LIST.md#ref24): `WeakMap` semantics.

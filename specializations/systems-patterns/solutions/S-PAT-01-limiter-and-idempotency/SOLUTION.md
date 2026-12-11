# S-PAT-01: Limiter and idempotency - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6):

| Version | Median time | Allocated | `scans` | `peakKeys` |
|---|---|---|---|---|
| Exercise | about 33 ms | about 127 MB | 4,902,532 | 26,613 |
| Solution | about 8.3 ms | about 14 MB | 25,016 | 3,866 |

With only the limiter fixed (the store never evicts): about 8.4 ms and 14.6 MB, `peakKeys` 26,613. The time and allocation are all in the limiter; the store is a memory problem, and only `peakKeys` shows it.

## Root causes
1. **A limiter that rebuilds its history on every call.** `hits.get(client).filter(...)` visits every timestamp the client has in the window and allocates a new array, for every request, even though only the oldest ones can have expired. For a heavy client with 300 entries in the window that is 300 steps and a 300-element array per request. **Fix:** keep the timestamps in arrival order and step over the expired ones at the front with a head index. Each timestamp is visited once when it expires, and the array is compacted only now and then.
2. **A store that never lets go.** An answer older than the TTL can never be returned, but it stays in the map for the life of the process, so memory grows with the number of distinct keys ever seen. **Fix:** sweep expired entries from the front of the map (a `Map` iterates in insertion order and the entries were added in time order). Sweeping on every call costs more than it saves (I measured about 26 ms instead of 8 ms for the first attempt), so the fix sweeps every 512 calls.

## Take-aways
1. **A sliding window is a queue**, not a list to filter: it only changes at its two ends.
2. **A cache without a way out is a leak**, and a TTL check on read does not free anything.
3. **The housekeeping can cost more than the thing it protects.** Batch it.

## Go further
- Replace the window log with a token bucket: what do you give up (exactness at the window edges) and what do you save (memory per client)?
- Where does this go wrong with more than one gateway instance, and what does a shared store cost per request?
- Add a circuit breaker around `compute` that opens after 5 failures in a row. What does it need to remember?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

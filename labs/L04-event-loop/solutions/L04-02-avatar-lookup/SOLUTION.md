# L04-02 - Solution

## What the profile shows
Measured with the harness and a raw `.cpuprofile`, on Node 24.22 (V8 13.6):

- **Harness output:** about 607 ms against a budget of about 250 ms; allocation about 0.2 MB. Only time failed.
- **Sampling:** **98% of the samples are `(idle)`** (4,738 of 4,815). Your code is nearly absent from the profile. The process is not working; it is waiting.
- **The arithmetic fits:** 120 lookups x about 5 ms is 600 ms, which is the measured time.
- **The "obvious" fix fails:** `Promise.all` over all 120 lookups fails immediately with `503 overloaded (8 requests in flight)`, so the service has a concurrency limit of its own.

## Root cause
`await` inside a `for` loop makes each lookup wait for the previous one to finish. The lookups are independent, so nothing requires this, but the code says it. Total time is the **sum** of the latencies: n x 5 ms, with the CPU idle the whole time.

## Fix
Run a fixed number of lookups at once, and start the next as soon as one finishes. Eight workers pull the next index from a shared counter, and each writes its result into the slot for that index, so the output keeps the input order:

```ts
const avatars = new Array(userIds.length);
let next = 0;
async function worker() {
  while (next < userIds.length) { const i = next++; avatars[i] = await fetchAvatar(userIds[i]); }
}
await Promise.all(Array.from({ length: MaxInFlight }, worker));
```

Total time becomes about 120 / 8 x 5 ms = 75 ms, which is what was measured (about 76 ms, from about 607 ms). The checksum is identical. `next++` is safe without a lock because JavaScript runs one piece of synchronous code at a time.

## Take-aways
1. **Slow but idle means waiting.** Don't look for a hot line: look at the order of the `await`s.
2. **Sequential `await` in a loop is a sum; concurrent is a max.** If the calls are independent, the time should be about the slowest one (or batches of it), not all of them.
3. **Unbounded concurrency is a bug too.** Downstream services, connection pools, file handles and memory all have limits. Pick a limit on purpose.
4. **Keep results in input order** by writing into an indexed slot instead of pushing as they finish.

## Break your own fix
The limit of 8 is only right for this service. If it is shared with other callers, they use up part of the limit, and the "right" number is lower. A fixed pool is a guess; real systems adapt (back off on 429s and 503s, or use a shared limiter). Also, if the order of side effects matters, or one lookup depends on the previous result, the sequential version was not a bug.

## Go further
- Try 1, 2, 4, 8 and 12 workers (the last should fail). How close to the ideal 120 / n x 5 ms is each?
- Make one lookup in every 20 fail with a transient error. How should the pool behave, and what does it do to the checksum?
- Use `Promise.allSettled` on batches of 8 instead of a worker pool. How does the total time compare, and why is it worse when latencies vary?

## Further reading
- [[27]](../../../../docs/READING-LIST.md#ref27): how the event loop schedules the callbacks that continue each `await`.
- [[28]](../../../../docs/READING-LIST.md#ref28): Node's guide to not blocking the event loop.
- [[2]](../../../../docs/READING-LIST.md#ref2): why latency, not bandwidth, usually dominates many small requests.

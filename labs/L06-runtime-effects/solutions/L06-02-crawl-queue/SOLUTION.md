# L06-02 - Solution

## What the profile shows
Measured with the harness and a raw `.cpuprofile`, on Node 24.22 (V8 13.6):

- **Harness output:** about 363 ms against a budget of about 10 ms. Allocation is about 23 MB, which is within budget and the same as the fix. Only time failed.
- **Sampling:** **97%** of all samples (4,347 of 4,465) are on one line, `queue.shift()`. Nothing else matters.
- **Scaling.** Timing the same crawl at different sizes (in a scratch copy, same machine):

| Pages | with `shift()` | with a head index |
|---|---|---|
| 10,000 | 1.8 ms | 0.4 ms |
| 20,000 | 1.1 ms | 0.4 ms |
| 40,000 | 20 ms | 0.6 ms |
| 80,000 | 89 ms | 1.2 ms |
| 160,000 | 367 ms | 2.0 ms |
| 320,000 | 3,511 ms | 7.4 ms |

  These are single timings, so read the table for its shape: at these sub-2 ms sizes the 10,000-page figure is above the 20,000-page one, which is most likely noise from the code still tiering up. Up to 20,000 pages both take about a millisecond (the queue is only ever about half as long as the page count). Between 20,000 and 40,000 the `shift()` version bends sharply upwards, and from there it grows by about four times for each doubling (and ten times for the last one), while the head-index version grows in proportion to the number of pages.

## Root cause
`Array.prototype.shift` removes the first element and shifts everything else down. A naive implementation would be O(n) per call, and V8 avoids that for most arrays with an optimisation (it "left-trims" the array in place, moving the start of the backing store instead of copying elements). That trick doesn't apply to every array: the position of the bend matches the point where the queue (about 80,000 elements at its longest here) grows beyond V8's "large object" size, and from there each `shift()` copies the rest of the array. That explanation is our reading of the evidence (the bend is where large arrays begin, and the cost then looks like n per call); we did not instrument V8 to confirm it. What we did confirm is the behaviour: the cost per `shift()` jumps with the length of the queue, and the total grows like n squared.

So the code is O(n) per step in theory, and invisible in practice until the queue becomes long enough, which is why the 10,000-page test site said nothing.

## Fix
The crawler doesn't need to *remove* the front of the queue, only to know where it is. Keep a **head index** and read from it; `push` still appends at the end:

```ts
for (let head = 0; head < queue.length; head++) {
  const page = queue[head];
  ...
}
```

Nothing moves, so each step is O(1). Median time drops from about 363 ms to about 2.7 ms. The checksum is identical. The queue keeps its consumed entries until the crawl ends, which for a crawl that finishes is fine (see below for when it isn't).

## Take-aways
1. **An API's cost can depend on a size threshold inside the engine.** `shift()` is cheap for small arrays and expensive for big ones, and the code looks identical.
2. **A sharp bend in a scaling curve is a runtime effect, not an algorithm change.** Measure at several sizes, not one.
3. **Use the data structure that matches the access pattern.** A queue needs "append at the back, read at the front": a head index, a ring buffer or a linked list, not an array you shrink from the front.
4. **Test at production size.** The 10,000-page site was a perfectly good test of correctness and a useless one of performance.

## Break your own fix
A head index never frees consumed entries, so a queue that lives for days (a job queue, not a one-shot crawl) leaks them. Periodically compact it (`queue = queue.slice(head); head = 0` once `head` passes some threshold), or use a ring buffer or a two-stack queue. And the cliff is V8-version specific: it is a property of how this engine handles large arrays *today*, so don't rely on either the cliff or its absence.

## Go further
- Split the queue into several smaller arrays (for example, a list of fixed-size chunks). Where does the bend move to?
- Implement the compaction described above for a never-ending queue, and check that memory stays flat.
- Try `queue.splice(0, 1)` in place of `shift()`. Does it have the same cliff?

## Further reading
- [[5]](../../../../docs/READING-LIST.md#ref5): how V8 stores arrays: elements kinds and growth.
- [[20]](../../../../docs/READING-LIST.md#ref20): amortised analysis of dynamic arrays, the background to why `push` is cheap and removing from the front is not.
- [[3]](../../../../docs/READING-LIST.md#ref3): the V8 blog.

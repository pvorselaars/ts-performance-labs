# L04-01 - Solution

## What the profile shows
Measured with the harness and a raw `.cpuprofile`, on Node 24.22 (V8 13.6):

- **Harness output:** about 50 ms median time and about 56 MB allocated, both well within budget. **Loop stall: about 53 ms**, against a budget of about 12 ms. Only that row failed, and it is the one thing the time and allocation numbers can't tell you.
- **Sampling:** 87% of self time (3,573 of 4,112 samples) is on a single line, the `JSON.parse(...)` in `parseUpload`. It looks like an ordinary hot spot, and it is a reasonable-looking one: parsing 14 MB *should* take tens of milliseconds.
- **The giveaway is the match:** the longest stall (53 ms) is about as long as the whole upload took. The event loop got no turn at all during the parse.

## Root cause
`parseUpload` is declared `async`, but nothing in it ever waits: it does its whole job in one synchronous step, so the `async` is decoration. `split`, `join` and `JSON.parse` on 14 MB run to completion without returning to the event loop. Timers, incoming requests, health checks and every other callback in the process wait behind it, for as long as it takes.

A CPU profile alone is the wrong witness. It correctly says "this is where the time goes", but a function that takes 50 ms isn't a problem for a batch job and is a serious one for a server. **Whether it matters depends on who else is waiting.**

## Fix
Do the same work in small slices and let the event loop run between them:

```ts
while (pos < upload.length) {
  let end = upload.indexOf('\n', pos + SliceChars);   // cut on a line boundary: every slice is valid JSON
  if (end === -1) end = upload.length;
  rows.push(...JSON.parse(`[${upload.slice(pos, end).replaceAll('\n', ',')}]`));
  pos = end + 1;
  await setImmediate();                                 // let timers, I/O and other requests run
}
```

Each slice is about 256 KB, so the 14 MB upload is about 55 slices, and each takes about 1 ms on average. The longest stall drops from about 53 ms to about 3 ms (the slowest slice). **The total time does not go down**: it is about the same (about 48 ms), because the same work is done. What changed is that nobody waits more than a few milliseconds for a turn. The checksum is identical.

## Take-aways
1. **An event-loop stall is a latency problem for everyone else, not a throughput problem for the code that causes it.** Its signature is a fine median time and a bad worst case.
2. **`async` doesn't make code asynchronous.** Only waiting does. A long synchronous step between two `await`s blocks the loop just the same.
3. **Measure the delay, not just the duration:** `monitorEventLoopDelay`, or log the lateness of a recurring timer.
4. **Chunk on a natural boundary** (a line, a record, a page) so each piece is valid by itself, and yield between pieces (`setImmediate` for "after I/O", not `process.nextTick` or a resolved promise, which don't let the loop run).

## Break your own fix
Chunking costs a bit of overhead per slice and makes the code harder to follow, and it only helps if the work *can* be split. A single huge `JSON.parse` of one document cannot be sliced; there the options are a streaming parser, or moving the work to a worker thread (see Go further). Choose slice sizes by measuring the stall: too large and the stall is back, too small and you pay for the yields. And at a handful of uploads per hour, the original is fine.

## Go further
- Halve and double `SliceChars`. Plot the longest stall and the total time against it.
- Replace `setImmediate()` with `await Promise.resolve()`. Is the stall budget still met, and why or why not?
- Move the whole parse into a `worker_threads` worker and send back only the checksum. What do you pay for the data crossing the thread boundary?

## Further reading
- [[27]](../../../../docs/READING-LIST.md#ref27): how the event loop's phases work, and where `setImmediate` runs.
- [[28]](../../../../docs/READING-LIST.md#ref28): Node's guide to not blocking the event loop, including the JSON section.
- [[29]](../../../../docs/READING-LIST.md#ref29): `monitorEventLoopDelay`, the API the harness uses.

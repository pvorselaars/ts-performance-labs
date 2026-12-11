# S-WS-01: Slow consumers - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6):

| Version | Median time | Allocated | `serializations` | `peakBufferedKB` |
|---|---|---|---|---|
| Exercise | about 158 ms | about 110 MB | 120,000 | 14,513 |
| Solution | about 11 ms | about 24 MB | 400 | 514 |

With only one of the two fixes:

| Fix | Median time | Allocated | `serializations` | `peakBufferedKB` |
|---|---|---|---|---|
| Serialize once, send everything | about 17 ms | about 26 MB | 400 | 14,513 |
| Conflate for slow clients, serialize per client | about 152 ms | about 114 MB | 120,000 | 514 |

## Root causes
1. **The same update serialized once per client.** The text of an update does not depend on who receives it: 300 `JSON.stringify` calls per update make 300 copies of the same string. **Fix:** serialize once per update and hand the same string to every client (about 90% of the time here).
2. **No backpressure.** `send` always succeeds, because it only queues. For a client that drains 100 bytes a tick while 1 KB arrives each tick, the queue grows without bound, and in a real server so does the memory, until the process runs out or the client finally disconnects. **Fix:** look at `bufferedAmount`; above a high-water mark do not queue more, keep only the newest update for that client (conflation) and send it as soon as the client has caught up. A price feed only needs the latest value; a chat would need a different policy (drop the client, or a bounded queue).

## Take-aways
1. **Do the per-message work once, not per recipient.**
2. **A write that returns immediately is not a write that has happened.** Check the buffer.
3. **Choose what to lose before you need to.** Conflate, drop the oldest, or disconnect: the right answer depends on what the data means.

## Go further
- Replace the high-water mark with a count of queued messages. Which is the better limit for 1 KB messages and for 100 KB ones?
- With a real library (`ws`), what does `socket.send(data, callback)` tell you that `bufferedAmount` does not?
- Fan out through RxJS (`share`) in the Angular client instead. Where would a slow subscriber's backlog live?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

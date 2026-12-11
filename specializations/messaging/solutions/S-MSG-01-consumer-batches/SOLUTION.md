# S-MSG-01: Consumer batches - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6); the time is plain ms, dominated by the simulated 1 ms round trip:

| Version | Median time | `dbWrites` | `failedWrites` |
|---|---|---|---|
| Exercise | about 361 ms | 357 | 60 |
| Solution | about 9.4 ms | 9 | 3 |

With only the poison messages set aside at once (still one message per call): about 302 ms, 300 writes, 3 failed. So the retries cost about 60 ms and the missing batching about 290 ms.

## Root causes
1. **One round trip per message.** The cost of a call is fixed and the cost per row is small, so 300 calls cost 300 times the latency. **Fix:** store the queue in batches of 50: six calls.
2. **Retrying what cannot succeed.** The consumer retries a rejected message up to 20 times at once, but the database rejects a poison message every time: the retries are 57 wasted round trips (and would be a busy loop if nothing capped them). **Fix:** tell a permanent failure from a temporary one. A poison message goes to the dead-letter list at the first refusal. In a batch, the refusal names the message: set it aside and store the rest of the batch in the next call (three extra calls here, hence nine in total).

## Take-aways
1. **Batch where the cost is per call, not per row.**
2. **Classify failures.** Retry the temporary ones with a backoff, set the permanent ones aside, and keep a list of them so somebody can look.
3. **One bad message must not hold up a batch** or lose the good ones with it.

## Go further
- Batch by size *or* by age (flush after 5 ms). What does that do to the delay of the last message in a quiet period?
- What should happen to the queue's position (the acknowledgement) between the failed call and the next one?
- Process two batches concurrently. What do you have to guarantee about the order of stored messages?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

# L07 Boss: gateway - Solution

Read this only after you have passed *and* written your post-mortem. Then compare yours with the one below.

## What the profiles show
Measured with the harness, a raw `.cpuprofile` and subsets of the fixes, on Node 24.22 (V8 13.6). **Three** defects:

| # | Defect | Where it shows | Earlier exercise |
|---|---|---|---|
| A | `loadPrefs` awaits each preference lookup before starting the next: 120 x 4 ms, with the CPU idle. The service allows 10 at once, so an unbounded `Promise.all` fails with a 503 | The time row (about 430 ms of the 530 ms), and `(idle)` in the CPU profile | [L04-02](../../../L04-event-loop/solutions/L04-02-avatar-lookup/SOLUTION.md) |
| B | `JSON.parse(JSON.stringify(TEMPLATE))` for every message: a full copy of 400 blocks, when only the first block differs | **About 46 MB allocated against 0.5 MB**, and most of the long synchronous stretch | [L01-03](../../../L01-hot-spots/solutions/L01-03-config-edits/SOLUTION.md) |
| C | All messages are fingerprinted in one synchronous loop with no yield | The stall row | [L04-01](../../../L04-event-loop/solutions/L04-01-report-upload/SOLUTION.md) |

Harness output before: about 532 ms, about 46 MB allocated, about 50 ms loop stall. After: about 63 ms, about 0.5 MB, about 2 ms. The checksum is identical.

## How they mask each other
Applying subsets of the fixes (median of 5 warmed runs; budgets: time 150 ms, loop stall 8 ms):

| A: bounded lookups | B: no deep clone | C: chunked loop | Median time | Loop stall |
|---|---|---|---|---|
| | | | 533 ms | 53 ms |
| x | | | 105 ms | 57 ms |
| | x | | 494 ms | 15 ms |
| | | x | 534 ms | 41 ms |
| | x | x | 497 ms | 2.9 ms |
| x | x | | 63 ms | 15 ms |
| x | x | x | 62 ms | 2.1 ms |

- **A is the only fix that moves the time row**, and it does nothing for the stall: the process was idle during the waiting. A profile of the time alone leads you to A and makes you think you are finished.
- **The stall needs B *and* C.** B alone brings it from 53 ms to 15 ms (most of the synchronous stretch was the clone); C alone barely helps (41 ms) because the clones are still done in one block before the loop. Only together do they reach 2.9 ms.
- **B is the only fix that moves the allocation row** (46 MB to 0.5 MB), and it is not obvious from the time row, where it costs only about 40 ms.

## Fixes
- **A**: a pool of 10 workers pulling the next user, writing into the slot for that user so the order is kept.
- **B**: build each message from the template by copying only what differs: the message object, the block list and the first block. The other blocks are shared, which is safe because nothing mutates them.
- **C**: fingerprint in batches of 8 messages and `await setImmediate()` between batches, so the rest of the process gets a turn.

## A good post-mortem for this one

> **Weekly summary gateway, 120 users.**
> *Summary.* The gateway took ~0.5 s per run, allocated ~46 MB, and delayed every other request in the process by up to ~50 ms.
> *Root causes (in the order exposed).* (A) Sequential preference lookups: the run was mostly waiting. (B) Deep-cloning a 400-block template per message through JSON: 46 MB of garbage and most of the stall (fixing it alone takes the stall from 53 ms to 15 ms). (C) One long synchronous loop: no yield, so the rest of the stall. A hid B and C in the time row; B and C only appear in allocation and loop-stall.
> *Detection.* An event-loop-delay alert and an allocation budget in CI. The time budget alone would have called it fixed after A.
> *What I got wrong.* (Typical) "Fix the lookups and it's done": time passed; stall and allocation still failed. "The stall is the JSON parse": it was the clone *and* the loop.
> *Prevention.* A budget on all three rows, on a realistic recipient count.

## Take-aways
1. **Waiting and working are different problems with different tools**, and one run can have both.
2. **A passing time budget does not mean a healthy process.** Allocation and loop stall are separate rows.
3. **Defects interact.** B made C worse (it lengthened the synchronous stretch), and C did nothing until B was fixed.
4. **Respect limits you don't own.** The pool size comes from the service, not from what is fastest.

## Go further
- Raise the user count to 1,000. Which row grows fastest in the original, and which in the fixed version?
- Replace the batches of 8 with a time-based yield (yield whenever 2 ms have passed since the last one). When is that better?
- Move the fingerprinting into a worker thread. What do you now pay for sending the messages across?

## Further reading
- [[28]](../../../../docs/READING-LIST.md#ref28): not blocking the event loop.
- [[36]](../../../../docs/READING-LIST.md#ref36): the USE method.
- [[37]](../../../../docs/READING-LIST.md#ref37): blameless post-mortems.

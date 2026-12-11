# L12-01: Audit interceptor - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3):

| Version | `policyParses` | Median time | Allocated |
|---|---|---|---|
| Exercise | 1,200 | about 245 ms | about 114 MB |
| Solution | 1 | about 92 ms | about 21 MB |

The remaining ~92 ms is `HttpClient`, the stand-in server and the test's own bookkeeping.

## Root cause
The interceptor calls `JSON.parse(POLICY_JSON)` for every request. The policy document (about 54 kB, 400 rules) never changes, and the interceptor reads one flag from it. 1,200 requests parse it 1,200 times.

There were also two smaller costs: every response body was deep-copied with `structuredClone` and then serialised with `JSON.stringify` just to measure its size, and the copy and the size were never read by anything except a log line that is switched off.

## The fix
Parse the policy once and keep the result. Only touch the body when `logBodies` is on, and don't record a size nobody reads.

## What each part is worth
Measured by changing one piece at a time:

| Version | Median time | Allocated | `policyParses` |
|---|---|---|---|
| Exercise | about 245 ms | about 114 MB | 1,200 |
| Policy parsed once, clone and size kept | about 102 ms | about 28 MB | 1 |
| Clone and size removed, policy parsed every time | about 236 ms | about 107 MB | 1,200 |
| Solution (both) | about 92 ms | about 21 MB | 1 |

**The policy parse is nearly all of it.** The clone and the size computation are worth about 10 ms and 7 MB, and the budgets here do **not** force you to remove them: parsing once passes all three budgets. Remove them anyway, because the work has no reader; the budget is a floor, not the end of the review.

## Take-aways
1. **An interceptor is a loop body.** Anything in it that does not depend on the request belongs outside it.
2. **Count calls of the expensive helper.** The profile blames "Angular HTTP"; the counter blames line 1 of your interceptor.
3. **Measure each cost alone.** The biggest suspect is not always the one that was written to look suspicious.

## Go further
- Make the policy change at run time (a refresh every minute). How do you keep the cache correct without parsing per request again?
- The interceptor adds one more `tap` per request. What does an interceptor with 10 such steps cost, and how would you measure it?
- Is the audit trail array a leak? Check `openSubscriptions`-style, by looking at what stays reachable after a run.

## Further reading
- [[52]](../../../../docs/READING-LIST.md#ref52): interceptors.

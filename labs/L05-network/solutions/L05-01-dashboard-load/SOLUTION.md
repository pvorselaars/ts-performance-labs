# L05-01 - Solution

## What the profile shows
Measured with the harness, a raw `.cpuprofile` and by timing variants, on Node 24.22 (V8 13.6):

- **Harness output:** about 648 ms for four dashboards, against a budget of about 240 ms. Allocation is about 0.1 MB. Only time failed.
- **Sampling:** the profile is nearly all `(idle)`. There is no hot function to find.
- **The count explains the time:** one dashboard makes 1 (user) + 3 (permissions, unread, team) + 12 (widgets) = **16 requests, one after another**. 4 dashboards x 16 x 10 ms = 640 ms.

## Root cause
Every request is awaited before the next one is started, so the total is the *sum* of the round trips. But the requests form a **dependency graph**, and it is shallow: only the user lookup has to come first (everything else needs `user.id`, `user.teamId` or `user.widgetIds`). The permissions, unread count, team and widgets don't depend on each other at all. The code serialises them anyway.

The twelve widget requests are also an **N+1 pattern**: one request per item in a list, where the API offers a call (`getWidgets`) that returns all of them.

## Fix
Wait for the user, then send everything else at once, with the widgets as one batch request:

```ts
const user = await api.getUser(userId);
const [permissions, unread, team, widgets] = await Promise.all([
  api.getPermissions(user.id), api.getUnread(user.id), api.getTeam(user.teamId), api.getWidgets(user.widgetIds),
]);
```

Two round trips instead of sixteen: about 80 ms for all four dashboards, from about 648 ms. The checksum is identical.

Fixing only the waterfall (all 15 independent requests at once, widgets one by one) gets to about 162 ms: the 15 requests don't all fit through the 6 connections, so they go out in three waves. That version **also passes** this exercise's budget. Batching is the better fix because it removes requests instead of overlapping them, but the harness doesn't force it.

## Take-aways
1. **Draw the dependency graph before you write the awaits.** The depth of the graph is the minimum time, not the number of calls.
2. **Latency multiplies, bandwidth doesn't.** 16 small requests cost 16 round trips. On a slow mobile connection the round trip is the whole bill.
3. **N+1 is a network smell as well as a database one.** One request per list item is a batch endpoint waiting to be written.
4. **Concurrency has a ceiling** (6 connections per host in HTTP/1.1; far more but still finite with HTTP/2). Overlapping 15 requests isn't free, so removing requests beats overlapping them.

## Break your own fix
A batch endpoint couples the caller to a server that supports it, and one huge batch can be slower than a few parallel small ones if it holds a response back until the slowest item is done. Overlapping requests increases the peak load on the server: if one dashboard's requests used to arrive over 160 ms and now arrive together, a hundred users opening dashboards at once is a spike. Measure on the slow network your users actually have.

## Go further
- Change `MaxConnections` to 2 and then 20. How does each variant (waterfall, parallel, batched) respond, and why?
- Raise `RoundTripMs` to 100, the speed of a bad mobile connection. What are the three times now?
- The user lookup could be skipped for a returning user with a cached profile. What would that do to the critical path?

## Further reading
- [[31]](../../../../docs/READING-LIST.md#ref31): why latency, not bandwidth, is what you pay for with many small requests.
- [[32]](../../../../docs/READING-LIST.md#ref32): connection limits and head-of-line blocking in HTTP/1.x, and why they shape request patterns.
- [[27]](../../../../docs/READING-LIST.md#ref27): how the event loop schedules the callbacks behind each `await`.

# L05-02 - Solution

## What the profile shows
Measured with the harness, a raw `.cpuprofile` and the size of the responses, on Node 24.22 (V8 13.6):

- **Harness output:** about 1,507 ms for four pages against a budget of about 130 ms, and about 36 MB allocated against a budget of 5 MB. Both failed.
- **Sampling:** **94% of the samples are `(idle)`** (5,713 of 6,047). The little CPU time there is sits in `loadPage` (the `JSON.parse`) and `get` (the `JSON.stringify`).
- **Size:** `GET /orders` returns about **3.5 MB**. One page of 25 rows is about **4 KB**, nearly a thousand times less. At 10 MB per second, 3.5 MB costs about 350 ms on the wire per page, which is where the 1.5 seconds go.

## Root cause
`loadPage` downloads the entire order list, parses it into 20,000 objects, keeps 25 of them and discards the rest. This is **over-fetching**: the work (transfer time, parsing, allocation) grows with the size of the *dataset*, not with the size of the *page*, and it is repeated for every page. At 500 orders the same code is quick, which is why it ships.

The numbers behind it are bandwidth and size: time on the wire is the payload divided by the link speed (plus the round trip), and the parse and the allocation scale with the payload too. That is why *time* and *allocation* both failed.

## Fix
Ask the server for the page you need:

```ts
return JSON.parse(await get(`/orders?limit=${PageSize}&offset=${page * PageSize}`)) as Order[];
```

Each page is now one round trip of about 4 KB: about 10 ms on the link plus almost no parsing. Median time drops from about 1,507 ms to about 41 ms for four pages, and allocation from about 36 MB to about 0.1 MB. The checksum is identical.

## Take-aways
1. **Cost should follow what the user sees, not what the database holds.** Paginate on the server, not in the client.
2. **Idle CPU plus a slow request means bytes.** Look at the payload size first.
3. **Parsing is part of the price of a large response**: it allocates every object in it, even those you drop.
4. **Over-fetching hides at small sizes.** Ask what the size of the collection will be in a year.

## Break your own fix
Offset pagination has its own costs: the server still has to skip `offset` rows, and if rows are inserted while the user pages, a row can be shown twice or missed (cursor, or "keyset", pagination avoids both). And if the user will page through everything anyway, 4 requests of 25 rows cost more round trips than one bigger request would. Pick the page size from the round trip and the bandwidth, not from the screen.

## Go further
- Raise `PageSize` to 100, then 1,000. Where is the total time lowest for four pages' worth of rows, and why does it stop improving?
- Rewrite the endpoint to stream one JSON object per line (NDJSON) so the client can show the first rows before the last arrive. What does the client need to do differently, and what does `time to first row` become?
- Reduce each order to the five fields the list shows. By how much does the payload shrink?

## Further reading
- [[31]](../../../../docs/READING-LIST.md#ref31): latency and bandwidth: what each costs and which one you are paying.
- [[33]](../../../../docs/READING-LIST.md#ref33): newline-delimited JSON, the simplest format for streaming records.
- [[28]](../../../../docs/READING-LIST.md#ref28): why a large `JSON.parse` also blocks the event loop (see Lab 4).

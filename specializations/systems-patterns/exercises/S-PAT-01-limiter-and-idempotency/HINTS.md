# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the two counters: `scans` is how many stored timestamps the limiter examined, `peakKeys` is the most answers the store held at once. An allocation profile (`--heap-prof`) shows what the 127 MB are made of.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what the limiter does for a client that is over its limit and at what it builds on every call. Then look at when an entry leaves the idempotency store.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Both fixes must keep every decision: the checksum is made of the limiter's verdicts and the answers returned. Timestamps arrive in order, which is something a fix can use.
</details>

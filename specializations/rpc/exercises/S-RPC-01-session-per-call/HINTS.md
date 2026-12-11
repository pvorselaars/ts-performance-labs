# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the counters: `sessions` is how many connections the server accepted. The time is mostly the cost of setting them up, so a CPU profile will be dominated by `connect` and `close`.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what `fetchPrice` does before it sends its request and after it has the answer, and at how many requests HTTP/2 can have in flight on one connection.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Keeping a connection means somebody has to close it. The checksum covers every body, in order, so the answers must still be matched to their items.
</details>

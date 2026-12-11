# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

The time is almost all waiting, so a CPU profile is nearly empty. Read the counters: `dbWrites` is the number of round trips, `failedWrites` the number the database refused.
</details>

<details><summary>Hint 2: where to look</summary>

Look at how many messages go into one call, and at what the consumer does with a message that the database refuses. Ask whether trying it again can ever give a different answer.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Once several messages share a call, a refusal affects all of them. The checksum covers which messages were stored and which were set aside, so a fix must not lose a good message because it travelled with a bad one.
</details>

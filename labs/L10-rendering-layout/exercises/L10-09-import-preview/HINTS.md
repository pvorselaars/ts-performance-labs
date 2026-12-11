# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

The time barely matters here. Read the `loop stall` row of the harness: it is the longest time the event loop was blocked, and it is about as long as the whole read.
</details>

<details><summary>Hint 2: where to look</summary>

`load` is `async`, but nothing in it ever waits, so it runs to the end in one go. Where could it pause so that other work gets a turn?
</details>

<details><summary>Hint 3: what to watch out for</summary>

A pause after every line would make the read slow; a pause after all lines is no pause. The budget leaves room for a middle way. Make sure the status and total still cover everything.
</details>

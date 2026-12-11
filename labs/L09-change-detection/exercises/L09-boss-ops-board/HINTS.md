# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Three counters are over budget, so there are three different sources. Take one counter at a time and ask which part of the template feeds it and how often that part runs per tick.
</details>

<details><summary>Hint 2: where to look</summary>

One section calls functions from its template for every row. One section has child components that are checked on every tick. One section throws away and rebuilds its children when only one item was added. They need three different fixes.
</details>

<details><summary>Hint 3: which direction</summary>

Any single fix helps and none of them is enough alone. If a fix makes the checksum go wrong, the page is showing a stale value: check what the feeds do to the objects the children receive.
</details>

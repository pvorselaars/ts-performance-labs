# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Both the time and allocation budgets failed, and a CPU profile is almost entirely `(idle)`: the time is spent *waiting for bytes*, not computing. The tool for this is the **network panel**; here, measure it yourself: print `body.length` of what `get` returns.
</details>

<details><summary>Hint 2: where?</summary>

Compare two numbers: the size of one response, and the size of the 25 rows the page actually uses. Then compare the link's speed (in the comment above `get`) with the time per page. Is the time what you would expect for that many bytes? How many pages does the workload load, and how often does it download the same rows?
</details>

<details><summary>Hint 3: why?</summary>

Every page asks for *everything* and then throws almost all of it away (and parses it first, which also allocates). The server can do the slicing: read the comment above `get` again for what it accepts. What would you ask for to get exactly the rows page 2 needs, and nothing else?
</details>

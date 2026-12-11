# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Look at **which budgets fail** before you open a profiler. Time, allocation and loop stall each have their own kind of cause, and a CPU profile may be mostly idle. Part of this run is waiting; part of it is working. Separate the two: where does the process *wait*, and where does it *hold the thread*?
</details>

<details><summary>Hint 2: how to proceed</summary>

The biggest number is not necessarily the one that fails the budget you care about most. Fixing the thing that takes the most **time** will not move the **stall** row, and one of the changes you make may help two rows at once. After each change, re-run and read *every* row.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Compare the fixed version's allocation with what is actually *different* between two messages. Then think about the stall: after your changes, what is the longest stretch of synchronous work the process does without letting anything else run, and could you cut it up?
</details>

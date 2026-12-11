# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Look at **which budgets fail** before you open a profiler. Each one points at a different kind of tool: a time budget at a CPU profile, an allocation budget at an allocation profile, and "still reachable" at a heap snapshot. Write down the three symptoms and which tool each one needs.
</details>

<details><summary>Hint 2: how to proceed</summary>

Defects hide each other. The biggest one in a CPU profile may be the one that is *drowning out* a smaller one, and one that costs nothing in time (a leak) is invisible to a CPU profile altogether. Fix the biggest thing, then **measure and profile again**: what you see next is a different profile. Change one thing at a time.
</details>

<details><summary>Hint 3: how to know you are done</summary>

You are not done when the time budget passes. Run the whole thing and read all three rows. Then compare the fixed version's allocation with the amount of data that actually has to exist (the input, plus the result). If the gap is still large, something is still making garbage.
</details>

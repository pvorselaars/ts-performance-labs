# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Only the **retained** budget failed. That is a question about what is still *alive*, so use a **heap snapshot**: write one with `v8.writeHeapSnapshot()` from a scratch script after a couple of `workload()` calls, and open it in Chrome DevTools > Memory. A CPU profile has nothing to say about this.
</details>

<details><summary>Hint 2: where?</summary>

In the snapshot, sort by **Retained Size** and look at the biggest objects: they are large `Array`s with 50,000 elements, one for every entry the registry holds, although an entry only prints a label. Open **Retainers** on one. The path ends at something that isn't a property of any object you wrote: its name starts with `system /`. What kind of thing is it, and which variable does the edge say it holds?
</details>

<details><summary>Hint 3: why?</summary>

Variables that a nested function uses are not kept on the stack; they live in a heap-allocated scope shared by *every* function created in the same call. Which functions are created inside `register`, and which variables does each one use? The registry keeps only one of them. Is the one it keeps the one that needs the big array? Then consider: does anything have to be a function at all for the work that needs the rows?
</details>

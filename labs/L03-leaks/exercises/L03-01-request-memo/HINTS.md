# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Only the **retained** budget failed. Time and allocation are fine, so a CPU profile won't help and an allocation profile only shows how much was made, not what was kept. You need a **heap snapshot**: a picture of everything still alive. Take one after a couple of `workload()` calls (in a scratch script that imports the workload and calls `v8.writeHeapSnapshot()`), then open it in Chrome DevTools > Memory.
</details>

<details><summary>Hint 2: where?</summary>

In the snapshot, sort the **Summary** view by *Retained Size* and look for `Object` and `Array` with tens of thousands of instances (TypeScript interfaces are erased, so your types show up as plain `Object`). Do the counts match the number of requests you handled? Then pick one instance and open **Retainers**: it shows the chain of references from a GC root down to that object. What is at the top of the chain, and who in your code put it there?
</details>

<details><summary>Hint 3: why?</summary>

The batch is over, and so are its requests. Is anything still *pointing* at them? The garbage collector only frees what nothing can reach, and a module-level variable is reachable for the life of the process. Who is allowed to reach the summaries after the request is gone? Is there a kind of map whose keys don't count as references?
</details>

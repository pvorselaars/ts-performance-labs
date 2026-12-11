# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Look at which budgets fail and what each *kind* of failure is: **time** is how long the run lasts, **stall** is the longest stretch during which nothing else could run. A run can be long because it *waits* and have a stall because it *works*, in different places. Separate the two: where is the process idle, and where is it busy without ever letting go of the thread?
</details>

<details><summary>Hint 2: how to proceed</summary>

Fixing the thing that makes the run long will not touch the stall, and the stall has more than one source. After each change, read **both rows**. To tell the sources apart, measure the stall with only one part of the pipeline running (in a scratch copy), or take a CPU profile and look for the two busiest functions that are *not* waiting.
</details>

<details><summary>Hint 3: how to know you are done</summary>

A passing stall is about a few milliseconds: no single stretch of synchronous work, anywhere in the pipeline, can be longer than that. Remember what `await` on an already-resolved promise does and does not allow to run in between.
</details>

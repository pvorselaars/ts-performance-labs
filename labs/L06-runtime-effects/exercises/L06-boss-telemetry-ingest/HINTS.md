# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

The CPU profile puts most of the time in one function that has no obvious heavy call: the cost is hidden *inside* a built-in operation. Take the profile's word for *where*, then ask which built-ins that function calls, and how their cost depends on **how big** the thing they work on is.
</details>

<details><summary>Hint 2: how to proceed</summary>

Fix the biggest one and measure the other two again: their cost will have changed. Use the allocation profile as a second opinion, because one of the three defects is invisible in the time row but obvious in the allocation row. For the third, V8 has natives you can call from a scratch script (`node --allow-natives-syntax`) to ask about an object's internal state.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Both budgets pass, and the remaining profile is dominated by `createEvents`, which is the benchmark's own setup. No event should be created, scrubbed or formatted by anything more expensive than a literal, and no step should cost more per event as the batch grows.
</details>

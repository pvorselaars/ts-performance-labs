# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Look at the **allocation** number against the amount of data first: the run makes far more garbage than the input is big. That points at "what is created per iteration", and a *sampling heap profile* or a look at the code with that question in mind will show where. Time and allocation are two views of the same run, but not always of the same defect.
</details>

<details><summary>Hint 2: how to proceed</summary>

The first defect you fix will probably cut the time and the allocation dramatically and still leave you above budget. That is the point of this fight: after each fix, **profile again** and read the new top of the list. Allocation can be fixed while time is not, and the reverse. Remember to check the property that two objects *with the same fields* can still be different to the engine.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Both budgets pass, and the remaining profile is dominated by the pricing arithmetic itself rather than by anything that builds objects, functions or copies. If the time is still far above what 100,000 lines priced five times should take, ask what the engine knows about these objects, and whether a reader of a property can rely on it.
</details>

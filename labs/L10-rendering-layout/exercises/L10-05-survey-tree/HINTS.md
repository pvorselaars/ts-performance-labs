# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Count the validator calls and summary updates *before* the respondent answers anything. What would you expect them to be?
</details>

<details><summary>Hint 2: where to look</summary>

Adding a control to a form that is already part of a tree revalidates it and its ancestors, and announces the change. Look at the order in which the tree is put together.
</details>

<details><summary>Hint 3: which direction</summary>

Two separate things are wasted while building: validations of ancestors, and announcements to subscribers. Each has its own remedy; check your counters after each.
</details>

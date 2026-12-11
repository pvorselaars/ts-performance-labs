# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Both budgets fail. Take a **sampling** profile and look at the top *three or four* lines, not just the first. Write down, for each, what it does **per invoice** and how many invoices there are. The profile is flatter than in the single-defect exercises, which means there is more than one cause.
</details>

<details><summary>Hint 2: how to proceed</summary>

Fix the biggest line, then measure and profile again: the list reorders. Change one thing at a time and keep the checksum green after each change. If a change doesn't move the number you expected, your hypothesis was wrong; write that down.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Compare the fixed run with the work that *has* to happen: building the data, computing each invoice's value once, one sort, one pass to build the bills. If your profile still shows a function being called far more often than there are invoices, or a single operation whose cost grows with the number of customers, you are not done.
</details>

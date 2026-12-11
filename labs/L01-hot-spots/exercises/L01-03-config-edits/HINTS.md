# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Both budgets failed, time and allocation. They are two views of the same work, so a **sampling** CPU profile (`npm run lab -- profile L01-03 --cpu-prof`, sorted by **self time**) is the cheapest place to start.
</details>

<details><summary>Hint 2: where?</summary>

Almost all self time is in one function of yours. `npm run lab -- lines` shows two lines sharing nearly all the samples. What does each one do, and how big is the thing it does it to? Compare that to the size of the change you were asked to make.
</details>

<details><summary>Hint 3: why?</summary>

An edit changes one number. How many values does the code read, write and rebuild to apply it, and how many does it read *again* just to find out whether anything changed? Now think about the question "did this edit change anything?": do you need to look at two whole documents to answer it, or only at the one value that was edited? And what would a new configuration need to contain if all the untouched sections could be shared with the old one rather than copied?
</details>

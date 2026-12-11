# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

13,503 for 1,500 quotes and 3 places is about 9 per quote. Factor it: how many times does the panel stream emit per quote, and how many subscribers does it have?
</details>

<details><summary>Hint 2: where to look</summary>

The three selectors all come from the same quote. When the quote changes, what does each of the three selectors emit, in what order, and what does `combineLatest` do each time?
</details>

<details><summary>Hint 3: which direction</summary>

There are two multipliers, so there are two changes. One removes the extra emissions per quote (and the mixed screens with them); the other makes three subscribers share one computation. Check each alone first: neither reaches the budget.
</details>

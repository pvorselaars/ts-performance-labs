# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Run it with `--page`, open the page in Chrome and run Lighthouse from DevTools: its "Insights" list is a to-do list. The budgets name the four numbers that matter.
</details>

<details><summary>Hint 2: in what order</summary>

Bytes first (they are the biggest and the cheapest to fix), then the blocking resources, then the shift. A fix to one often changes how the next one looks.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Each of the four budgets needs its own change; none of them is met as a side effect of another. And the page has to keep saying the same thing.
</details>

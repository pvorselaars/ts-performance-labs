# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

You have three exact counters, and each one points at a different part of the page. Look at which budgets fail by how much, and take the biggest ratio first.
</details>

<details><summary>Hint 2: where to look</summary>

Count the times `async` appears in the template. Then look at how the list is tracked in the `@for` and at when the row's text is built. Which of the three counters does each of those lines move?
</details>

<details><summary>Hint 3: which direction</summary>

One subscription, one request. Rows should keep their identity from one poll to the next. A row's text depends on its ticket, so it needs to be built when the ticket changes, not on every pass of change detection. The fixes do not depend on each other: measure after each one.
</details>

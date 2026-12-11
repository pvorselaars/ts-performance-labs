# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Four counters, four different parts of the page. Which of them is still above zero after the manager has left? That one is about a lifetime, not about speed.
</details>

<details><summary>Hint 2: where to look</summary>

Follow what happens when the wall is created and when it is destroyed. Who is listening to the feed in between, and who stops them? Then look at what a row does when it is created, and ask how many times the same product is really needed.
</details>

<details><summary>Hint 3: which direction</summary>

A subscription made by a component belongs to that component's lifetime. A list that depends on data that changes ten times should be computed ten times, not once per pass of change detection. An answer that does not change between visits can be asked for once. The three fixes are independent: measure after each.
</details>

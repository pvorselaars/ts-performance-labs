# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

`renders` is the number of times a message's time was formatted. 200 + 60 = 260 would be the minimum. Which component's template runs it, and what makes Angular decide to run that template for a message that did not change?
</details>

<details><summary>Hint 2: where to look</summary>

A message component is only re-checked when its input changes. Which input does the list give the component at position 5 *before* and *after* a new message arrives at the top?
</details>

<details><summary>Hint 3: which direction</summary>

Angular has to decide, for each row, "is this the same row as before?". Look at what the `@for` is told to use for that, and at the control-flow page in the reading list.
</details>

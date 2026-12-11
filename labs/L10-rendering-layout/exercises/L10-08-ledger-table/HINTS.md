# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Open the page with `--page` and record a profile in Chrome's Performance panel. Look at where the main thread time goes and what it is called. Then read the `listeners` counter.
</details>

<details><summary>Hint 2: where to look</summary>

Look at the line that adds a row. What does the browser have to do with the text that is already in the table body each time one more row is added? For the counter, ask how many elements need to hear about a click, and how many can hear about it.
</details>

<details><summary>Hint 3: what to watch out for</summary>

The time and the counter are two different fixes. A click on a cell reaches its table body too, and the event says which element it started from. Check that the picked entries in the checksum are still the same.
</details>

# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Two exact counters fail. Compare them with what is visible: `domNodes` against 20 rows x 5 elements, `rowsRendered` against the rows on screen after 8 scrolls.
</details>

<details><summary>Hint 2: where to look</summary>

Nothing on screen except twenty rows can be read by the user. What does the component do with the other 9,980? And what happens to the scrollbar if they simply aren't there?
</details>

<details><summary>Hint 3: which direction</summary>

Render a window of rows around the scroll position, plus a little buffer, and keep the scroll height right with an element that has the height of the whole list. Check the checksum after each change: a window that is off by one row changes what the user reads.
</details>

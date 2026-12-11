# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Open the page with `--page` in Chrome and record in the Performance panel. Look for the purple Layout blocks and for the "Forced reflow" warning on the script. How many layouts do you see, and what is the code between them doing?
</details>

<details><summary>Hint 2: where to look</summary>

Some properties (`offsetHeight` is one) make the browser bring the layout up to date before it can answer. Which statements in `equaliseHeights` read such a property, and which change the page's styles? What order are they in, and what does that do to the browser's layout work?
</details>

<details><summary>Hint 3: which direction</summary>

If a read follows a write, the browser must lay out again to answer it. Reorder the work so that all the reads happen together before any write. Check the checksum: the result has to be the same.
</details>

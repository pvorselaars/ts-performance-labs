# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Open the page with `--page` and record a profile in Chrome's Performance panel. Rank what the main thread does by time, and read the two counters.
</details>

<details><summary>Hint 2: where to look</summary>

One cost grows with the number of cards already on the page each time a card is added. A second one shows up as many small purple bars (layout) interleaved with other work. The counters belong to a third and a fourth place.
</details>

<details><summary>Hint 3: which direction</summary>

Any single fix helps and none of them is enough alone: after the largest one the page is still over the time budget. Check the checksum after each change: the wish list, the summary text and the card heights are all in it.
</details>

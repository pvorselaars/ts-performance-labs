# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Run it with `--page`, open the page in Chrome with the DevTools Performance panel recording, and look at the "Layout shifts" track, or run Lighthouse and open the "Avoid large layout shifts" insight. Both name the elements that moved.
</details>

<details><summary>Hint 2: where to look</summary>

There are two sources, of different sizes. One is about boxes that have no size until their content has arrived. The other is about something being added to the page above content that is already on screen.
</details>

<details><summary>Hint 3: what to watch out for</summary>

The checksum includes the notice text, so it has to stay on the page. Think about where it can appear without moving anything that is already there.
</details>

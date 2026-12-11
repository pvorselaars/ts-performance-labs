# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

`backendRequests` is the number that matters. Count what one page does: how many requests are for the *same URL*, and how many are different from every other?
</details>

<details><summary>Hint 2: where to look</summary>

If the widgets cannot change, something between them and the network has to. Which part of the app sees every request before it leaves?
</details>

<details><summary>Hint 3: which direction</summary>

Two requests for the same URL that are in flight together can share one answer. But be careful about which *methods* that is true for: a mistake here does not make the page slower, it makes the checksum wrong.
</details>

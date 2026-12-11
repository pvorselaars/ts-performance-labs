# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Five counters, three sections of the page. Which section feeds which counter? The two request counters and the open streams belong to different sections.
</details>

<details><summary>Hint 2: where to look</summary>

Count the `async` pipes on one source in the template, and the subscriptions a keystroke creates, and how many ways the price stream is derived and joined. Each is a place where one source is subscribed several times.
</details>

<details><summary>Hint 3: which direction</summary>

Any single fix helps and none of them is enough alone. A stream you subscribe to by hand needs a rule for when it ends, and a stream that several places read needs to be shared: check what the page shows after each change.
</details>

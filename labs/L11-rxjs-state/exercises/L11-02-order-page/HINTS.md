# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

`requests` is 50 for 10 loads. Divide: how many subscriptions to the order stream does one render of the template make? Count the places that read it.
</details>

<details><summary>Hint 2: where to look</summary>

Look at the template for the same stream used more than once. A stream does its work *per subscriber*, and each use of the `async` pipe is a subscriber of its own.
</details>

<details><summary>Hint 3: which direction</summary>

There are two ways to turn five readers into one subscription: read the stream once and share the value inside the template, or share the stream itself. One of the two can leave something running after the page is gone; check both counters.
</details>

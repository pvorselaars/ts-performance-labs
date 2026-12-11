# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the two counters. `debugBuilds` is how many debug messages were *built*, and `seriesExported` is how many lines the scraper was given in total. A heap profile (`--heap-prof`) or an allocation profile shows what the 134 MB are made of.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what makes up the name of a counter in the registry, and at how many different values each part can have. For the log, look at *when* the message text is built compared with *when* the logger decides to drop it.
</details>

<details><summary>Hint 3: what to watch out for</summary>

The dashboard only needs the totals per route, so the checksum still passes when a label that nobody queries is gone. Check that you did not drop `route` or `status`, and that a debug line is still produced when the level is `debug`.
</details>

# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read `describeCalls`. 150 gauges and 8 real updates should not need 6,300 calls. Whose template is calling it, and how often does that component run?
</details>

<details><summary>Hint 2: where to look</summary>

Look at the `changeDetection` line of each component and at the Angular reading list entry on skipping subtrees. Which component has to be checked every second, and which ones only when something *they* received has changed?
</details>

<details><summary>Hint 3: what to watch out for</summary>

If you make a component skip checks and the checksum goes wrong, the page is showing a stale value. Ask what Angular compares to decide a skipped component must run again, and how the feed's update looks to that comparison.
</details>

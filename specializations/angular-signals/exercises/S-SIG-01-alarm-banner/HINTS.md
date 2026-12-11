# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the counters: `bannerFormats` is how often the banner built its text, `notifications` how often the effect ran with an alarm active. Both should follow the number of *changes* to the alarms, not the number of reports.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what the `alarms` computed returns on a second when nothing changed, and how a signal decides that its value changed. A new array with the same content is a different array.
</details>

<details><summary>Hint 3: what to watch out for</summary>

The banner must still be correct on every second: the checksum is the text on screen after each tick. Whatever decides "nothing changed" has to compare the content.
</details>

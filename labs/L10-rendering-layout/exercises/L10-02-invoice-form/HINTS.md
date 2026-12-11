# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Three counters: `validatorRuns` (how often the whole-form rule ran), `summedValues` (how many field values were added up, in total) and `formatCalls`. Divide each by the 60 edits and compare with how many fields actually changed per edit: one.
</details>

<details><summary>Hint 2: where to look</summary>

There are three places where "the whole form" is walked: the rule attached to the group, the total in the template, and the per-line amounts in the template. Which of them need to look at all 150 fields to answer, and which can be told what changed?
</details>

<details><summary>Hint 3: which direction</summary>

A total can be kept up to date from the *difference* a change makes. Something has to tell the page that one control changed; look at what each control offers for that. And notice how many times the group's rule ran before the first edit even happened.
</details>

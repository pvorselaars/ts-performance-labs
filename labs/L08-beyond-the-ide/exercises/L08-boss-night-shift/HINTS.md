# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

The three symptoms need two different tools. Start with `npm run lab -- profile L08-boss --seconds 5 --cpu-prof` and `lines`, and look at the harness's loop-stall and retained rows after each change. The `HINTS.md` of L08-01 has a table of tools by symptom.
</details>

<details><summary>Hint 2: where to look</summary>

The CPU profile has one line that stands out and one built-in that takes real time. Neither explains the memory. For the memory, the retained row and two heap snapshots a few seconds apart show what grows.
</details>

<details><summary>Hint 3: which direction</summary>

One of the three costs a different amount depending on *what is sent*, not on how often. Another does a copy that is bigger than it needs to be. The last one keeps something it was only supposed to look at while a request is open. Passing the budgets takes all three.
</details>

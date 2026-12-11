# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Read the two counters first: `compilations` is how many checking functions were built, and `throws` how many times validation ended with an exception. A CPU profile (`--cpu-prof`, then `lines`) ranks where the time goes.
</details>

<details><summary>Hint 2: where to look</summary>

Look at what runs inside the loop over records and ask which of it depends on the record and which only on the schema. Then look at how the loop learns that a record is bad.
</details>

<details><summary>Hint 3: what to watch out for</summary>

The two costs are independent and the budget needs both fixed. The counts of rejected fields in the checksum have to stay exactly the same, including the order in which fields are checked.
</details>

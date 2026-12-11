# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Only the time budget failed; allocation is within budget. That is CPU, so take a **sampling** profile (`npm run lab -- profile L02-02 --cpu-prof`) and sort by **self time**.
</details>

<details><summary>Hint 2: where?</summary>

Nearly all self time is in the averaging loop, which is a handful of property reads. `npm run lab -- lines` shows the lines. A loop like this should be fast, so the question is not *what* it does but *how fast each property read can be*. What does V8 need to know about an object to read `.value` from it quickly?
</details>

<details><summary>Hint 3: why?</summary>

V8 gives objects a hidden class based on which properties were added, **and in what order**. Run Node with `--allow-natives-syntax` and use `%HaveSameMap(a, b)` on a few readings (in a scratch file): how many distinct hidden classes does the array hold? Where in the code are the objects created, and what makes two readings that "have the same fields" end up with different ones? Then ask how you would build every reading so that it can't.
</details>

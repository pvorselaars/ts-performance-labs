# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Both budgets failed, so time and memory are two views of one problem. Start with a **sampling** CPU profile (`npm run lab -- profile L02-04 --cpu-prof`), sorted by **self time**.
</details>

<details><summary>Hint 2: where?</summary>

Most of the samples are on one line, the write into the counts array (`npm run lab -- lines`). It is a single array store, so ask what the array *is* while the line runs, not what the line says. Does it start out with room for 50,000 elements? What is the first index written to, and what is the array's length at that moment?
</details>

<details><summary>Hint 3: why?</summary>

Run Node with `--allow-natives-syntax` and call `%HasDictionaryElements(counts)` and `%HasHoleyElements(counts)` after 1, 100, 5,000 and 100,000 writes (in a scratch file). What do they report at each point? V8 stores arrays as a flat block of memory only if they are reasonably dense; writing far beyond the end makes it fall back to something else. What do you know up front that would let you create the array the right size, filled, before the first write?
</details>

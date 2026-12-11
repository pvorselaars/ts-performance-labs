# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

The allocation budget failed; time is within budget. So the question is *what is being allocated*, not what is slow. Compare the harness's allocation number with how much data the run really needs. `node --trace-gc` shows how often the garbage collector runs. A sampling CPU profile (`npm run lab -- profile L02-03 --cpu-prof`) is still a good first look: it is flat, but the garbage collector is visible in it.
</details>

<details><summary>Hint 2: where?</summary>

Records are created once and read three times, so the *input* can't explain the allocation. Look at the code that runs once per record per round. Does it create anything? Make a list of every `[`, `{`, `=>` and `function` inside `failures`.
</details>

<details><summary>Hint 3: why?</summary>

Every arrow function expression creates a new function object each time it is evaluated, and one that uses `rec` must also keep `rec` alive in a captured scope. How many function objects does one call to `failures` create? How many calls are there? Does any of the five functions actually depend on anything other than the record? Where else could the record come from at the moment the rule runs?
</details>

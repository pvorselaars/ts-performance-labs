# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

The time budget failed by a wide margin and allocation is within budget, so this is CPU. Use a **sampling** profile (`npm run lab -- profile L01-04 --cpu-prof`) and sort by **self time**.
</details>

<details><summary>Hint 2: where?</summary>

The top frame is an anonymous function: the callback you give to `sort`. `npm run lab -- lines` puts most of the samples on a line *inside the function that callback calls*. That function is cheap to read but not cheap to run. How often does the sort call the callback, and how often does the callback call it?
</details>

<details><summary>Hint 3: why?</summary>

Count it. Put a counter in the comparator (in a scratch copy) and sort 20,000 items: roughly how many times is it called? Each call works out two costs from scratch. Now count the distinct products. Does any product's cost change between comparisons? What would you need to hold on to so that each product's cost is worked out once?
</details>

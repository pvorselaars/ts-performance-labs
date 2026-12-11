# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Look at the `First run` line the harness prints, not at the median. A CPU profile (`npm run lab -- profile S-BOOT-01 --cpu-prof`) includes the cold run, and the function that built the tables shows up in it.
</details>

<details><summary>Hint 2: where to look</summary>

Compare what the first request builds with what the request reads. Ask when each table is needed.
</details>

<details><summary>Hint 3: what to watch out for</summary>

Work moved from start-up to the first use of something is only a win if that something is not used by every request. Keep every answer the same.
</details>

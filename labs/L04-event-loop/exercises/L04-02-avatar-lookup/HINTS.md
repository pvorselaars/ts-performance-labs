# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Only the time budget failed, but a **sampling CPU profile** (`npm run lab -- profile L04-02 --cpu-prof`) is a surprise: almost every sample is `(idle)`. A process that is slow *and* idle is waiting, not computing. Add up the waiting: how long is one lookup, how many are there, and how does the total compare with the measured time?
</details>

<details><summary>Hint 2: where?</summary>

There is no hot line to find, so find the **shape** instead. Look at where `await` sits in `loadAvatars`: when the second lookup starts, is the first one finished? Do any two lookups ever overlap? Draw the timeline of the first four lookups.
</details>

<details><summary>Hint 3: why?</summary>

The lookups don't depend on each other, so nothing forces them to run one after another. But starting all 120 at once trips the service's limit (try it in a scratch file and read the error). The right amount of overlap is *some*: not one, not all. How would you keep a fixed number of lookups running at all times, starting the next as soon as one finishes, and still return the results in input order?
</details>

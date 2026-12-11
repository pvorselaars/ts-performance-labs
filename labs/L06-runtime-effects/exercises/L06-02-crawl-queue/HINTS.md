# Hints (open one at a time)

<details><summary>Hint 1: which tool?</summary>

Only the time budget failed. That is CPU, so take a **sampling** profile (`npm run lab -- profile L06-02 --cpu-prof`) and then `npm run lab -- lines`. Separately, try the crawl at different site sizes in a scratch copy and plot time against size: what shape is the curve?
</details>

<details><summary>Hint 2: where?</summary>

Nearly all samples are on the single line that takes the oldest page off the queue. It is one method call on an array. The curve from hint 1 is not a straight line and not a smooth curve either: there is a **sharp bend**. What changes about the array as it passes the bend? What does it cost to remove the first element, as opposed to the last?
</details>

<details><summary>Hint 3: why?</summary>

Removing from the front of an array means every later element has to move down one place, unless the engine has a trick to avoid that. For small arrays V8 has such a trick; for large ones it cannot use it, and each removal moves the whole remaining array. How long is the queue at its longest here? And what does the crawler actually need from the queue: the ability to *remove* the front element, or only to *know where the front is*?
</details>

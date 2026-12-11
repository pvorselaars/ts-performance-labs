# L10-03: Card heights - Solution

## What the measurements show
Measured in headless Google Chrome 158 under the harness (median of 5 runs after warm-up; times are measured inside the page and include building the 1,200 cards):

| Version | Median time |
|---|---|
| Exercise | about 167 ms |
| Solution | about 26 ms |

I did not count the number of layouts the browser performed, so the explanation below is the mechanism, not a measured count.

## Root cause
`equaliseHeights` goes through the cards a row at a time. For each row it **reads** `offsetHeight` of four cards, then **writes** `style.minHeight` on four cards. The write marks the layout as out of date. The next read, on the next row, must therefore bring the layout up to date before it can answer: a *forced synchronous layout*. 1,200 cards in rows of four is 300 rows, so about 300 times the browser does layout work in the middle of the script instead of once at the end. This pattern is called **layout thrashing**.

## The fix
Do all the reads first (`cards.map(c => c.offsetHeight)`), then all the writes. The first read lays the page out once; the writes then only mark it out of date, and the browser does one more layout at the end, when the script reads the final heights for the checksum. The output is the same, and the layout work is done a handful of times rather than hundreds.

## Take-aways
1. **Reads and writes of layout must not alternate.** Batch the reads, then batch the writes.
2. **The script looked cheap because it was.** The cost is in the browser's layout, which the Performance panel shows and a CPU profile of your own code does not.
3. **The checksum protects the behaviour**: the heights have to come out the same.

## Go further
- What other properties and methods force layout (see the reading list)? Which of them would you expect in real code?
- Make the cards' height depend on their width, and read `getBoundingClientRect()` instead. Does batching still help?
- Use `requestAnimationFrame` to do the writes. What does that change, and what does it not change?
- Could CSS do this job without any script at all?

## Further reading
- [[61]](../../../../docs/READING-LIST.md#ref61): avoiding layout thrashing.
- [[62]](../../../../docs/READING-LIST.md#ref62): what forces layout.
- [[63]](../../../../docs/READING-LIST.md#ref63): the Performance panel.

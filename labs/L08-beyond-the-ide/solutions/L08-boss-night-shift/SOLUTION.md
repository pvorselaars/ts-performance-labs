# L08 Boss: Night shift - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6). Median of the warmed runs; the time is raw, not scaled.

| Version | Median time | Loop stall | Kept after GC |
|---|---|---|---|
| Exercise | about 498 ms | about 60 ms | about 21 MB |
| Solution | about 81 ms | about 3 ms | about 0.1 MB |

Applying subsets of the fixes:

| Fixes | Time | Loop stall | Kept after GC |
|---|---|---|---|
| regex only | 150 ms | 5.5 ms | 27.0 MB |
| export only | 443 ms | 60.6 ms | 26.9 MB |
| sessions only | 497 ms | 61.4 ms | 0.03 MB |
| regex + export | 104 ms | 7.9 ms | 27.0 MB |
| regex + sessions | 138 ms | 3.1 ms | 0.03 MB |
| export + sessions | 453 ms | 63.1 ms | 0.04 MB |

The three budgets together need all three fixes: the retained row needs the sessions fix, the loop stall needs the regex fix, and the time needs the export fix on top of the other two (138 ms against a budget of about 125 ms after scaling on the measuring machine).

## Root causes and fixes
1. **`/search`: a pattern with nested optional repetition.** `^(\w+\s?)*$` can split a run of word characters in many ways, and on an input that fails at the very end (a typo such as a trailing `!`) the engine tries them all, so the cost doubles with every character. The process is busy for the whole time and answers nobody else, which is the "stops answering for a moment". The CPU profile shows the time inside the regular expression `test`. **Fix:** a pattern with only one way to match, `^(?:\w+\s)*\w*$`, which accepts exactly the same strings.
2. **`/export`: `JSON.parse(JSON.stringify(CONFIG))`.** It copies the whole settings tree (600 sections) in order to change one field at the top. **Fix:** a shallow copy, `{ ...CONFIG, requested }`. The response only reads the key count and the stamp, so it is byte for byte the same.
3. **`/session`: entries that are never removed.** Every request adds an entry with a 2,000-element trail to a module-level `Map`, and nothing deletes it, so memory grows by every request for ever. The CPU profile cannot show this. **Fix:** remove the entry when the response is closed (`res.on('close', ...)`).

## Take-aways
1. **Choose the tool from the symptom**: the profile for time and stalls, the retained row and snapshots for memory.
2. **The cost of a regular expression depends on the input**, not on how often it runs. A test with only friendly input will not find a bad one.
3. **Copy only what you will change.**
4. **A map without eviction is a leak.** Decide when an entry may go before you add it.

## Go further
- Run the original with 40 character queries and read the diagnostic report while it is stuck (`--report-on-signal`). What does `javascriptStack` show?
- Is a shallow copy safe if the caller later changes a nested section of the copy?
- What would you use instead of the `Map` if the audit really had to keep the last 1,000 sessions?

## Further reading
- [[38]](../../../../docs/READING-LIST.md#ref38): Node's profiling flags.
- [[39]](../../../../docs/READING-LIST.md#ref39): the diagnostic report.
- [[26]](../../../../docs/READING-LIST.md#ref26): taking and reading heap snapshots.

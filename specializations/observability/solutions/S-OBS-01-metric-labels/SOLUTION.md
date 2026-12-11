# S-OBS-01: Metric labels - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6):

| Version | Median time | Allocated | `debugBuilds` | `seriesExported` |
|---|---|---|---|---|
| Exercise | about 106 ms | about 134 MB | 30,000 | 155,226 |
| Solution | about 27 ms | about 33 MB | 0 | 120 |

With only one of the two fixes:

| Left unfixed | Median time | Allocated | `debugBuilds` | `seriesExported` |
|---|---|---|---|---|
| The `user` label | about 97 ms | about 132 MB | 0 | 155,226 |
| The eager debug message | about 35 ms | about 36 MB | 30,000 | 120 |

## Root causes
1. **A label with one value per user.** The registry keeps a series per distinct label set. With `user` in it there are up to 5,000 users x 4 routes x 2 statuses series, every scrape renders and sorts all of them, and the scraper (and its bill) stores them. The dashboard sums them per route anyway. **Fix:** labels with a handful of values (`route`, `status`); per-user detail belongs in logs or traces.
2. **A message built before the logger decides.** `logger.debug(`...${JSON.stringify(body)}`)` evaluates its argument first, so the string is built for every request even when the level drops it. **Fix:** ask the logger first (`isDebug()`), or pass a function that is called only when the level is enabled.

## Take-aways
1. **Cardinality is the cost model of metrics**: cost grows with the number of distinct label sets, not with the number of events.
2. **Arguments are evaluated before the call.** Lazy messages are a convention, not a feature of the language.
3. **Measure the two separately.** Here the labels are about 90% of the cost; the log message is the smaller, quieter one.

## Go further
- Which label would you add if you needed to find the slowest customer? Where would you put the per-user information instead?
- Replace the `if` with a lazy message (`logger.debug(() => ...)`). What does it cost per call when the level is `info`?
- What happens to the series count if the route label is taken from the raw URL instead of the route pattern?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

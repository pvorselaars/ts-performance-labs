# S-BOOT-01: Eager registry - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6). The first run is a single cold measurement, so it varies a little (two runs each):

| Version | First run | Median of the warm runs |
|---|---|---|
| Exercise | 70.3 ms and 71.4 ms | about 0.21 ms |
| Solution | 23.7 ms and 22.2 ms | about 0.07 ms |

## Root cause
`registry()` builds all six tables (60,000 entries each) on the first call, so the first request pays for all of them, and four of them are never read by this function. After that the cost is gone, which is why a median over many requests hides it completely. The cold start is paid by whoever arrives first after each start, and with a platform that stops idle instances that can be every few minutes.

## The fix
Build a table the first time a request asks for it (`table(name)`), and keep it. The first request now builds two tables instead of six: 3 times less work at start-up, with every warm request unchanged.

## Take-aways
1. **Warm medians do not describe a cold start.** Budget the first run separately (`maxFirstRunMs`).
2. **Pay for what you use.** Lazy initialisation moves the cost to the first use; it removes it entirely for what is never used.
3. **Lazy has a price too.** The first request that needs a table now pays for it; if latency of that request matters, build the likely ones at start-up, or in the background after the first response.

## Go further
- Use `node --snapshot-blob` (a V8 startup snapshot) to ship the built tables instead of building them. What does it do to the size of the deployment?
- Build the two needed tables on a `worker_threads` Worker while the first request is parsed. Is the saving worth the complexity?
- Compare ESM and CommonJS start-up for the same code with `--cpu-prof` on a process that exits straight away.

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

# Lab 4: event loop & async

Node runs your JavaScript on one thread. Some problems show up as a bad worst case with a fine average, others as a slow run with an idle CPU. Neither is visible in a plain "hottest function" view.

**Skills:** Event-loop delay as a measurement (the harness's *loop stall* row); recognising "idle" in a CPU profile.

**Mastery checkpoint:** Given a service that "sometimes freezes", measure the event-loop delay and find the callback that holds the loop longest in under 10 minutes.

Run one: `npm run lab -- run L04-01` (expect `FAIL`, on the *loop stall* row), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 4 reading list](../../docs/READING-LIST.md#level-4-event-loop-async)

Async workloads: `workload()` may return a promise, and a spec may gate `loopStall` in `maxMetrics` (see `LabSpec` in [`src/harness-node/lab.ts`](../../src/harness-node/lab.ts)).

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L04-01-report-upload](exercises/L04-01-report-upload/README.md) | Report upload | [solution](solutions/L04-01-report-upload/SOLUTION.md) |
| [L04-02-avatar-lookup](exercises/L04-02-avatar-lookup/README.md) | Avatar lookup | [solution](solutions/L04-02-avatar-lookup/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L04-boss-import-pipeline](exercises/L04-boss-import-pipeline/README.md) | Import pipeline | [solution](solutions/L04-boss-import-pipeline/SOLUTION.md) |

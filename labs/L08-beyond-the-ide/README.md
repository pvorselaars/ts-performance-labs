# Lab 8: beyond the IDE

On a real server there is no profiler window: you have a shell, a process id and whatever flags Node gives you. This lab practises the whole loop with command-line tools only.

**Skills:** `node --cpu-prof`, `--heap-prof`, `--heapsnapshot-signal`, `--report-on-signal`, `--trace-gc`; reading a `.cpuprofile` or a report as text; writing a lab log that records the command and the conclusion for each step.

**Mastery checkpoint:** On a fresh service you have never seen, produce a lab log with at least three findings, each with the exact command that exposed it, within 30 minutes, without opening a GUI.

Run one: `npm run lab -- run L08-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 8 reading list](../../docs/READING-LIST.md#level-8-beyond-the-ide)

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L08-01-mystery-service](exercises/L08-01-mystery-service/README.md) | Mystery service | [solution](solutions/L08-01-mystery-service/SOLUTION.md) |

## Final boss fight
A new service with three different symptoms and no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L08-boss-night-shift](exercises/L08-boss-night-shift/README.md) | Night shift | [solution](solutions/L08-boss-night-shift/SOLUTION.md) |

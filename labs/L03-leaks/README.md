# Lab 3: leaks & retention

Time and allocation can both look perfect while memory keeps growing. The CPU tools from Labs 1 and 2 are the wrong ones here.

**Skills:** Heap snapshots and the retainers view; reading "retained after a full GC" instead of "allocated".

**Mastery checkpoint:** Given a process whose memory grows between batches, take two snapshots, diff them, and name the retainer path of a leaked object in under 10 minutes, without being told which type to look for.

Run one: `npm run lab -- run L03-01` (expect `FAIL`, on the *kept* row), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 3 reading list](../../docs/READING-LIST.md#level-3-leaks-retention)

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L03-01-request-memo](exercises/L03-01-request-memo/README.md) | Request memo | [solution](solutions/L03-01-request-memo/SOLUTION.md) |
| [L03-02-report-registry](exercises/L03-02-report-registry/README.md) | Report registry | [solution](solutions/L03-02-report-registry/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L03-boss-session-gateway](exercises/L03-boss-session-gateway/README.md) | Session gateway | [solution](solutions/L03-boss-session-gateway/SOLUTION.md) |

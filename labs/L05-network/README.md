# Lab 5: library & network stack

A lot of what makes an application feel slow is waiting for things that arrive from somewhere else. The CPU is usually idle while it happens, so the CPU profiler is not where to start.

**Skills:** Reading a request waterfall; payload size as a budget; telling latency from bandwidth.

**Mastery checkpoint:** Given a page that is slow with idle CPUs, list its requests in order, say which depend on which, and name the change that takes the most off the critical path, in under 10 minutes.

Run one: `npm run lab -- run L05-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 5 reading list](../../docs/READING-LIST.md#level-5-library-network-stack)

The exercises use a simulated network (round trip, connection limit and bandwidth are constants in `workload.ts`), so the results are deterministic and the gate can check them on any machine.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L05-01-dashboard-load](exercises/L05-01-dashboard-load/README.md) | Dashboard load | [solution](solutions/L05-01-dashboard-load/SOLUTION.md) |
| [L05-02-order-list](exercises/L05-02-order-list/README.md) | Order list | [solution](solutions/L05-02-order-list/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L05-boss-storefront-page](exercises/L05-boss-storefront-page/README.md) | Storefront page | [solution](solutions/L05-boss-storefront-page/SOLUTION.md) |

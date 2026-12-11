# Lab 9: Angular change detection

An Angular component is code that runs again whenever Angular thinks something may have changed. The CPU profile of a slow one is flat. The useful number is how many times your code ran.

**Skills:** Counting how often a template expression, a component or a list item is evaluated; knowing what an `OnPush` component needs in order to stay correct.

**Mastery checkpoint:** Given a component with a slow-feeling template, count its evaluations per tick with a counter in under 10 minutes.

Run one: `npm run lab -- run L09-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 9 reading list](../../docs/READING-LIST.md#level-9-angular-change-detection)

## How the Angular labs run
Install the Angular workspace once with `cd labs-angular && npm ci`, then run an exercise as usual (expect `FAIL`). The component is bundled with `esbuild`, rendered under Node (no browser), and driven by calling `ApplicationRef.tick()`, which stands for one turn of the browser's event loop. See [labs-angular/README.md](../../labs-angular/README.md) for how that works and what it can and cannot show.

Budgets here include an exact counter next to the time and allocation rows in `maxMetrics`. A counter does not depend on how fast your machine is. The workload reports it through an exported `counts()` function (see `maxMetrics` in [`src/harness-node/lab.ts`](../../src/harness-node/lab.ts)).

Since Angular 22, `OnPush` is the default change-detection strategy and the old behaviour is called `Eager` (`Default` is a deprecated alias). Components in these exercises say `ChangeDetectionStrategy.Eager` explicitly where the old behaviour is part of the exercise.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L09-01-catalog-table](exercises/L09-01-catalog-table/README.md) | Catalog table | [solution](solutions/L09-01-catalog-table/SOLUTION.md) |
| [L09-02-live-dashboard](exercises/L09-02-live-dashboard/README.md) | Live dashboard | [solution](solutions/L09-02-live-dashboard/SOLUTION.md) |
| [L09-03-message-feed](exercises/L09-03-message-feed/README.md) | Message feed | [solution](solutions/L09-03-message-feed/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L09-boss-ops-board](exercises/L09-boss-ops-board/README.md) | Ops board | [solution](solutions/L09-boss-ops-board/SOLUTION.md) |

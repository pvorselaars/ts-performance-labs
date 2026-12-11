# Lab 13: build & delivery

Every byte of JavaScript in the initial download has to be fetched, parsed and run before the app can start. A CPU profile shows none of this: the numbers that matter are bytes, and what they are made of.

**Skills:** Reading a bundle's composition; bundle-size budgets; `esbuild` and its metafile.

**Mastery checkpoint:** Given an app's bundle, name in under 10 minutes the three biggest contributors to the initial download.

Run one: `npm run lab -- run L13-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 13 reading list](../../docs/READING-LIST.md#level-13-build-delivery)

## How these exercises run
Same setup as the other Angular labs: `cd labs-angular && npm ci` once. A build exercise's `workload.ts` is the entry point of a small app. The runner bundles it with `esbuild` the way a production build would, measures the output, then runs it and compares the result with the checksum. Add `--analyze` to print what the initial download is made of.

Budgets are in KB of minified output (not gzipped), exact for the pinned package versions, with no machine-speed scaling. Gzipped sizes are printed next to them.

This uses `esbuild`, not Angular's own build: no AOT compilation and no SSR.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L13-01-order-report](exercises/L13-01-order-report/README.md) | Order report | [solution](solutions/L13-01-order-report/SOLUTION.md) |
| [L13-02-admin-routes](exercises/L13-02-admin-routes/README.md) | Admin routes | [solution](solutions/L13-02-admin-routes/SOLUTION.md) |
| [L13-03-widget-barrel](exercises/L13-03-widget-barrel/README.md) | Widget barrel | [solution](solutions/L13-03-widget-barrel/SOLUTION.md) |
| [L13-04-two-versions](exercises/L13-04-two-versions/README.md) | Two versions | [solution](solutions/L13-04-two-versions/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L13-boss-launch-page](exercises/L13-boss-launch-page/README.md) | Launch page | [solution](solutions/L13-boss-launch-page/SOLUTION.md) |

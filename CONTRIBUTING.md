# Contributing

## Adding a new exercise

### Naming
`L<level>-<NN>-<slug>` (e.g. `L2-07-route-stats`). A level's final boss is `L<level>-boss-<slug>` instead of a number (Level 7 is all boss fights, so its exercises are named `L07-boss-<slug>`).

Exercises of an optional specialization track live in `specializations/<track>/` with the same layout and are named `S-<TRACK>-<NN>-<slug>` (e.g. `S-OBS-01-metric-labels`); `npm run gate -- S-` runs them all. See [specializations/README.md](specializations/README.md).

### Required files
Every exercise is a matched pair of folders:

```
labs/<level>/exercises/<id>/
    README.md        symptom + budgets table, NOT the diagnosis. See L00-01 for the shape.
    HINTS.md         progressive hints, one <details> block per hint, cheapest tool first.
    workload.ts      the deliberately slow/broken implementation. Exports `workload()` (returns the checksum; may be `async`, see Level 4). Extra files such as a `service.ts` are fine (see L08-01), and the solution folder carries its own copy.
    spec.ts          exports `spec: LabSpec`, the single source of truth for budgets and checksum.
    main.ts          two lines, identical in every exercise and solution (copy it from L00-01).
    package.json     name, "type": "module", and measure/profile scripts (copy from L00-01; only "name" changes, the scripts find the exercise from the folder they run in).

labs/<level>/solutions/<id>/
    SOLUTION.md      what the profile shows, root cause, the fix, "go further" question, further reading.
    workload.ts      the fixed implementation, same exports, same checksum as the exercise.
    main.ts          identical to the exercise's. It loads *the exercise's* spec.ts (see `runFromDir` in src/harness-node/lab.ts).
```
That shared `spec.ts` is what guarantees the exercise and its solution are graded by the exact same budgets and checksum, never copy `spec.ts` into the solution folder.

### Setting budgets and the checksum
`spec.ts` exports a `LabSpec`; see [`src/harness-node/lab.ts`](src/harness-node/lab.ts) for what each field means (it's documented). In short:
- **`expectedChecksum`**: run the *fixed* `workload.ts`, read the value it returns, paste it in. Both the exercise and the solution must produce the same number. Keep it below 2^53 (JavaScript numbers are doubles); for big outputs, hash a string with `hash32`.
- **`maxMetrics`**: every budget lives in this one dictionary, keyed by metric name (the same design as the C# lab's `MaxMetrics`). Leave a key out and that budget is not gated; leave them all out and the exercise is pure exploration (the gate skips it). Built-in names, measured by the harness every run:
  - **`time`**: median ms per run, in "reference ms". Don't paste in the number you measured: your machine is not the reference machine. Run any exercise once and read its `Machine factor X.XXx` line, run your solution and read its raw **median time** (not the budget column, which is already scaled), then `reference_ms = raw_median / factor`, then add headroom (3× where you can; under load we saw the calibrated ratio drift by up to 1.8×). The budget must still sit below the slow version's time.
  - **`alloc`**: MB, **not** scaled. Counted with V8's sampling profiler, which V8's optimiser can fool (it deletes allocations that never escape), so measure the warmed-up solution and leave headroom.
  - **`retained`**: MB still reachable after a full GC following each run (leak exercises, which must **not** `reset` the leaking state, see L03-01).
  - **`loopStall`**: the longest event-loop delay in a run, scaled like `time`. Only for an async exercise whose lesson is a stall (see L04-01).
  - **Anything else is a counter**: export `counts()` from `workload.ts` (and zero the counters at the start of `workload()`), name the counter in `maxMetrics`, and it is compared exactly, never scaled, using the largest value over the measured runs. Use it when the lesson is *how often* something runs: template calls, component renders, requests, open subscriptions (see L09-01, L12-02). A solution must also keep the checksum, which is what catches a "fix" that shows stale data (L09-02).
- **`scaleTime: false`**: set it when the time is dominated by a fixed wall-clock wait (timers, simulated latency, `sleep`). A faster CPU does not make a wait shorter, so a budget scaled down for a fast machine could be lower than the waits alone and fail a correct fix. Then write the budget in plain ms, with headroom, straight from the raw median. The simulated-network exercises (L04-02, L05-*, L11-*, L12-02/03) do this. Mixed exercises (a wait plus real CPU work) stay scaled, so give them generous time headroom.
- **`maxFirstRunMs`** (optional): a budget for the very first, cold run, for exercises about start-up. Only `reset` if the exercise needs it: it clears test scaffolding and is never part of the fix.
- **Slack for solutions:** the gate holds solutions to time budgets `--slack` times looser (`npm run gate -- L0 --slack 2`; default 1.5, CI uses 2) through `PERFLAB_TIME_SLACK`, so a noisy machine does not fail a correct fix, while exercises still face the strict budgets and must fail them. Counters and `alloc` are never slackened.

The slow (exercise) version must **fail** at least one budget; the fixed (solution) version must **pass all of them**, with an identical checksum. That pairing is what `npm run gate` checks automatically. Also do the real work by hand first: profile the slow version and confirm the profile shows what your `SOLUTION.md` says it shows. Write down measured numbers, and mark anything you did not measure as illustrative or unverified.

Then add a row for it to that level's `labs/<level>/README.md` exercise table, and run `npm run run-configs` to add its WebStorm run configurations to `.run/`.

### Style
The existing exercises share a voice: the symptom is described in terms of what you'd *observe*, never what's wrong with the code; `README.md` never uses the word "bug"; hints escalate from "which tool" to "which line" without ever just stating the fix. Read L00-01 before writing a new one, matching that voice matters more than matching any template mechanically.

### Angular exercises (Levels 9-14)
Same layout, with three differences: the exercise folder lives in an Angular level folder (`L09-*` to `L14-*`), its `main.ts` calls `runAngularFromDir` from `labs-angular/src/angular-lab.ts` instead of `runFromDir`, and the workload is written in decorator TypeScript, which is bundled with `esbuild` at run time. Those folders have their own `tsconfig` (`labs-angular/tsconfig.json`) and are excluded from the root ones. An exercise that is about layout can run in headless Chrome instead: its `main.ts` calls `runBrowserFromDir` from `labs-angular/src/browser-lab.ts`, its `workload.ts` is plain DOM code bundled for the browser, and its only measurements are `time` (plain ms inside the page) and exact counters (L10-03); it needs Chrome or Chromium installed. A build exercise (Level 13) calls `runBuildFromDir` from `labs-angular/src/build-lab.ts` and budgets the size of the bundle. Boot the component with `withApp` from `labs-angular/src/boot.ts` and drive change detection with `appRef.tick()`. Install once with `cd labs-angular && npm ci`. The limits are listed in [labs-angular/README.md](labs-angular/README.md).

### Lighthouse exercises (`specializations/lighthouse`)
These have no `workload.ts`. The exercise is a small site in `site/` (plain HTML, CSS and JavaScript), `main.ts` calls `runLighthouseFromDir` from `labs-angular/src/lighthouse-lab.ts`, and `spec.ts` budgets values the audits report: `kilobytes`, `requests`, `renderBlocking`, `unusedJsKB` and `layoutShift`. The checksum is a hash of the text a visitor reads once the scripts have run, so a fix cannot delete content. Never budget the 0 to 100 score: it varies between runs. The runner makes `/gen/img/<name>-<W>x<H>.png` and `/gen/lib/<name>-<KB>.js` on demand, so no binaries are committed. Needs Chrome or Chromium and `cd labs-angular && npm ci`. These folders are excluded from the root `tsconfig` files like the Angular ones.

## Validating your change
```bash
npm run gate -- <prefix>    # e.g. npm run gate -- L2, or a single exercise's id
```
First type-checks both project sets (`tsconfig.json` for exercises, `tsconfig.solutions.json` for solutions). Then for every exercise/solution pair it runs each one and checks: every solution exits `0` (pass), every exercise exits `1` (over budget), a slow version that accidentally passes is the one thing this script exists to catch. A mismatch prints `SURPRISE` and the script exits non-zero. Exit `3` (inconclusive, noisy machine) is retried twice before it counts as a surprise.

This is also what [.github/workflows/perf-gate.yml](.github/workflows/perf-gate.yml) runs in CI.

## Other changes
- **The harness** (`src/harness-node`, `src/lab-cli`): keep the doc comments on the public API (`LabSpec`, `run`, `runFromDir`) current, they're the first thing an exercise author sees.
- **Docs** (`README.md`, `ROADMAP.md`, `docs/`, `templates/`, every exercise's markdown): built with MkDocs. `npm run docs` (or `npm run docs:serve` for a live preview) builds under `--strict`, which fails on broken internal links, run it before opening a PR that touches markdown. The first run creates a Python venv in `.venv-docs` (needs Python 3). The site is published from `main` by [.github/workflows/docs.yml](.github/workflows/docs.yml). If you add a top-level folder that shouldn't be published, add it to `exclude_docs` in `.mkdocs/mkdocs.yml`.
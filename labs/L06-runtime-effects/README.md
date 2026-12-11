# Lab 6: runtime effects (V8)

The same source code can be fast or slow depending on what the engine does with it. These effects don't show up in a complexity analysis, and often not in the allocation number either.

**Skills:** Reading a profile for a victim rather than a cause; inspecting object state with `%HasFastProperties` and friends; scaling experiments; `--cold` for watching code tier up (see the [runtime guide](../../docs/RUNTIME.md)).

**Mastery checkpoint:** Given a loop that is far slower than its operation count suggests, show with one engine-level command what state the data is in, in under 10 minutes.

Run one: `npm run lab -- run L06-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 6 reading list](../../docs/READING-LIST.md#level-6-runtime-effects-v8)

Try `npm run lab -- cold L06-01` as well: with no warm-up, you can watch the first runs execute in the interpreter and speed up as V8 tiers the code up.

These effects are properties of V8 at the time of writing (V8 13.6 in Node 24.22); the numbers in each solution come from that version.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L06-01-strip-secrets](exercises/L06-01-strip-secrets/README.md) | Strip secrets | [solution](solutions/L06-01-strip-secrets/SOLUTION.md) |
| [L06-02-crawl-queue](exercises/L06-02-crawl-queue/README.md) | Crawl queue | [solution](solutions/L06-02-crawl-queue/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L06-boss-telemetry-ingest](exercises/L06-boss-telemetry-ingest/README.md) | Telemetry ingest | [solution](solutions/L06-boss-telemetry-ingest/SOLUTION.md) |

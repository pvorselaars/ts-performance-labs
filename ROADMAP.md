# Roadmap

If you just want to get going, the [README](README.md) has the quick start. This file is the detailed map: what each level teaches, what's built versus still just a sketch, and why the order is what it is.

One sequence of **fifteen levels (0–14)**:

- **Levels 0–8, the runtime:** CPU, allocation, GC, memory, event loop, libraries, V8 effects, production tooling. Plain TypeScript on Node, no browser needed.
- **Levels 9–14, Angular:** the same skills in a browser, where new failure modes appear (change-detection storms, layout thrash, long tasks hurting INP, DOM and subscription leaks, bundle weight).

Books, articles and docs per level: [docs/READING-LIST.md](docs/READING-LIST.md). Every level lives in its own folder under [`labs/`](labs/), with its own README. Runtime: **Node 22.18+**; Angular levels target the current Angular release at the time they're built.

**Status legend:**

- ✅ built and verified
- 🛠️ being built
- 📐 designed
- 💡 idea

| Level | Theme                                     | Profiling skill                                   | Exercises | Final boss | Status |
|-------|-------------------------------------------|---------------------------------------------------|-----------|------------|--------|
| 0     | Start here: worked example + foundations reading | sampling                                   | 1         |,          | ✅     |
| 1     | Obvious hot spots                         | sampling, line-level ticks                        | 4         | 1          | 🛠️     |
| 2     | Allocations & GC pressure                 | allocation sampling, `--trace-gc`                 | 4         | 1          | 🛠️     |
| 3     | Leaks & retention                         | heap snapshots, retainers                         | 2         | 1          | 🛠️     |
| 4     | Event loop & async                        | event-loop delay, timeline                        | 2         | 1          | 🛠️     |
| 5     | Library & network stack                   | bundle analysis, network panel                    | 2         | 1          | 🛠️     |
| 6     | Runtime effects (V8)                      | `--trace-deopt`, `--cpu-prof`, cold-start tiering | 2         | 1          | 🛠️     |
| 7     | Boss fights                               | everything                                        | 2         | (the whole level) | 🛠️     |
| 8     | Beyond the IDE (labs)                     | `node --cpu-prof/--heap-prof/--report`, Lighthouse CLI, Chrome traces | 1 | 1 | 🛠️     |
| 9     | Angular: change detection                 | Angular DevTools profiler, change-detection tick count | 3 | 1 | 🛠️     |
| 10    | Angular: rendering & layout               | DevTools Performance panel, INP                   | 9 (two in headless Chrome, four on forms, one long task) | 1 (forms) | 🛠️     |
| 11    | RxJS & state                              | leak snapshots, request counts                    | 3 | 1 | 🛠️     |
| 12    | Data, HTTP & caching                      | network + counters                                | 3 | 1 | 🛠️     |
| 13    | Build & delivery                          | esbuild metafile (`--analyze`), bundle-size budgets | 4 | 1 | 🛠️     |
| 14    | Angular: production capstones             | everything                                        | 3 (one in headless Chrome) | (the whole level) | 🛠️ |

Levels 1–14 are partly built: each level's README lists what exists, and the "What each level is planned to cover" section below still lists what is missing (the Lighthouse half of Level 8 is the [Lighthouse specialization](specializations/README.md), not a Level 8 exercise, and the Chrome-trace half is not built; Level 13 now has the esbuild bundler half that Level 5 was missing; final bosses exist for every level except 14, which is all capstones; Level 10's boss covers its forms exercises only).

*"Profiling skill" names the capability you need, not a specific product, see [docs/PROFILING-GUIDE.md](docs/PROFILING-GUIDE.md) for which tools give you each one.*

## What each level is planned to cover
These are the ideas behind the sketches, not promises about specific exercises.

- **1 Obvious hot spots.** `includes` in a loop, `reduce` that spreads an accumulator (`{...acc}`), regex backtracking, `JSON.parse(JSON.stringify(x))` for cloning, JSON parsed or stringified repeatedly (or only to compare two objects), `reviver`/`replacer` callbacks on a large payload, sorting with recomputed keys.
- **2 Allocations & GC pressure.** Objects with unstable shapes, closures created in hot loops, array holes, `arguments`/spread, typed arrays vs plain arrays, and a large `JSON.parse` whose cost is the object graph it allocates. Includes the case where V8 removes the allocation entirely.
- **3 Leaks & retention.** Closures pinning large data, listeners and timers that are never removed, `Map` vs `WeakMap`, unsubscribed RxJS streams, detached DOM.
- **4 Event loop & async.** Synchronous work blocking everyone else, sequential `await` in a loop, unbounded `Promise.all`, microtask starvation, moving work to a worker, and a big synchronous `JSON.parse` that stalls every other request on the process (diagnosed with event-loop delay, not a CPU profile).
- **5 Library & network stack.** Importing a whole utility library for one function, tree-shaking that doesn't, duplicate dependencies, request waterfalls, over-fetching, and oversized JSON payloads (paginate, or stream line-delimited JSON instead of one document).
- **6 Runtime effects.** Deoptimisation loops, hidden-class churn, watching code tier up with `--cold`.
- **7 / 14 Boss fights and capstones.** Disguised combinations of a level's defects, with a post-mortem.
- **8 Beyond the IDE.** A mystery service or app triaged with command-line tools only.
- **9 Change detection.** Function calls in templates, Default vs OnPush, impure pipes, `@for` without `track`, zone.js noise vs signals/zoneless.
- **10 Rendering & layout.** A 10,000-row list (virtual scrolling), layout thrash, forms at scale (validators that re-run for every field, large form trees, cascading cross-field updates, a request per keystroke), `@defer`, image loading and layout shift (not built: layout shift needs a measurement the browser runner does not have). Built: layout thrash, the forms defects, `innerHTML +=` and per-cell listeners, and a long task from reading a big file in one go.
- **11 RxJS & state.** Nested subscribes, `shareReplay` misuse, an `async` pipe that fires N requests, `combineLatest` storms.
- **12 Data, HTTP & caching.** Interceptor overhead, request de-duplication, cache headers.
- **13 Build & delivery.** Lazy routes, preloading, size budgets, duplicate versions of one library. SSR/hydration cost is not built yet (it is the SSR & hydration specialization).

**How to work through it:** in order, 0 -> 14, once they exist. Each level ends with a **final boss fight**: a disguised combination of that level's defects with no per-defect hints (Levels 7 and 14 *are* boss levels). Each level has a **mastery checkpoint**: something to do *without notes* before moving on.

## Specializations
Optional side tracks that branch off the core levels, so the core stays at fifteen. Each track has its own prerequisite level(s) and boss fight, and none is needed to finish Levels 0–14. Layout: `specializations/<track>/{exercises,solutions}`; the [index](specializations/README.md) lists what is built. Status: 💡 idea, 🛠️ exercises built (the Lighthouse track has a boss too).

### Runtime & systems
| Track                          | Prerequisite | Topics                                                                 | Status |
|---------------------------------|--------------|-------------------------------------------------------------------------|--------|
| Observability                   | L8, L13      | OpenTelemetry overhead, log volume, metric cardinality, sampling        | 🛠️ |
| Serialization & wire formats    | L2, L5       | schema codegen (`zod`/`io-ts`), streaming JSON parsers, Protobuf/MessagePack | 🛠️ |
| Systems design patterns         | L4, L12      | rate limiting, circuit breaker, bulkhead, idempotency, distributed locks, consistent hashing | 🛠️ |
| Messaging & background work     | L4, L5       | streams & backpressure, `worker_threads` queues, batching, consumer lag, poison messages | 🛠️ |
| Startup, cold start & bundling  | L6, L13      | V8 snapshots & cold start, tiering, ESM vs CJS                          | 🛠️ |
| WebSockets & real-time          | L5, L11      | WebSocket/SSE backpressure, multiplexing, reconnection storms, RxJS fan-out | 🛠️ |
| gRPC & HTTP/2-3                 | L5           | streaming (server/client/bidi), multiplexing, HPACK header compression, connection/stream limits, proto codegen overhead | 🛠️ |

### Angular
| Track                            | Prerequisite | Topics                                                                 | Status |
|-----------------------------------|--------------|-------------------------------------------------------------------------|--------|
| Signals & reactivity migration    | L9, L11      | zone.js vs zoneless, `computed`/`effect` overhead, OnPush pitfalls, signal-based inputs/queries | 🛠️ |
| Lighthouse & web vitals           | L8, L10      | Lighthouse insights read as budgets: render-blocking resources, image bytes, unused JavaScript, layout shift | 🛠️ |
| SSR & hydration                   | L10, L13     | Angular Universal, hydration mismatches, `TransferState`, incremental/deferred hydration | 💡 |
| Micro frontends & module federation | L13        | Native Federation, lazy-loaded remotes, duplicate shared deps, cross-remote bundle budgets | 💡 |
| PWA & offline caching              | L12, L13     | service worker cache strategies, stale-while-revalidate, background sync, update-available storms | 💡 |

# Reading list

Organised by level, matching [ROADMAP.md](../ROADMAP.md). Read **just in time**: attempt the exercise first, then read. Citations are IEEE-style, numbered continuously; the full list is in [References](#references) at the end.

Levels 0 to 8 are written; the Angular levels (9 to 14) are placeholders that fill in as each level is built.

## The core shelf

| # | Reference | Why | Level use |
|---|---|---|---|
| [[1]](#ref1) | Gregg, *Systems Performance* | Methodology, OS-level tools, Linux focus | 7, 8 |
| [[2]](#ref2) | Grigorik, *High Performance Browser Networking* | How the network actually behaves under a browser; free online | 5, 12, 13 |
| [[3]](#ref3) | The V8 blog | First-hand explanations from the engine's authors: arrays, objects, GC, the compilers | 0, 2, 3, 6 |

## Level 0: Foundations
Goal: know what the runtime is doing to your code, and how to look at it, before you start looking for problems.

- [[4]](#ref4), V8's young-generation and full garbage collections: why one is cheap and the other is not. Needed for the Level 0 checkpoint.
- [[5]](#ref5), how arrays are stored, and what makes them fast or slow. Directly relevant to L00-01.
- [the runtime guide](RUNTIME.md), then [[7]](#ref7) (the interpreter), [[8]](#ref8) (the baseline compiler), [[6]](#ref6) (the optimising compiler joins the pipeline) and [[9]](#ref9) (optional).
- [[10]](#ref10), the language-level view of allocation, reachability and collection.
- [[11]](#ref11), [[12]](#ref12), the built-in Node.js profiling tools this lab's CLI wraps.
- [[13]](#ref13), [[21]](#ref21), the DevTools Performance panel, where you'll open the `.cpuprofile` files, and the Chrome 124 announcement that it imports them.
- [[14]](#ref14), [[15]](#ref15), what a flame graph is and how to read one; a viewer that opens `.cpuprofile` files.
- [[20]](#ref20), amortised analysis of dynamic arrays, the background to why `unshift` in a loop is quadratic and `push` is not (the L00-01 solution's further reading).

## Level 1: Obvious hot spots
Goal: recognise the handful of shapes that account for most "obviously slow" code, and read a profile well enough to see them.

- [[14]](#ref14), [[15]](#ref15), flame graphs and a viewer: reading self time, as every solution here does.
- [[20]](#ref20), amortised and asymptotic analysis: why a linear scan inside a loop (L01-01) is quadratic, and why sorting costs n log n comparisons (L01-04).
- [[41]](#ref41), a real outage caused by a regular expression that backtracks catastrophically: the same defect as L01-02, at scale.
- [[5]](#ref5), how arrays are stored, which explains why some array operations are cheaper than they look.

## Level 2: Allocations & GC pressure
Goal: connect the allocation number to what the garbage collector and the engine's object layouts do with it.

- [[4]](#ref4), the young and old generation collectors: why short-lived garbage is cheap *per object* and expensive in bulk (L02-01, L02-03).
- [[16]](#ref16), how V8 stores object properties, and what pushes an object into the slow dictionary form (L02-04's cousin, and L06-01).
- [[42]](#ref42), shapes and inline caches: why objects built in different orders end up with different layouts, and what that costs per property read (L02-02).
- [[5]](#ref5), elements kinds: packed, holey and dictionary arrays (L02-04).
- [[17]](#ref17), Node's guide to memory behaviour and the allocation tools used in this lab.

## Level 3: Leaks & retention
Goal: tell "a lot of memory" from "memory that should have been freed", and follow a retainer path from a leaked object to the thing holding it.

- [[23]](#ref23), memory terminology: shallow size, retained size, retainers, GC roots. Read this before the first snapshot.
- [[22]](#ref22), taking and comparing heap snapshots in DevTools: the **Summary**, **Comparison** and **Retainers** views (L03-01, L03-02).
- [[26]](#ref26), [[25]](#ref25), the same workflow with Node's own tools, and how Node's memory is laid out and tuned.
- [[24]](#ref24), `WeakMap`: what "weak" means, and what you give up for it (L03-01).
- [[17]](#ref17), the broader Node memory guide.
- [[19]](#ref19), Chrome's guide to memory problems; the browser-side version of the same ideas, used again in the Angular levels.

## Level 4: Event loop & async
Goal: know what runs when on one thread, how to measure who is being kept waiting, and how to stop either holding the thread or idling.

- [[27]](#ref27), the event loop's phases, timers, `setImmediate` and `process.nextTick`: why `await` does not make synchronous work asynchronous (L04-01).
- [[28]](#ref28), Node's own guide to not blocking the event loop (and the worker pool), including the cost of JSON on large inputs.
- [[29]](#ref29), `monitorEventLoopDelay`: the API behind the harness's *loop stall* row.
- [[30]](#ref30), `worker_threads`, for when chunking isn't enough and the work really has to move off the main thread.
- [[2]](#ref2), latency versus throughput, the background to sequential versus concurrent waiting (L04-02).

## Level 5: Library & network stack
Goal: treat bytes and round trips as costs you can count, and read a waterfall as a dependency graph.

- [[31]](#ref31), the primer on latency and bandwidth: why many small requests are bounded by latency, and large ones by bandwidth (L05-01, L05-02).
- [[32]](#ref32), HTTP/1.x: connection limits, head-of-line blocking and why they shape request patterns (L05-01).
- [[33]](#ref33), newline-delimited JSON: the simplest way to stream records instead of sending one big document (L05-02, and the large `JSON.parse` in L04-01).
- [[34]](#ref34), tree shaking, for the planned bundle-size exercises that need a bundler.
- [[2]](#ref2), the book behind the browser-side chapters.

## Level 6: Runtime effects (V8)
Goal: know that the same source can run at very different speeds depending on what the engine does with it, and how to ask the engine directly.

- [[16]](#ref16), fast versus dictionary-mode properties: the mechanism behind L06-01.
- [[35]](#ref35), monomorphism: why uniform object shapes make property access fast, and how an inline cache goes wrong.
- [[5]](#ref5), elements kinds: the background to L06-02 and to every array cliff.
- [the runtime guide](RUNTIME.md), with [[6]](#ref6), [[8]](#ref8) and [[9]](#ref9), the tiers of the compilation ladder, for the `--cold` experiments.
- [[3]](#ref3), the V8 blog, for the engine's own account of any effect you meet.

## Level 7: Boss fights
Goal: work from symptoms to causes when there are several, and write down what you learned.

- [[36]](#ref36), the USE method (utilisation, saturation, errors): a checklist for deciding *which* resource to look at first, which is the first decision in a boss fight.
- [[37]](#ref37), blameless post-mortems: the format behind this repository's [post-mortem template](../templates/POSTMORTEM.md).
- [[1]](#ref1), *Systems Performance*: the methodology chapters, for working through problems that don't announce their kind.
- The [worked post-mortem](worked-example/POSTMORTEM-example.md), for what a finished one looks like.

## Level 8: Beyond the IDE
Goal: do the whole diagnosis from a shell, with nothing but Node's own flags.

- [[38]](#ref38), Node's command-line flags: `--cpu-prof`, `--heap-prof` and their options.
- [[39]](#ref39), the diagnostic report: what it contains and how to trigger it on a signal.
- [[26]](#ref26), heap snapshots from Node, including on a signal.
- [[11]](#ref11), [[12]](#ref12), Node's profiling and flame-graph guides, from Level 0, now as the main tools rather than background.
- [[40]](#ref40), Lighthouse from the command line. The web-page half of this level is not built as a Level 8 exercise; the [Lighthouse specialization](../specializations/README.md) covers reading its report.
- [[1]](#ref1), the Linux observability chapters, for when the problem is not in your JavaScript.

## Level 9: Angular change detection
Goal: know what Angular re-runs on every tick, and how to make it run less.

- [[43]](#ref43), Angular's runtime performance guide: where change detection, zone.js and rendering cost go.
- [[44]](#ref44), `ChangeDetectionStrategy`: what `OnPush` and `Eager` mean, and which one is the default (it changed in Angular 22; L09-01 and L09-02 depend on this).
- [[45]](#ref45), skipping subtrees: the official explanation of why `OnPush` components are not re-checked, and what makes them dirty again (L09-02).
- [[46]](#ref46), control flow, including why `@for` needs `track` and what it does with it (L09-03).

## Level 10: Angular rendering & forms
Goal: know what a large DOM and a large form cost on every interaction, and how to keep both small.

- [[56]](#ref56), web.dev on DOM size and interactivity: why a big DOM slows every update, not only the first render (L10-01).
- [[57]](#ref57), Lighthouse's "avoid an excessive DOM size" audit: the thresholds it uses, and what it measures.
- [[58]](#ref58), the Angular CDK's virtual scrolling: the library version of what L10-01 builds by hand.
- [[59]](#ref59), Angular reactive forms: how controls, groups and `valueChanges` fit together (L10-02).
- [[60]](#ref60), form validation: which validators run when, including validators on a whole group (L10-02).
- [[61]](#ref61), web.dev on layout thrashing: why reading geometry after writing styles forces a layout, and the read-then-write fix (L10-03).
- [[62]](#ref62), a maintained list of what forces layout in Chrome (`offsetHeight` and friends): the vocabulary for reading a forced-reflow warning (L10-03).
- [[63]](#ref63), the DevTools Performance panel reference: where forced reflows and layout time show up (L10-03).

## Level 11: RxJS & state
Goal: know when a stream does work per subscriber, per emission, and after it should be gone.

- [[47]](#ref47), `switchMap`: how a newer value cancels the older inner stream, and what *cancel* does and does not undo (L11-01).
- [[48]](#ref48), `shareReplay`: one subscription for many subscribers, and the `refCount` option that decides whether it ever lets go (L11-01, L11-02).
- [[49]](#ref49), `AsyncPipe`: each use in a template is its own subscription (L11-02).
- [[50]](#ref50), `combineLatest`: emits whenever any input does, which is why two streams derived from one source emit twice (L11-03).
- [[51]](#ref51), Angular's RxJS interop: `takeUntilDestroyed` and `toSignal`, the modern ways to tie a subscription to a component (L11-01, L11-02).

## Level 12: Data, HTTP & caching
Goal: know what an interceptor costs per request, which requests are the same request, and what the server has already told you about reuse.

- [[52]](#ref52), Angular's interceptor guide: where an interceptor sits, and that its cost is paid on every request (L12-01, L12-02).
- [[53]](#ref53), MDN on HTTP caching: freshness, validation and who may reuse what (L12-03).
- [[54]](#ref54), `ETag` and conditional requests: the "has it changed?" half of caching, and the 304 reply (L12-03).
- [[55]](#ref55), `Cache-Control`: `max-age`, `no-store`, `must-revalidate` and the rest (L12-03).

## Level 13: Build & delivery
Goal: know what the browser has to download before the app can start, what is in it, and what can wait.

- [[64]](#ref64), esbuild's bundle analyzer: upload a metafile and see which files and packages make up the output (what `--analyze` prints a text version of).
- [[65]](#ref65), esbuild on tree shaking: what is removed, and why a file with a side effect stays (L13-01, L13-03).
- [[66]](#ref66), esbuild on code splitting: how a dynamic `import()` becomes a separate chunk (L13-02).
- [[67]](#ref67), webpack's tree-shaking guide: the `sideEffects` field in `package.json`, which esbuild also honours (L13-03).
- [[68]](#ref68), web.dev on reducing JavaScript payloads with code splitting: the case for lazy loading (L13-02).
- [[69]](#ref69), Angular's route loading strategies: lazy `loadComponent` / `loadChildren` routes, the Angular form of L13-02.

## Level 14: Angular
*No entries of its own yet. Likely first entries:* [[18]](#ref18), [[19]](#ref19).

## Specializations
Optional tracks (see the [index](../specializations/README.md)). Only the Lighthouse track has reading so far.

**Lighthouse & web vitals.** Goal: read a Lighthouse report as a list of numbers with causes, and know which of them can be budgeted.
- [[40]](#ref40), Lighthouse itself: what it runs and how it is configured (the track runs it from Node with throttling switched off, so the byte, request and layout-shift numbers are repeatable).
- [[57]](#ref57), one audit's documentation as a model of how to read the others: what it measures and its thresholds.

## References

<a id="ref1"></a>[1] B. Gregg, *Systems Performance*, 2nd ed. Addison-Wesley, 2020. [Online]. Available: [https://www.brendangregg.com/systems-performance-2nd-edition-book.html](https://www.brendangregg.com/systems-performance-2nd-edition-book.html)

<a id="ref2"></a>[2] I. Grigorik, *High Performance Browser Networking*. O'Reilly Media, 2013. [Online]. Available: [https://hpbn.co/](https://hpbn.co/)

<a id="ref3"></a>[3] V8 Team, "V8 blog," v8.dev. [Online]. Available: [https://v8.dev/blog](https://v8.dev/blog)

<a id="ref4"></a>[4] P. Marshall, "Trash talk: the Orinoco garbage collector," V8 blog, Jan. 3, 2019. [Online]. Available: [https://v8.dev/blog/trash-talk](https://v8.dev/blog/trash-talk)

<a id="ref5"></a>[5] M. Bynens, "Elements kinds in V8," V8 blog, Sep. 12, 2017. [Online]. Available: [https://v8.dev/blog/elements-kinds](https://v8.dev/blog/elements-kinds)

<a id="ref6"></a>[6] V8 Team, "Launching Ignition and TurboFan," V8 blog, May 15, 2017. [Online]. Available: [https://v8.dev/blog/launching-ignition-and-turbofan](https://v8.dev/blog/launching-ignition-and-turbofan)

<a id="ref7"></a>[7] R. McIlroy, "Firing up the Ignition interpreter," V8 blog, Aug. 23, 2016. [Online]. Available: [https://v8.dev/blog/ignition-interpreter](https://v8.dev/blog/ignition-interpreter)

<a id="ref8"></a>[8] L. Swirski, "Sparkplug, a non-optimizing JavaScript compiler," V8 blog, May 27, 2021. [Online]. Available: [https://v8.dev/blog/sparkplug](https://v8.dev/blog/sparkplug)

<a id="ref9"></a>[9] T. Verwaest, L. Swirski, V. Gomes, O. Flückiger, D. Mercadier, and C. Bruni, "Maglev - V8's fastest optimizing JIT," V8 blog, Dec. 5, 2023. [Online]. Available: [https://v8.dev/blog/maglev](https://v8.dev/blog/maglev)

<a id="ref10"></a>[10] MDN contributors, "Memory management," MDN Web Docs, Mozilla. [Online]. Available: [https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management)

<a id="ref11"></a>[11] OpenJS Foundation, "Profiling Node.js applications," Node.js Learn. [Online]. Available: [https://nodejs.org/en/learn/getting-started/profiling](https://nodejs.org/en/learn/getting-started/profiling)

<a id="ref12"></a>[12] OpenJS Foundation, "Flame graphs," Node.js Learn (Diagnostics). [Online]. Available: [https://nodejs.org/en/learn/diagnostics/flame-graphs](https://nodejs.org/en/learn/diagnostics/flame-graphs)

<a id="ref13"></a>[13] Google, "Analyze runtime performance," Chrome DevTools, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/devtools/performance](https://developer.chrome.com/docs/devtools/performance)

<a id="ref14"></a>[14] B. Gregg, "Flame Graphs," personal site. [Online]. Available: [https://www.brendangregg.com/flamegraphs.html](https://www.brendangregg.com/flamegraphs.html)

<a id="ref15"></a>[15] J. Wong, "speedscope," GitHub. [Online]. Available: [https://github.com/jlfwong/speedscope](https://github.com/jlfwong/speedscope) (hosted viewer: [https://www.speedscope.app](https://www.speedscope.app))

<a id="ref16"></a>[16] C. Bruni, "Fast properties in V8," V8 blog, Aug. 30, 2017. [Online]. Available: [https://v8.dev/blog/fast-properties](https://v8.dev/blog/fast-properties)

<a id="ref17"></a>[17] OpenJS Foundation, "Memory," Node.js Learn (Diagnostics). [Online]. Available: [https://nodejs.org/en/learn/diagnostics/memory](https://nodejs.org/en/learn/diagnostics/memory)

<a id="ref18"></a>[18] Google, "Web Vitals," web.dev. [Online]. Available: [https://web.dev/articles/vitals](https://web.dev/articles/vitals)

<a id="ref19"></a>[19] Google, "Fix memory problems," Chrome DevTools, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/devtools/memory-problems](https://developer.chrome.com/docs/devtools/memory-problems)

<a id="ref20"></a>[20] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022. ISBN 978-0-262-04630-5.

<a id="ref21"></a>[21] Google, "Goodbye JS Profiler, profiling CPU with the Performance panel," Chrome for Developers blog. [Online]. Available: [https://developer.chrome.com/blog/profiling-cpu](https://developer.chrome.com/blog/profiling-cpu)

<a id="ref22"></a>[22] Google, "Record heap snapshots," Chrome DevTools, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots](https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots)

<a id="ref23"></a>[23] Google, "Memory terminology," Chrome DevTools, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/devtools/memory-problems/memory-101](https://developer.chrome.com/docs/devtools/memory-problems/memory-101)

<a id="ref24"></a>[24] MDN contributors, "WeakMap," MDN Web Docs, Mozilla. [Online]. Available: [https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)

<a id="ref25"></a>[25] OpenJS Foundation, "Understanding and tuning memory," Node.js Learn (Diagnostics). [Online]. Available: [https://nodejs.org/en/learn/diagnostics/memory/understanding-and-tuning-memory](https://nodejs.org/en/learn/diagnostics/memory/understanding-and-tuning-memory)

<a id="ref26"></a>[26] OpenJS Foundation, "Using heap snapshot," Node.js Learn (Diagnostics). [Online]. Available: [https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot](https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot)

<a id="ref27"></a>[27] OpenJS Foundation, "The Node.js event loop," Node.js Learn. [Online]. Available: [https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)

<a id="ref28"></a>[28] OpenJS Foundation, "Don't block the event loop (or the worker pool)," Node.js Learn. [Online]. Available: [https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)

<a id="ref29"></a>[29] OpenJS Foundation, "Performance measurement APIs: `perf_hooks.monitorEventLoopDelay`," Node.js documentation. [Online]. Available: [https://nodejs.org/api/perf_hooks.html](https://nodejs.org/api/perf_hooks.html)

<a id="ref30"></a>[30] OpenJS Foundation, "Worker threads," Node.js documentation. [Online]. Available: [https://nodejs.org/api/worker_threads.html](https://nodejs.org/api/worker_threads.html)

<a id="ref31"></a>[31] I. Grigorik, "Primer on latency and bandwidth," in *High Performance Browser Networking*. O'Reilly Media, 2013. [Online]. Available: [https://hpbn.co/primer-on-latency-and-bandwidth/](https://hpbn.co/primer-on-latency-and-bandwidth/)

<a id="ref32"></a>[32] I. Grigorik, "HTTP/1.X," in *High Performance Browser Networking*. O'Reilly Media, 2013. [Online]. Available: [https://hpbn.co/http1x/](https://hpbn.co/http1x/)

<a id="ref33"></a>[33] "NDJSON: Newline delimited JSON," specification, GitHub. [Online]. Available: [https://github.com/ndjson/ndjson-spec](https://github.com/ndjson/ndjson-spec)

<a id="ref34"></a>[34] Google, "Reduce JavaScript payloads with tree shaking," web.dev. [Online]. Available: [https://web.dev/articles/reduce-javascript-payloads-with-tree-shaking](https://web.dev/articles/reduce-javascript-payloads-with-tree-shaking)

<a id="ref35"></a>[35] V. Egorov, "What's up with monomorphism?," mrale.ph, Jan. 11, 2015. [Online]. Available: [https://mrale.ph/blog/2015/01/11/whats-up-with-monomorphism.html](https://mrale.ph/blog/2015/01/11/whats-up-with-monomorphism.html)

<a id="ref36"></a>[36] B. Gregg, "The USE Method," personal site. [Online]. Available: [https://www.brendangregg.com/usemethod.html](https://www.brendangregg.com/usemethod.html)

<a id="ref37"></a>[37] "Postmortem culture: Learning from failure," in *Site Reliability Engineering*, B. Beyer, C. Jones, J. Petoff, and N. R. Murphy, Eds. O'Reilly Media, 2016. [Online]. Available: [https://sre.google/sre-book/postmortem-culture/](https://sre.google/sre-book/postmortem-culture/)

<a id="ref38"></a>[38] OpenJS Foundation, "Command-line API," Node.js documentation (see `--cpu-prof` and `--heap-prof`). [Online]. Available: [https://nodejs.org/api/cli.html](https://nodejs.org/api/cli.html)

<a id="ref39"></a>[39] OpenJS Foundation, "Diagnostic report," Node.js documentation. [Online]. Available: [https://nodejs.org/api/report.html](https://nodejs.org/api/report.html)

<a id="ref40"></a>[40] Google Chrome, "Lighthouse," GitHub. [Online]. Available: [https://github.com/GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse)

<a id="ref41"></a>[41] J. Graham-Cumming, "Details of the Cloudflare outage on July 2, 2019," Cloudflare Blog, Jul. 12, 2019. [Online]. Available: [https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/)

<a id="ref42"></a>[42] M. Bynens, "JavaScript engine fundamentals: Shapes and inline caches," mathiasbynens.be. [Online]. Available: [https://mathiasbynens.be/notes/shapes-ics](https://mathiasbynens.be/notes/shapes-ics)

<a id="ref43"></a>[43] Angular team, "Runtime performance optimization," angular.dev. [Online]. Available: [https://angular.dev/best-practices/runtime-performance](https://angular.dev/best-practices/runtime-performance)

<a id="ref44"></a>[44] Angular team, "ChangeDetectionStrategy," Angular API reference, angular.dev. [Online]. Available: [https://angular.dev/api/core/ChangeDetectionStrategy](https://angular.dev/api/core/ChangeDetectionStrategy)

<a id="ref45"></a>[45] Angular team, "Skipping component subtrees," angular.dev. [Online]. Available: [https://angular.dev/best-practices/skipping-subtrees](https://angular.dev/best-practices/skipping-subtrees)

<a id="ref46"></a>[46] Angular team, "Control flow," angular.dev. [Online]. Available: [https://angular.dev/guide/templates/control-flow](https://angular.dev/guide/templates/control-flow)

<a id="ref47"></a>[47] RxJS contributors, "switchMap," RxJS API documentation, rxjs.dev. [Online]. Available: [https://rxjs.dev/api/operators/switchMap](https://rxjs.dev/api/operators/switchMap)

<a id="ref48"></a>[48] RxJS contributors, "shareReplay," RxJS API documentation, rxjs.dev. [Online]. Available: [https://rxjs.dev/api/operators/shareReplay](https://rxjs.dev/api/operators/shareReplay)

<a id="ref49"></a>[49] Angular team, "AsyncPipe," Angular API reference, angular.dev. [Online]. Available: [https://angular.dev/api/common/AsyncPipe](https://angular.dev/api/common/AsyncPipe)

<a id="ref50"></a>[50] RxJS contributors, "combineLatest," RxJS API documentation, rxjs.dev. [Online]. Available: [https://rxjs.dev/api/index/function/combineLatest](https://rxjs.dev/api/index/function/combineLatest)

<a id="ref51"></a>[51] Angular team, "RxJS interop with Angular signals," angular.dev. [Online]. Available: [https://angular.dev/ecosystem/rxjs-interop](https://angular.dev/ecosystem/rxjs-interop)

<a id="ref52"></a>[52] Angular team, "Interceptors," angular.dev. [Online]. Available: [https://angular.dev/guide/http/interceptors](https://angular.dev/guide/http/interceptors)

<a id="ref53"></a>[53] MDN contributors, "HTTP caching," MDN Web Docs, Mozilla. [Online]. Available: [https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)

<a id="ref54"></a>[54] MDN contributors, "ETag," MDN Web Docs, Mozilla. [Online]. Available: [https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag)

<a id="ref55"></a>[55] MDN contributors, "Cache-Control," MDN Web Docs, Mozilla. [Online]. Available: [https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)

<a id="ref56"></a>[56] Google, "How large DOM sizes affect interactivity, and what you can do about it," web.dev. [Online]. Available: [https://web.dev/articles/dom-size-and-interactivity](https://web.dev/articles/dom-size-and-interactivity)

<a id="ref57"></a>[57] Google, "Avoid an excessive DOM size," Lighthouse, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/lighthouse/performance/dom-size](https://developer.chrome.com/docs/lighthouse/performance/dom-size)

<a id="ref58"></a>[58] Angular team, "Scrolling," Angular CDK, material.angular.dev. [Online]. Available: [https://material.angular.dev/cdk/scrolling/overview](https://material.angular.dev/cdk/scrolling/overview)

<a id="ref59"></a>[59] Angular team, "Reactive forms," angular.dev. [Online]. Available: [https://angular.dev/guide/forms/reactive-forms](https://angular.dev/guide/forms/reactive-forms)

<a id="ref60"></a>[60] Angular team, "Validating form input," angular.dev. [Online]. Available: [https://angular.dev/guide/forms/form-validation](https://angular.dev/guide/forms/form-validation)

<a id="ref61"></a>[61] Google, "Avoid large, complex layouts and layout thrashing," web.dev. [Online]. Available: [https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing)

<a id="ref62"></a>[62] P. Irish, "What forces layout/reflow," GitHub Gist. [Online]. Available: [https://gist.github.com/paulirish/5d52fb081b3570c81e3a](https://gist.github.com/paulirish/5d52fb081b3570c81e3a)

<a id="ref63"></a>[63] Google, "Performance features reference," Chrome DevTools, Chrome for Developers. [Online]. Available: [https://developer.chrome.com/docs/devtools/performance/reference](https://developer.chrome.com/docs/devtools/performance/reference)

<a id="ref64"></a>[64] E. Wallace, "Bundle size analyzer," esbuild. [Online]. Available: [https://esbuild.github.io/analyze/](https://esbuild.github.io/analyze/)

<a id="ref65"></a>[65] E. Wallace, "Tree shaking," esbuild API documentation. [Online]. Available: [https://esbuild.github.io/api/#tree-shaking](https://esbuild.github.io/api/#tree-shaking)

<a id="ref66"></a>[66] E. Wallace, "Splitting," esbuild API documentation. [Online]. Available: [https://esbuild.github.io/api/#splitting](https://esbuild.github.io/api/#splitting)

<a id="ref67"></a>[67] webpack contributors, "Tree shaking," webpack guides. [Online]. Available: [https://webpack.js.org/guides/tree-shaking/](https://webpack.js.org/guides/tree-shaking/)

<a id="ref68"></a>[68] Google, "Reduce JavaScript payloads with code splitting," web.dev. [Online]. Available: [https://web.dev/articles/reduce-javascript-payloads-with-code-splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting)

<a id="ref69"></a>[69] Angular team, "Route loading strategies," angular.dev. [Online]. Available: [https://angular.dev/guide/routing/loading-strategies](https://angular.dev/guide/routing/loading-strategies)

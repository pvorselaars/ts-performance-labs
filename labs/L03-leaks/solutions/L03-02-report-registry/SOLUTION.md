# L03-02 - Solution

## What the profile shows
Measured with the harness and a heap snapshot (written with `v8.writeHeapSnapshot()` after two runs), on Node 24.22 (V8 13.6):

- **Harness output:** about 25 ms and about 47 MB allocated, both within budget. **About 15.5 MB still reachable after a full GC on every run**, against a budget of 3 MB.
- **Snapshot:** after two runs there are 80 arrays of about 400 KB each still alive: the `rows` of every report, 40 per run. **Retainers** for each of them is a single edge: an internal `system / Context` object, through the variable `rows`. It is not the `Report`, and not the `registry` array directly.
- **The registry looks innocent.** It holds 40 small entries per session; the entries hold only a function and an id.

## Root cause
A function's local variables that are used by a nested function are stored in a heap-allocated *context*, and **all functions created in the same call share that one context**. `register` creates two functions: `total`, which uses `rows`, and the `describe` function it stores. `total` is called once and thrown away, but its use of `rows` forces `rows` into the shared context, and `describe` points at that context to reach `id` and `label`.

So the stored `describe` keeps the whole context alive, and with it the 50,000-row array that only `total` needed. The registry holds 40 closures, each quietly holding a 400 KB array.

## Fix
Don't create a function for work that only runs once: compute the total with a plain loop, build the label, and store a closure that captures only the finished string.

```ts
let total = 0;
for (const v of report.rows) total += v;
const label = `${report.id}: ${report.title} (${total} total)`;
registry.push({ id: report.id, describe: () => label });
```

Now `rows` is only a property of `report`, and the only closure created captures `label`. Retained memory drops from about 15.5 MB to about 0.01 MB, with the same time and allocation. The checksum is identical.

## Take-aways
1. **A closure retains its whole scope, not just the variables it uses**, because sibling closures share one context.
2. **Retained memory is not a property of the thing you are storing, but of everything it can reach.** A snapshot's retainer path shows exactly what.
3. **When you store a callback long-term, capture only what it needs.** Compute values first, and capture the results.
4. **`system / Context` in a retainer path means "a closure's scope".** Look for the variable name on the edge.

## Break your own fix
Computing the text eagerly means you can't change what `describe` shows later without keeping the data. If the label really needs the rows later, you must keep them (or re-load them on demand, which is cheaper than keeping 40 of them). It's a trade of memory against recomputation, and the profile tells you which one you are paying.

## Go further
- Keep `total` as a closure, but make it a `let` and set it to `null` after the call. Does that help? Why or why not?
- Make `describe` use `report.id` instead of a local `id`. What does the snapshot's retainer path look like now?
- Strings have a similar trap: a short `slice()` of a very large string can keep the big string alive (a *sliced string*). Reproduce it, and find a way to copy the characters out.

## Further reading
- [[22]](../../../../docs/READING-LIST.md#ref22): heap snapshots and retainers in DevTools.
- [[23]](../../../../docs/READING-LIST.md#ref23): memory terminology: shallow size, retained size and what a retainer is.
- [[25]](../../../../docs/READING-LIST.md#ref25): Node's guide to memory behaviour and tuning.

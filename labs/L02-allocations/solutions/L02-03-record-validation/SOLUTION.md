# L02-03 - Solution

## What the profile shows
Captured with `npm run lab -- profile L02-03 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 460 MB allocated against a budget of 150 MB, with a median time of about 45 to 75 ms. The time budget passes, and the time varies from run to run. The allocation number is the reliable signal.
- **Sampling:** no single dominant line. The loop in `workload` (20% of samples), the rule loop in `failures` (11%) and the rule bodies share most of the time. **The garbage collector is about 13% of all samples** (506 of 3,964).
- **GC:** `node --trace-gc` shows about 160 scavenges for the exercise against about 23 for the solution.
- **The numbers don't fit the data.** The records are about 68 MB. The other 390 MB or so is created inside the validation loop.

## Root cause
`failures` builds an array of five arrow functions **on every call**. Each closure captures `rec`, so each evaluation allocates a function object (with its code and context pointers), and the scope that holds `rec`. With 300,000 records and 3 rounds, that is about 900,000 calls and 4.5 million function objects, all dead as soon as the call returns.

They don't get optimised away here: the closures are stored in an array and are called through a loop, so they *escape*, and V8's escape analysis can't remove them. (In other code shapes V8 can, which is why you measure rather than assume.)

## Fix
Make the rules **static**: create the array once at module level, and pass the record in as a parameter.

```ts
const rules: Array<(rec: Rec) => boolean> = [(rec) => rec.name.length > 0, …];
for (const rule of rules) if (!rule(rec)) failed++;
```

The same five functions are reused for every record. Allocation drops from about 460 MB to about 68 MB (nearly all of it the generated records) and scavenges from about 160 to about 23. The checksum is identical.

## Take-aways
1. **A closure is an allocation.** It is cheap, but not free, and in a hot path it adds up to millions.
2. **Ask what a function needs to capture.** If the answer is "only its argument", it doesn't need to be created per call.
3. **Flat profile plus visible GC plus big allocation number** means look for things created per iteration, not for a hot line.
4. **The allocation number is the deterministic gate.** The time moved less and varied more.

## Break your own fix
Closures are the right tool when state really differs per call (a handler bound to a specific item, a retry with its own counter). Only hoist what doesn't depend on per-call data. And a function that V8 inlines and never stores is often free: don't rewrite it without measuring.

## Go further
- Remove the array: write the five checks inline in `failures`. What happens to the allocation, and what do you lose?
- Change the code so each closure is called immediately and never stored (for example `[…].filter((f) => !f()).length` built without an array). Does the allocation still show up in the harness? Compare against what you learned here.
- Run with `--heap-prof`. Why is a *sampling heap profile* a poor fit for objects that die young?

## Further reading
- [[5]](../../../../docs/READING-LIST.md#ref5): how V8 stores objects and closures.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

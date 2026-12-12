# L01-04 - Solution

## What the profile shows
Captured with `npm run lab -- profile L01-04 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 122 ms against a budget of about 30 ms. Allocation is about 3 MB, which is within budget. Only time failed.
- **Sampling:** 96% of self time (4,067 of 4,242 samples) is in the anonymous comparator passed to `sort`. `npm run lab -- lines` puts 92% of all samples on the loop inside `landedCostCents` (`workload.ts:14`): V8 has inlined it into the comparator. The sort itself, the generator and the checksum loop are noise. The garbage collector is under 1%.
- **Call count:** sorting 20,000 elements calls the comparator about 260,000 times (measured on random numbers, so an estimate). Each call computes two costs, so about 520,000 cost computations are made for 20,000 products, roughly 26 per product.

## Root cause
The sort key is computed **inside the comparator**. A comparison sort calls its comparator O(n log n) times, and every call recomputes the key for both items, though a product's key never changes between comparisons. The work is multiplied by the log factor, and each time it is the same answer. The comparator itself looks light (two calls and a subtraction), so the cost is hidden one call below it.

The multiplier is only about log2(n) comparisons per item, so this grows like n log n rather than n^2. That is why it stays unnoticed until either the key gets expensive or n gets large.

## Fix
Compute each key once, sort on the precomputed keys, then unwrap (the *decorate, sort, undecorate* pattern, also known as a Schwartzian transform):

```ts
const keyed = products.map((product) => ({ product, cost: landedCostCents(product) }));
keyed.sort((a, b) => a.cost - b.cost || cmp(a.product.name, b.product.name) || a.product.id - b.product.id);
return keyed.map((k) => k.product);
```

Now there are 20,000 cost computations instead of about 520,000, and the comparator only reads a number. Median time drops from about 122 ms to about 9.5 ms. Allocation goes *up* slightly (about 4.7 MB against 2.9 MB) because of the wrapper objects: this is the price of the fix, and it stays within the budget. The checksum is identical.

## Take-aways
1. **A comparator is a hot function.** It runs n log n times. Anything non-trivial inside it (or inside what it calls) is multiplied.
2. **A cheap-looking callback can hide an expensive callee.** Read the profile one level down: the self time was in the function the comparator called.
3. **Precompute keys that don't change.** Cache them in a `Map`, in the wrapper objects above, or as a field on the item.
4. A fix can trade time for memory. Check both numbers.

## Break your own fix
Decorating costs an extra array and an object per item. For 50 items, or for a key that is a plain property read, the original is fine and the wrapper is just noise. It's only worth it when the key costs more than the allocation. And if the keys *can* change while the list is alive, a cached key is a stale key.

## Go further
- Count the comparator calls for 2,000, 20,000 and 200,000 items (in a scratch copy). Does the per-item count grow the way n log n predicts?
- Instead of wrapper objects, build a `Float64Array` of costs and sort an array of indices. What happens to allocation, and is the code still readable?
- Put `localeCompare` back as the tie-break. How much of the remaining time does it take, and when is it worth it?

## Further reading
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

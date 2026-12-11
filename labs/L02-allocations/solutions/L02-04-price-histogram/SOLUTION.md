# L02-04 - Solution

## What the profile shows
Captured with `npm run lab -- profile L02-04 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 33 ms and about 20 MB allocated, against budgets of about 12 ms and 12 MB. Both failed.
- **Sampling:** 75% of all samples are on one line, `counts[bucket] = (counts[bucket] ?? 0) + 1` (`workload.ts:8`): a read and a write on an array. The `?? 0` is there because some buckets have never been written.
- **Elements kind**, checked with `%HasDictionaryElements` and `%HasHoleyElements` under `--allow-natives-syntax`: the array is in **dictionary mode from the very first write** (the first write lands at an index in the tens of thousands, so the array jumps from length 0 to that index), and it is still a dictionary after 5,000 writes. It only converts back to a flat but *holey* array between 5,000 and 20,000 writes in, and it never becomes a packed array.

## Root cause
`const counts: number[] = []` starts empty, and the first write lands far past the end. When a write would leave a big gap, V8 doesn't allocate the gap: it switches the array to **dictionary elements** (a hash table keyed by index), which is a sensible way to store `a[1000000] = 1`. But this array is going to be filled almost completely (50,000 buckets, 100,000 sales), so every read and write pays for a hash lookup, and the table grows by rehashing as it fills. After enough entries V8 converts it back to a flat array, but a *holey* one: every read still has to check for the "hole" marker, and `?? 0` has to cope with `undefined`.

A flat, fully-populated array would have given one memory load or store per access.

## Fix
Size the array up front and fill it, so it is a flat array from the first write and has no holes:

```ts
let max = 0;
for (const p of pricesCents) if (p > max) max = p;
const counts = new Array<number>(Math.floor(max / 10) + 1).fill(0);
for (const p of pricesCents) counts[Math.floor(p / 10)]++;
```

The extra pass to find the maximum costs far less than the hash lookups it replaces. Median time drops from about 33 ms to about 4 ms, and allocation from about 20 MB to about 6 MB. The checksum is identical, because the old array was read with `?? 0` and the new one is already zero-filled.

## Take-aways
1. **How you create an array decides how V8 stores it.** `[]` followed by writes far past the end, `new Array(n)` without a fill, and `delete a[i]` all lead to dictionary or holey arrays.
2. **If you know the size, say so**: `new Array(n).fill(0)`, a typed array, or push in order.
3. **Holey is slower than packed, dictionary is slower than holey.** The effect is invisible in the code and visible only in the elements kind.
4. **Time and memory moved together here**: a hash table is both slower and bigger than a flat block.

## Break your own fix
If the data really is sparse (3 distinct prices among a million possible buckets) the dictionary is the right structure, and an explicit `Map` is clearer still. Preallocating 50,000 entries for three values would waste memory. Pick based on density, and measure at realistic data.

## Go further
- Replace the array with `new Uint32Array(size)`. How does time and allocation compare with `new Array(n).fill(0)`, and what can no longer go in it?
- Make the prices only go up to 5,000 cents, so the first write is near 0 (in a scratch copy; the checksum will change). Does the original still hurt?
- What does `%DebugPrint(counts)` show for each version?

## Further reading
- [[5]](../../../../docs/READING-LIST.md#ref5): how V8 stores arrays (elements kinds) and objects.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

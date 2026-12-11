# L02-02 - Solution

## What the profile shows
Captured with `npm run lab -- profile L02-02 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 210 ms against a budget of 120 ms. Allocation is about 37 MB, which is within budget, and it is the same before and after the fix. Only the time budget failed.
- **Sampling:** about 73% of self time is in the averaging loop: 52% of all samples on the `for (pass …)` line and 21% on the inner `sum += readings[i].value + …` line (V8 has inlined `averageValue` into `workload`). There is almost nothing else to see. The garbage collector is under 2%.
- **Hidden classes:** checked with `%HaveSameMap` under `--allow-natives-syntax`: **10 distinct hidden classes** among the readings, against 1 after the fix.

## Root cause
`parseReading` builds each object by adding properties one at a time, conditionally and in different orders: `note` first for some devices, `flag` before or after `unit`, and so on. V8 creates a new hidden class for each distinct *sequence* of property additions, so readings with the "same" fields end up with 10 different layouts.

The averaging loop reads `.value` and `.at` from every element. With one hidden class, V8 compiles each read to a single load at a fixed offset. With 2 to 4 it uses a short chain of checks (polymorphic). Beyond 4 the access site goes **megamorphic**: it gives up on specialising and does a generic lookup through a shared cache on every read. The hot loop is now doing a hash lookup per property instead of a load.

Allocation is not the problem here: the same number of objects of about the same size are made either way. That is the point of this exercise. The allocation numbers can look identical while the time differs by 5×.

## Fix
Build every reading with one literal that always lists the same properties in the same order, with `undefined` for the ones a device didn't report:

```ts
return { sensor, value, at, unit: raw.unit, flag: …, note: raw.note };
```

One hidden class; every read in the loop is monomorphic. Median time drops from about 210 ms to about 43 ms. The checksum is identical because the loop only reads fields that exist in both versions.

## Take-aways
1. **Equal allocation and unequal time means look at the shape of the data, not its size.**
2. **Object shape depends on how an object was built, not just on what it contains.** Property order and conditional assignment matter.
3. **Construct objects with one literal (or one constructor/class) that lists every property**, including optional ones set to `undefined`.
4. **Check, don't guess.** `%HaveSameMap` or `--trace-ic` shows what V8 sees. Never conclude "megamorphic" from the code alone.

## Break your own fix
`undefined`-filled properties cost a little memory per object, and `Object.keys`, `JSON.stringify` and `in` now see (or skip) different things. If a caller distinguishes "absent" from "undefined", the fix changes behaviour. Also, shape problems only matter on hot code that touches many objects: 10 shapes in a cold path costs nothing.

## Go further
- Reduce the variety to 3 different shapes (in a scratch copy; the checksum doesn't change). Where does the time land between the 1-shape and 10-shape versions?
- Replace the literal with a `class Reading` and a constructor. Does anything change?
- `node --trace-ic` prints inline-cache transitions. Find the line where the access goes megamorphic.

## Further reading
- [[42]](../../../../docs/READING-LIST.md#ref42): shapes and inline caches, explained step by step.
- [[5]](../../../../docs/READING-LIST.md#ref5): how V8 stores objects, hidden classes and inline caches.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

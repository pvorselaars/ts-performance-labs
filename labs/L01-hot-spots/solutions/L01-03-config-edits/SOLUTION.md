# L01-03 - Solution

## What the profile shows
Captured with `npm run lab -- profile L01-03 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 114 ms and about 66 MB allocated, against budgets of about 1 ms and 3 MB. Both failed.
- **Sampling:** 98% of self time (4,138 of 4,214 samples) is in `applyEdit`; the garbage collector is under 1%. `npm run lab -- lines` splits the samples across two lines: 60% on `JSON.parse(JSON.stringify(config))` (the deep clone) and 38% on `JSON.stringify(next) !== JSON.stringify(config)` (the comparison). Both lines are in a function that is meant to change one number.
- **The numbers don't fit the change.** One edit touches a single value; about 220 KB per edit goes through the allocator (66 MB over 300 edits).

## Root cause
The function uses a whole-document round trip to answer two small questions:

- **"Give me a copy I can change":** `JSON.parse(JSON.stringify(config))` serialises all 400 sections to a string and rebuilds every object from it.
- **"Did anything change?":** two more full `JSON.stringify` calls, then a string comparison.

So one edit costs about three serialisations and one parse of the entire document, a cost proportional to the size of the config, not to the size of the edit. As the config grows, every edit gets slower, and each one produces a lot of garbage. About one edit in five in this workload sets a value to what it already was, so the document-wide work isn't even producing a change.

## Fix
Copy only what changes (the section being edited and the list that holds it) and share the rest with the old config. Then "did it change?" is one comparison against the old value:

```ts
const section = config.sections[edit.section];
if (section.limits[edit.field] === edit.value) return { config, changed: false };
const sections = config.sections.slice();
sections[edit.section] = { ...section, limits: { ...section.limits, [edit.field]: edit.value } };
return { config: { ...config, sections }, changed: true };
```

Cost per edit: O(sections) for the shallow copy of the array (400 pointers), plus one small object. A no-op edit allocates nothing. Median time drops from about 114 ms to about 0.16 ms, and allocation from about 66 MB to about 1 MB, nearly all of which is the generated input. The checksum is identical, and the old config is never modified, so undo still works.

## Take-aways
1. **`JSON.parse(JSON.stringify(x))` is a full serialisation plus a full parse.** It is slow, allocation-heavy, and it also drops `undefined`, `Date`, `Map` and more. If you really need a deep copy, `structuredClone` is the built-in; but first ask whether you need one at all.
2. **Comparing by serialising is the same mistake twice.** Two `stringify` calls to answer "same or different?" costs a pass over both documents.
3. **Immutability doesn't require copying everything.** Copy the path to the change and share the rest (structural sharing). Libraries such as Immer do this for you.
4. Cost should follow the size of the *change*, not the size of the *document*.

## Break your own fix
Sharing is only safe if nobody mutates the shared parts afterwards. If a caller mutates `newConfig.sections[3]` in place, they also change the old config's section 3. Immutability is a convention here, so enforce it with `readonly` types, or freeze objects in development. And for a 5-section config, the original is perfectly fine: measure at the realistic size.

## Go further
- Replace the clone only with `structuredClone(config)` and keep the stringify comparison. How much of the problem goes away, and what's left?
- Double the number of sections (in a scratch copy; the checksum will change). Which version's time grows with it, and which doesn't?
- `applyEdit` copies the 400-element `sections` array on every edit. At what size would that start to matter, and what structure avoids it?

## Further reading
- [[5]](../../../../docs/READING-LIST.md#ref5): how V8 stores objects, and what makes copying and growing them expensive.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

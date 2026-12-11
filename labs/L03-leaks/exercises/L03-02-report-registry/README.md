# L03-02 - Report registry

*Only The Label*

## Symptom
A reporting tool lets a user open reports (each with 50,000 rows) from a menu, and remembers every report that has been opened
in a session so the menu can show a label for it. The menu only needs the text of each label. Opening 40 reports takes a
fraction of a second, and the allocation figure is what you would expect for 40 reports of 50,000 rows each. But after the user
closes all the reports and the garbage collector has run, memory is still about 15 MB higher, and it grows again with every
session. The registry itself holds 40 short entries.

## Goal
Keep the same menu labels and pass:

| Budget | Value |
|---|---|
| Median time | 70 ref-ms |
| Median allocated | 100 MB |
| Median still reachable after a full GC | 3 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L03-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L03-02 --heap-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L03-02-report-registry`, only after you pass.

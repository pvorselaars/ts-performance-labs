# L02-02 - Sensor readings

*Sensor Season*

## Symptom
A dashboard loads 200,000 sensor readings from devices running several firmware versions, then computes averages over them 100 times
as the user drags a time window. Reading the values is a plain loop over an array, with no calls in it, no allocation and no
conditions, yet it is several times slower than the same loop over equally sized data in a quick experiment. Memory use is
unremarkable. The readings all have the same fields, give or take a few optional ones.

## Goal
Keep the same readings (same values, same optional fields) and pass:

| Budget | Value |
|---|---|
| Median time | 120 ref-ms |
| Median allocated | 60 MB |

## Note
- Edit `workload.ts`. Don't edit `spec.ts` (budgets and checksum live there).
- Run it with
```
npm run lab -- run L02-02
```
- Profile with (see [the profiling guide](../../../../docs/PROFILING-GUIDE.md)).
```
npm run lab -- profile L02-02 --cpu-prof
```
- Stuck? `HINTS.md`, one hint at a time. Solution: `../../solutions/L02-02-sensor-readings`, only after you pass.

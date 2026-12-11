# Lab 2: allocations & GC pressure

The code is correct and not obviously slow. It is just making the garbage collector work overtime. This is where you learn to see that before it shows up as latency.

**Skills:** Reading the allocation number next to the time; allocation sampling and `--trace-gc`; checking V8 internals instead of guessing.

**Mastery checkpoint:** Given a run with an unexpectedly large allocation number, name the line that allocates in under 5 minutes.

Run one: `npm run lab -- run L02-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L02-01-customer-totals](exercises/L02-01-customer-totals/README.md) | Customer totals | [solution](solutions/L02-01-customer-totals/SOLUTION.md) |
| [L02-02-sensor-readings](exercises/L02-02-sensor-readings/README.md) | Sensor readings | [solution](solutions/L02-02-sensor-readings/SOLUTION.md) |
| [L02-03-record-validation](exercises/L02-03-record-validation/README.md) | Record validation | [solution](solutions/L02-03-record-validation/SOLUTION.md) |
| [L02-04-price-histogram](exercises/L02-04-price-histogram/README.md) | Price histogram | [solution](solutions/L02-04-price-histogram/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L02-boss-pricing-engine](exercises/L02-boss-pricing-engine/README.md) | Pricing engine | [solution](solutions/L02-boss-pricing-engine/SOLUTION.md) |

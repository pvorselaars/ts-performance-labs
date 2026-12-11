# L09-02: Live dashboard - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `describeCalls` | Median time | Allocated |
|---|---|---|---|
| Exercise | 6,300 | about 100 ms | about 7.0 MB |
| Solution | 158 | about 8.1 ms | about 1.5 MB |

## Root cause
Every `GaugeComponent` uses the `Eager` strategy, so it is checked on every tick whether or not its input changed. The dashboard's clock changes every tick, so all 150 gauges re-run their template (and `describeGauge`) 42 times.

## The fix has two halves
1. Make `GaugeComponent` `OnPush`: it is checked again only when its input *reference* changes (or it is marked dirty).
2. The feed used to change a gauge **in place** (`gauge.value += 123`): the input is still the same object, so an `OnPush` gauge never notices. The feed now replaces the object (`{ ...g, value: g.value + 123 }`).

I checked what happens with only the first half: the run is fast, but the **checksum is wrong**, because the page shows stale readings. The checksum is what catches it here; in a real app nobody would.

## Take-aways
1. **`OnPush` is a contract about inputs**: "I only change when my inputs change by reference". Anything that mutates in place breaks it silently.
2. **The parent has to stay `Eager`** (or otherwise be checked) so its clock updates; the saving is in the children.
3. **The speed-up and the stale UI come from the same switch.** Only a result check tells them apart.

## Go further
- Make the clock a `signal` and the dashboard `OnPush` too. Which components run on a tick now?
- Put a `markForCheck()` in the feed instead of replacing the object. What does it cost, and what does it hide?
- Add 50 more gauges. Does the saving grow with the number of gauges, the number of ticks, or both?

## Further reading
- [[44]](../../../../docs/READING-LIST.md#ref44): `ChangeDetectionStrategy`.
- [[45]](../../../../docs/READING-LIST.md#ref45): skipping subtrees.

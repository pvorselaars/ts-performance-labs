# L01-02 - Solution

## What the profile shows
Captured with `npm run lab -- profile L01-02 --seconds 4 --cpu-prof` and read from the raw `.cpuprofile` (Node 24.22, V8 13.6):

- **Harness output:** about 600 ms against a budget of about 3 ms. Allocation is about 1 MB, which is within budget. Only the time budget failed.
- **Sampling:** 98.7% of self time (4,627 of 4,686 samples) is in a frame named `RegExp: ^([a-z0-9]+-?)+$`. It has no file and no line, so `npm run lab -- lines` can't attribute it to a source line. Your own functions, `createTags` and `workload`, are noise.
- **Per tag:** timed one at a time, the 20 tags that end in a stray `!` take about 30 ms each; the other 2,980 take well under a microsecond.

## Root cause
The pattern is ambiguous: a run of n letters can be divided between the iterations of the outer `+` in 2^(n-1) ways, because the optional hyphen doesn't force a boundary. For a valid tag the first split tried succeeds, so the cost is linear. For a tag that fails at the very end, the engine has to try every split before it can say no. Each extra letter doubles the work. 24-character tags with a bad last character cost millions of steps each.

This is **catastrophic backtracking**. The failures are rare and the successes are cheap, so the cost is dominated by a handful of inputs. A benchmark on clean data will never show it, and the same pattern could be a denial-of-service vector if the input is user-controlled.

## Fix
Write the same language so every character can be matched in only one way:

```ts
const TAG = /^[a-z0-9]+(?:-[a-z0-9]+)*-?$/;
```

A hyphen is now the only thing that can start a new group, so there is one way to match any string and a failure is discovered in one pass: O(n). Median time drops from about 600 ms to under 1 ms. The checksum is identical, so the accepted language didn't change (leading hyphens, double hyphens and a trailing hyphen are handled as before).

## Take-aways
1. **A flat profile with one regex frame at the top is a pattern problem**, not a loop problem. The frame name is the pattern.
2. **Look at the slow inputs, not the average.** Per-input timing found the 20 bad tags immediately.
3. **Nested quantifiers over the same characters, `(x+)+`, `(x*)*`, `(x|xy)*`, are the smell.** Make sure the alternatives can't match the same text in two ways.
4. Tests on valid data prove nothing about this. Add the near-miss to the test suite.

## Break your own fix
An anchored, unambiguous pattern is only linear if it stays unambiguous. Add an "optional extra" later (say, allow an underscore in the same group) and check again. For untrusted input you can also cap the length before running the regex, or use an engine without backtracking (for example RE2 bindings).

## Go further
- Remove the `!` and make the last character valid instead. Why is the original pattern fast then?
- Lengthen the bad tags by 2 characters (in a scratch copy; the checksum doesn't change). Predict the ratio before you measure it.
- Could you validate this without a regex? Write the hand-rolled loop and compare it.

## Further reading
- [[41]](../../../../docs/READING-LIST.md#ref41): a real outage caused by the same kind of regular expression.
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading "self time" at a glance.

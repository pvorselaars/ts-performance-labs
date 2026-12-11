# S-SER-01: Schema validation - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6):

| Version | Median time | Allocated | `compilations` | `throws` |
|---|---|---|---|---|
| Exercise | about 21.5 ms | about 26 MB | 91,010 | 3,992 |
| Solution | about 7.3 ms | about 4.5 MB | 5 | 0 |

With only one of the two fixes:

| Fix | Median time | Allocated |
|---|---|---|
| Compile once (cached), validation still throws | about 17.6 ms | about 15.5 MB |
| No throwing, still compiles per record | about 15.7 ms | about 23.3 MB |

## Root causes
1. **The schema is compiled for every record.** `compile` builds a closure, and for a pattern a new `RegExp`, per rule and per record. The schema does not change between records. **Fix:** compile the schema once into one checking function (`compileSchema`) and call that for every record. This is what libraries that generate or build validators up front (`zod`, `ajv`, `io-ts` decoders) do, and what they warn you about when you build a schema inside a handler.
2. **Rejection by exception.** A bad record is an expected outcome, not an exceptional one, but here it throws, and creating an `Error` captures a stack trace. One record in five is bad. **Fix:** return the name of the bad field (or a result object) and let the caller count it.

## Take-aways
1. **Build once, run many.** Anything derived only from the schema belongs outside the loop over records.
2. **Do not use exceptions for expected outcomes** in a hot path.
3. **Counters tell the causes apart.** `compilations` and `throws` named the two defects that the profile mixes together.

## Go further
- Generate the checking function as source text with `new Function` (what `ajv` does). What would you measure to know if it pays?
- How much of the remaining 7 ms is `JSON.parse`? Compare with parsing and validating in one pass.
- What does a validator return when the record has several bad fields, and what does that cost?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

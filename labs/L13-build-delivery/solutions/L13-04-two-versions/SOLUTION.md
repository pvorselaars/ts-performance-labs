# L13-04: Two versions - Solution

## What the measurements show
Measured with the build runner (esbuild, minified, splitting on):

| Version | Initial download | Gzipped |
|---|---|---|
| Exercise | 24.0 KB | 4.2 KB |
| Solution | 12.2 KB | 4.0 KB |

`--analyze` on the exercise lists `vendor/currency-1.9/index.ts` (11.9 KB) and `vendor/currency-1.4/index.ts` (11.8 KB) next to each other.

## Root cause
The invoicing feature was written against version 1.4 and the reporting feature against 1.9. A bundler resolves each import to its own file, so it ships both copies, even though the two features use the same two functions and the only difference between the versions is one extra currency row. In a real project the same thing happens when two dependencies each require a different version of a shared package and the package manager installs both.

## The fix
Move the invoicing feature to 1.9 and drop the 1.4 copy. In a real project: align the version ranges, let the package manager deduplicate (`npm dedupe`), or use `overrides`/`resolutions` to force one version. The checksum is the check that the text is the same afterwards.

## What gzip hides
The gzipped size barely moves (4.2 KB against 4.0 KB), because two copies of the same text compress to almost one. The browser still has to **parse and compile** both, and that is what the minified size predicts. That is why the team's size report saw nothing, and why budgets here are on the minified size.

## Take-aways
1. **Read bundle analysis by path, not only by size.** Duplicates look like twins.
2. **Gzip hides duplication from the wire, not from the CPU.**
3. **A lockfile with one entry per name is not the same as one copy per bundle.**

## Go further
- Make the two versions differ in one function the invoicing feature really uses. What would the decision look like?
- Which tool in your package manager shows why two versions were installed?
- Add a third feature on 1.9. What does it cost now?

## Further reading
See the Lab 13 entries of the [reading list](../../../../docs/READING-LIST.md).

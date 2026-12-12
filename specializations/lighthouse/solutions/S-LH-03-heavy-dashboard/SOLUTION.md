# S-LH-03: Heavy dashboard - Solution

## What the measurements show
Measured with Lighthouse 13.8.0 in headless Chrome, throttling off, 1280x800 (`npm run lab -- run S-LH-03`):

| Version | `unusedJsKB` | `kilobytes` |
|---|---|---|
| Exercise | 336.9 | 452.6 |
| Dropping only the 220 KB library | 171.0 | 232.3 |
| Solution (all three dropped) | 0.0 | 1.5 |

Making the three `<script>` tags `defer` and leaving `dashboard.js` as it was does not give a number: the dashboard script runs before the libraries have, the page loses its numbers, and the checksum rejects it. That is the point of the second hint.

## Root cause
The page uses one function from each of three libraries, and each function is a one-liner. The libraries are 220, 90 and 140 KB; the rest of them is code nothing calls, downloaded and parsed on every visit.

## The fix
Don't ship what you can write in a line: the three calls become plain arithmetic and string concatenation, and the three `<script>` tags go. The unused bytes drop to zero because there is nothing left that doesn't run.

## Take-aways
1. **Unused bytes are counted per script, from coverage**, so the number tells you which dependency to look at.
2. **`defer`/`async` change when a script runs, not what you pay for it.** They help the first paint, not the byte budget.
3. **A dependency is a cost per use, not per feature.** Check what you call before you import.

## Go further
- Keep one library for real work and load it only when it is used (a dynamic `import()` or a script inserted on a click). How does the first view's number change, and what happens to the click?
- Use a bundler's tree shaking (Level 13) to cut a library down to what is called. When can't it?
- Where does Lighthouse's unused-JavaScript number mislead (code that runs only on an error path, or after a click)?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

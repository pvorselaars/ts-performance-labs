# L14-03: Catalog browser - Solution

## What the measurements show
Measured with the harness in Chrome 158 (headless), plain ms in the page:

| Version | Median time | `listeners` | `queries` |
|---|---|---|---|
| Exercise | about 572 ms | 500 | 1,000 |
| Solution | about 16 ms | 1 | 2 |

With only part of the fix (everything else fixed):

| Left unfixed | Median time |
|---|---|
| The row-height loop (a read after a write for every card) | about 40 ms |
| The build loop (`innerHTML +=` plus two document-wide lookups per card) | about 548 ms |

## Root causes
1. **The build loop: `grid.innerHTML += card` and a summary after each card.** Each assignment re-serializes and re-parses the whole grid, so the build is quadratic, and the summary does two `querySelectorAll` calls over the whole document for every card. **Fix:** build the whole string once, assign it once, and write the summary once at the end.
2. **The height equalizer: a read after a write.** Reading `offsetHeight` forces a layout, and the next row's write (`minHeight`) invalidates it, so the browser lays the page out once per row of four. **Fix:** read every height first, then write every `minHeight` (the same fix as L10-03). It is the smallest of the three here: about 24 ms.
3. **A listener on every button.** 500 registrations for one behaviour. **Fix:** one listener on the grid and `closest` to find the card.

## Take-aways
1. **Rank before you fix.** The build loop was 95% of the time and the height loop under 5%. A profile tells you the order, and the budget needs all of them.
2. **The counters name the defects the profile blurs together.** `queries` is the summary's lookups, `listeners` is the buttons.
3. **Layout cost is hidden inside a loop that looks innocent.** Look for a read after a write.

## Go further
- Use `ResizeObserver` instead of the loop to keep rows equal when the window is resized. What does it cost?
- The summary could be kept up to date with a counter in the build step instead of querying the DOM. Which is less fragile?
- Make it 5,000 cards. What now matters more than any of the three fixes, and what would you add?

## Further reading
See the Lab 10 entries of the [reading list](../../../../docs/READING-LIST.md).

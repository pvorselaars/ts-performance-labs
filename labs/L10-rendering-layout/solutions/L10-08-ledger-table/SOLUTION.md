# L10-08: Ledger table - Solution

## What the measurements show
Measured with the harness in Chrome 158 (headless), plain ms in the page:

| Version | Median time | `listeners` |
|---|---|---|
| Exercise | about 660 ms | 3,200 |
| Solution | about 1.8 ms | 1 |

With only part of the fix:

| Fix | Median time | `listeners` |
|---|---|---|
| One-shot HTML, a listener on each cell | about 2.4 ms | 3,200 |
| `innerHTML +=` in the loop, one delegated listener | about 664 ms | 1 |

## Root cause
1. **`body.innerHTML += row`.** Reading `innerHTML` serializes everything already in the table body and assigning it parses all of it again and creates every element again, so each new row costs time proportional to the rows before it, and the whole build is quadratic. It also throws away the previous elements, which is why the listeners have to be added afterwards. **Fix:** build the whole string and assign it once (or build the rows into a `DocumentFragment` and append that).
2. **A listener on every cell.** 3,200 closures and 3,200 registrations for one behaviour. Clicks bubble, so one listener on the table body can find the row with `event.target.closest('tr')`. In this page the time saved by that is small (the one-shot build with 3,200 listeners takes about 2.4 ms); it is the memory and the registrations that you avoid, and it is the cheaper way to keep working when rows are added later.

## Take-aways
1. **`innerHTML +=` is a rebuild, not an append.** Use `insertAdjacentHTML`, a fragment, or one assignment.
2. **Delegate events that every item shares.**
3. **Measure the parts separately.** The time budget and the counter each needed their own fix here.

## Go further
- Use `insertAdjacentHTML('beforeend', ...)` in the loop. How does it compare, and why?
- What breaks if a cell contains an element with its own click handler, and how does `closest` help?
- Make it 8,000 rows. Which cost grows with the number of rows, and what would you add (virtual scrolling?) in a real page?

## Further reading
See the Lab 10 entries of the [reading list](../../../../docs/READING-LIST.md).

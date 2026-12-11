# L10-01: Order grid - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, server-side DOM, no layout):

| Version | `domNodes` | `rowsRendered` | Median time | Allocated |
|---|---|---|---|---|
| Exercise | 50,007 | 110,000 | about 2.19 s | about 175 MB |
| Solution | 208 | 440 | about 16 ms | about 4 MB |

## Root cause
The template renders all 10,000 rows (5 elements each). Every scroll step runs a change-detection pass over all of them (`label(o)` is called 10,000 times per tick: 11 passes x 10,000 = 110,000), although the user can see 20.

## The fix
Render a **window**: the 20 visible rows plus a buffer of 10 above and below (40 rows), taken from the full array by scroll position, and a spacer element with the height of the whole list (10,000 x 32 px) so that the scrollbar behaves as before. When the scroll position changes, the window is sliced again and `@for ... track o.id` keeps the rows that stay.

I did not use the Angular CDK's virtual scroll here because it is not installed; it does the same thing with more care (variable heights, scroll events, recycling).

## What this measure leaves out
There is no layout or paint in this test. In a browser, 50,000 elements also cost style calculation and layout, and every change to the page can trigger them again, so the real gap is larger than 2.2 s against 16 ms. I have not measured that.

## Take-aways
1. **The cost of a page is proportional to what is on it, not to what is visible.** Every tick and every layout pass walks all of it.
2. **Count nodes.** `document.getElementsByTagName('*').length` is the cheapest performance measurement there is.
3. **A window needs a spacer.** Without something of the full height, the scrollbar lies.
4. **Check what the user sees.** The checksum is the visible rows, so an off-by-one window fails.

## Go further
- Make the row height variable. What does the window computation need now?
- Add a buffer of 0 and of 100. What do the counters do, and what would a fast scroll look like in a browser?
- Try pagination (50 rows per page) instead. It passes the budgets; what changes for the user, and why does the checksum for this exercise not accept it?

## Further reading
- [[56]](../../../../docs/READING-LIST.md#ref56): DOM size and interactivity.
- [[57]](../../../../docs/READING-LIST.md#ref57): the Lighthouse DOM-size audit.
- [[58]](../../../../docs/READING-LIST.md#ref58): CDK virtual scrolling.

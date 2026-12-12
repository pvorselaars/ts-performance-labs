# S-LH-boss: Product page - Solution

## What the measurements show
Measured with Lighthouse 13.8.0 in headless Chrome, throttling off, 1280x800 (`npm run lab -- run S-LH-boss`):

| Version | `kilobytes` | `renderBlocking` | `unusedJsKB` | `layoutShift` |
|---|---|---|---|---|
| Budget | 250 | 1 | 20 | 0.02 |
| Exercise | 5148.3 | 6 | 210.8 | 0.084 |
| Only the CSS merged, scripts deferred | 5147.9 | 1 | 210.8 | 0.043 |
| Only the images fixed | 428.2 | 6 | 210.8 | 0.042 |
| Only the libraries removed | 4867.7 | 4 | 0.0 | 0.084 |
| Only the notice fixed | 5148.4 | 6 | 210.8 | 0.042 |
| Solution | 147.2 | 1 | 0.0 | 0.002 |

Two things worth noticing. No single fix passes more than one budget, so none of the four can be skipped. And the layout shift has two sources of about the same size (0.042 each) that add up to 0.084: fixing either one alone leaves it above the 0.02 budget, even though 0.042 is under Lighthouse's own "good" line of 0.1.

## Root cause
- The main picture is 1200x750 and the thumbnails 600x400 for boxes of 240x150 and 76x51: 5 MB where about 140 KB would do.
- Three stylesheets and three scripts without `defer` in the `<head>`.
- Two widget libraries (160 and 120 KB) of which the page calls one function each.
- The images have no `width` and `height`, and the delivery notice is inserted at the top, in the flow.

## The fix
Request the images at the sizes they are drawn, with `width`/`height` attributes; merge the stylesheets and `defer` the one script that is left; replace the two library calls by what they did (a constant here; a real page would keep a library only if it used more of it); and make the notice `position: fixed` so it doesn't push the page down.

## Take-aways
1. **Lighthouse's insights are a list of suspects, not a verdict.** The budgets decide what is good enough.
2. **Several small problems of the same kind add up**, and the per-source numbers tell you how many to fix.
3. **Measure each fix alone** before you believe that it did what you meant.

## Go further
- Run the same page through Lighthouse with its default mobile throttling in DevTools. Which of the four numbers is the same, and which isn't?
- Add `srcset` with a 2x image for dense screens. What does the byte budget say, and is that fair?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

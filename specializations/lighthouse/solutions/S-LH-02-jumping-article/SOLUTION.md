# S-LH-02: Jumping article - Solution

## What the measurements show
Measured with Lighthouse 13.8.0 in headless Chrome, throttling off, 1280x800; each number is the worst of 3 audits (`npm run lab -- run S-LH-02`):

| Version | `layoutShift` |
|---|---|
| Exercise | 0.227 |
| Only the image sizes fixed | 0.060 |
| Only the notice fixed | 0.167 |
| Solution (both) | 0.000 |

The budget is 0.05: stricter than the 0.1 that Core Web Vitals call "good", so that the 0.060 left by fixing only the images doesn't pass.

## Root cause
- The two pictures have no `width` and `height`, so until they arrive (150 ms later here) they take no space. When they land, everything below moves down by their height.
- The cookie notice is added to the top of the page, in the flow, 300 ms after load. Everything the reader is already looking at moves down by the notice's height.

## The fix
- Give each image `width` and `height` attributes. With the CSS `height: auto` the browser derives an aspect ratio from them and reserves the space before the file arrives.
- Take the notice out of the flow: `position: fixed` at the bottom of the window. It is still on the page, and nothing moves for it. (Reserving a fixed-height slot for it also works, at the price of an empty bar before it appears.)

## Take-aways
1. **Layout shift is about what moves, not what loads slowly.** The same page loaded instantly would shift just as much if the sizes were unknown.
2. **Reserve space for anything that arrives late**: images, embeds, ads, banners.
3. **New content goes below, or on top of, what the reader is looking at; not in between.**

## Go further
- Replace the attributes with `aspect-ratio` in the CSS. Does the score change?
- Make the notice appear after 3 seconds. Does the audit still see it? (Look at how long Lighthouse observes the page.)
- Put the banner back in the flow but insert it *below* the article. What does the score do, and why?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

# L10-03: Card heights

*Four To A Row*

## Symptom
A catalogue page shows 1,200 product cards, four to a row. A script makes the cards on each row the same height as the tallest card on that row. In headless Chrome on the author's machine the script takes about 160 ms, during which the page cannot respond. The script is short, and every line of it is cheap on its own. Record it in the Chrome Performance panel and look at where the time goes: it is expected to be mostly in *Layout* (purple), not in the script's own code (I have not opened the recording by hand).

## Goal
Keep the exact same page (same checksum: the card heights and the grid height after the script) and pass:

| Budget | Value |
|---|---|
| Median time | 80 ms (plain ms, measured inside headless Chrome) |

## Note
- Edit `workload.ts`, but only `equaliseHeights`: building the cards is the page's own code. Don't edit `spec.ts`.
- This exercise runs in a real browser: you need Chrome or Chromium (on the `PATH`, or set `CHROME_BIN`). Nothing else to install beyond `cd labs-angular && npm ci`.
- Run it with
```
npm run lab -- run L10-03
```
- Add `--page` to also write the page to `.lab/browser/` and print its `file://` URL: open that in Chrome with the Performance panel recording.
- Keep a lab log. Solution: `../../solutions/L10-03-card-heights`, only after you pass.

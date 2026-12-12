# S-LH-02-jumping-article: Jumping article

*The Harbour Gazette*

## Symptom
A reader opens a news article and starts on the first paragraph, and the text jumps down under their eyes, twice: once when the pictures arrive and once, a moment later, when a notice appears. Lighthouse reports a layout shift of about 0.23.

## Goal
The page has to keep saying the same thing (same checksum: the text a visitor reads once the scripts have run) and pass:

| Budget | Value |
|---|---|
| `layoutShift` (Lighthouse's cumulative layout shift, worst of 3 audits) | 0.05 |

Lighthouse's own performance score is not a budget: it changes from run to run on the same page. The numbers above are values it reports that do not.

## Note
- Edit the files under `site/`. Don't edit `spec.ts`.
- Assets with a `/gen/` path are made by the runner: `/gen/img/<name>-<W>x<H>.png` is a PNG of that size (more pixels, more bytes; it arrives after a 150 ms delay, like a real image), and `/gen/lib/<name>-<KB>.js` is a script of about that many KB.
- Setup: Chrome or Chromium, and `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run S-LH-02-jumping-article
```
  Add `--page` to keep the page served so that you can open it in Chrome and run Lighthouse yourself from DevTools.
- Keep a lab log. Solution: `../../solutions/S-LH-02-jumping-article`, only after you pass.

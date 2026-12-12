# S-LH-01-landing-page: Landing page

*Fernhill Coffee Roasters*

## Symptom
The roaster's landing page is a headline, one picture and three small cards, and it needs about 3.7 MB to show them. On the first view the browser shows nothing until a long list of files has come in: Lighthouse lists five resources as render-blocking, and the network panel shows a hero image far larger than the box it is drawn in.

## Goal
The page has to keep saying the same thing (same checksum: the text a visitor reads once the scripts have run) and pass:

| Budget | Value |
|---|---|
| `kilobytes` (everything the page downloads) | 400 |
| `renderBlocking` (resources that hold back the first paint) | 1 |

Lighthouse's own performance score is not a budget: it changes from run to run on the same page. The numbers above are values it reports that do not.

## Note
- Edit the files under `site/`. Don't edit `spec.ts`.
- Assets with a `/gen/` path are made by the runner: `/gen/img/<name>-<W>x<H>.png` is a PNG of that size (more pixels, more bytes; it arrives after a 150 ms delay, like a real image), and `/gen/lib/<name>-<KB>.js` is a script of about that many KB.
- Setup: Chrome or Chromium, and `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run S-LH-01-landing-page
```
  Add `--page` to keep the page served so that you can open it in Chrome and run Lighthouse yourself from DevTools.
- Keep a lab log. Solution: `../../solutions/S-LH-01-landing-page`, only after you pass.

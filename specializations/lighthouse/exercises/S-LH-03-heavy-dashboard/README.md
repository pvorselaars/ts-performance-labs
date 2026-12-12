# S-LH-03-heavy-dashboard: Heavy dashboard

*Depot Ops*

## Symptom
A dashboard shows three numbers and needs about 450 KB of JavaScript to do it. Lighthouse's "unused JavaScript" insight puts roughly three quarters of that on the page as downloaded and never run.

## Goal
The page has to keep saying the same thing (same checksum: the text a visitor reads once the scripts have run) and pass:

| Budget | Value |
|---|---|
| `unusedJsKB` (bytes of JavaScript downloaded but never executed) | 50 |
| `kilobytes` (everything the page downloads) | 100 |

Lighthouse's own performance score is not a budget: it changes from run to run on the same page. The numbers above are values it reports that do not.

## Note
- Edit the files under `site/` (the libraries come from `/gen/lib/`; only a few of their functions are called). Don't edit `spec.ts`.
- Assets with a `/gen/` path are made by the runner: `/gen/img/<name>-<W>x<H>.png` is a PNG of that size (more pixels, more bytes; it arrives after a 150 ms delay, like a real image), and `/gen/lib/<name>-<KB>.js` is a script of about that many KB.
- Setup: Chrome or Chromium, and `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run S-LH-03-heavy-dashboard
```
  Add `--page` to keep the page served so that you can open it in Chrome and run Lighthouse yourself from DevTools.
- Keep a lab log. Solution: `../../solutions/S-LH-03-heavy-dashboard`, only after you pass.

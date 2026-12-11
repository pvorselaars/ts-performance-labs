# L11-01: Search box

*Type-Ahead*

## Symptom
A search box shows up to eight results for what the user typed, and below them a live "stock" figure for the first hit. A user types "item k2", pauses, and then types "item a": 13 keystrokes. The search service logs **13 requests**, one per keystroke, although the user only wanted two answers. After the user leaves the page, 12 live stock streams are still running: the page is gone and its timers are not. The service team asks why the app is hitting them so hard.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 1,800 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 5 MB |
| `requests` (exact) | 4 |
| `openSubscriptions` (exact, after the page is destroyed) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L11-01
```
- Keep a lab log. Solution: `../../solutions/L11-01-search-box`, only after you pass.

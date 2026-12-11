# L12-02: Widget requests

*Dashboard Day*

## Symptom
The page has five widgets (header, sidebar, cart, recommendations, footer). Each one loads what it needs on its own when the page opens: the user, the settings, the feature flags, and then reports a view. The user opens six pages in a row, and the API sees **120 requests**. The backend team points out that 90 of them are the same three GETs, over and over, and that the same three answers could have served all five widgets. The widgets cannot easily be rewritten to share their data: they belong to different teams.

## Goal
Keep the exact same behaviour (same checksum, including every view receipt) and pass:

| Budget | Value |
|---|---|
| Median time | 100 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 8 MB |
| `backendRequests` (exact) | 60 |

## Note
- Edit `workload.ts`: the widgets (`loadWidget`) stay as they are, so the fix goes in the app's interceptors. Don't edit `spec.ts`.
- Every widget reports its view with a POST and receives a receipt of its own. Those must all still reach the server.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L12-02
```
- Keep a lab log. Solution: `../../solutions/L12-02-widget-requests`, only after you pass.

# L12-03: Catalog revalidation

*Daily Catalog*

## Symptom
A kiosk page, rendered by a Node server, polls the product catalog and a small config document once a minute for twelve minutes. The catalog changed twice in that time. The server logs show **24 requests and about 645 kB sent**: every poll downloads the whole catalog (about 54 kB) even when it has not changed, and the config document, which the server marked as good for five minutes, is fetched every minute. The API sends `ETag` and `Cache-Control` headers on both. Nobody reads them.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 100 ms (plain ms: the run is mostly waiting, so it is not scaled to your machine) |
| Median allocated | 10 MB |
| `backendRequests` (exact) | 20 |
| `kilobytesTransferred` (exact) | 250 |

## Note
- Edit `workload.ts`: the fix is on the client, in the app's interceptors. The server (a stand-in) already answers `If-None-Match` with a 304 and no body. Don't edit `spec.ts`.
- The page's clock is the `now` variable (seconds); use it, not `Date.now()`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L12-03
```
- Keep a lab log. Solution: `../../solutions/L12-03-catalog-revalidation`, only after you pass.

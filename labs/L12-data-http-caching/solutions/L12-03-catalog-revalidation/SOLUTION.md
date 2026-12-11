# L12-03: Catalog revalidation - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3):

| Version | `backendRequests` | `kilobytesTransferred` | Median time |
|---|---|---|---|
| Exercise | 24 | about 645 | about 36 ms |
| Solution | 15 | about 161 | about 32 ms |

## Root cause
The client sends every request as if it had never seen the URL before, so it receives full bodies it already has, and asks again for a config document that the server said stays good for 300 seconds.

## The fix
A small cache interceptor for GETs:
1. **Fresh?** If the stored response is still within its `max-age`, answer from the cache without any request.
2. **Stale?** Send the request with `If-None-Match: <stored ETag>`. On `304` return the stored body as a normal 200 (and keep it), on `200` store the new body and its headers.

In the kiosk run, the 12 catalog polls still make 12 requests (`max-age=0` means "always ask"), but only three of them carry a body (the first, and after the two changes); the config document is fetched at minutes 0, 5 and 10 only. 12 + 3 = 15 requests, 3 x about 54 kB = about 161 kB.

## Each half alone
| Version | `backendRequests` | `kilobytesTransferred` |
|---|---|---|
| Honour `max-age` only (no `If-None-Match`) | 15 | 644 |
| Send `If-None-Match` only (ignore `max-age`) | 24 | 162 |
| Both (the solution) | 15 | 161 |

`max-age` is what saves the config requests; `ETag` is what saves the bytes. Neither alone meets both budgets.

## Take-aways
1. **Requests and bytes are different costs**, and the two headers fix different ones.
2. **A 304 is still a request.** It costs a round trip but almost no bytes.
3. **A server-side client has no browser cache.** Whatever the browser does for free, a Node service must do itself.

## Go further
- What happens at the page's clock if the catalog changes while a stored response is still fresh (for the config document, say)? Who is allowed to be stale, and for how long?
- Add `stale-while-revalidate` handling. What does the user see, and when?
- The cache here grows by one entry per URL with no limit. What happens with a URL that includes a query string per user?

## Further reading
- [[53]](../../../../docs/READING-LIST.md#ref53): HTTP caching.
- [[54]](../../../../docs/READING-LIST.md#ref54): `ETag`.
- [[55]](../../../../docs/READING-LIST.md#ref55): `Cache-Control`.

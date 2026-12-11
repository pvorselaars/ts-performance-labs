# L12 Boss: Storefront - Solution

## What the measurements show
Measured with the harness on Node 24.22 (Angular 22.3.3, built without development mode):

| Version | `backendRequests` | `kilobytesTransferred` | `policyParses` | `bodySerializations` |
|---|---|---|---|---|
| Exercise | 144 | 386 | 144 | 144 |
| Solution | 86 | 169 | 1 | 0 |

The median time is about 38 ms for the exercise and 30 ms for the solution: the simulated API answers in 2 ms, so the time is not what this exercise is about.

## Root causes
1. **`policyParses` and `bodySerializations`: the audit step.** It parses the same policy document for every request, clones every response body and serializes the clone to measure it, although the audit log never reads that size. The fix parses the policy once and keeps it, and clones a body only when `logBodies` is on.
2. **`backendRequests`: the same GET asked for by several callers at once.** Four widgets each ask for `/api/user`, `/api/settings` and `/api/flags` in the same moment, 12 requests for 3 answers. An interceptor that shares an in-flight GET (`shareReplay` with `refCount: true`, removed when the request finishes) leaves 3. A POST is never shared: each widget's view event needs its own receipt.
3. **`kilobytesTransferred`: a catalog downloaded again when it has not changed.** The server sends an `ETag` and answers `304` with no body to a request with a matching `If-None-Match`. A small cache interceptor stores the body, honours `max-age` (the configuration needs one request in total) and revalidates the catalog, so only the one version change costs a download.

Measured with only some of the fixes in place (the audit fix is in all three rows):

| Fixes | `backendRequests` | `kilobytesTransferred` |
|---|---|---|
| Audit fix only | 144 | 386 |
| plus the in-flight sharing | 90 | 384 |
| plus the cache instead of the sharing | 140 | 171 |
| All three | 86 | 169 |

Each of the three leaves at least one budget over, so none can be skipped.

## Take-aways
1. **Interceptors are where cross-cutting cost hides.** The audit step ran on every request.
2. **Share what is in flight, cache what is fresh, revalidate what is stale, and never do either to a write.**
3. **Two counters can look alike and be different.** Requests and bytes are separate budgets here because a `304` saves bytes but not a request.

## Go further
- Where in the interceptor chain does the order matter? Move the audit step after the cache and look at what it records.
- Add `stale-while-revalidate` behaviour to the cache. Which counter benefits?
- What would the cache do if the catalog changed while a request was in flight?

## Further reading
See the Lab 12 entries of the [reading list](../../../../docs/READING-LIST.md).

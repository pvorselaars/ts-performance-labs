# Lab 12: data, HTTP & caching

Everything an Angular app asks of a server goes through one door, and through whatever stands in it. The CPU profile is flat; the useful numbers are counts and bytes at the server boundary.

**Skills:** Counting requests and bytes at the server boundary instead of guessing from the code; `Cache-Control` and `ETag`; interceptors.

**Mastery checkpoint:** Given an app that "feels chatty", count the requests one page view makes and say, for each duplicate, whether it may be shared, cached or must stay, in under 10 minutes.

Run one: `npm run lab -- run L12-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 12 reading list](../../docs/READING-LIST.md#level-12-data-http-caching)

## How these exercises run
Install the Angular workspace once with `cd labs-angular && npm ci`, then run an exercise as usual (expect `FAIL`). See [Lab 9](../L09-change-detection/README.md#how-the-angular-labs-run) for how the components are rendered and why the budgets are exact counters.

Here the real `HttpClient` and the real interceptors run, and only the network is replaced by a stand-in server (`labs-angular/src/fake-http.ts`) that counts what reaches it. A page's clock is a plain variable the workload advances, so freshness is exactly repeatable.

A browser has its own HTTP cache; some exercises are about the places where there is none, such as a Node process that calls an API.


## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L12-01-audit-interceptor](exercises/L12-01-audit-interceptor/README.md) | Audit interceptor | [solution](solutions/L12-01-audit-interceptor/SOLUTION.md) |
| [L12-02-widget-requests](exercises/L12-02-widget-requests/README.md) | Widget requests | [solution](solutions/L12-02-widget-requests/SOLUTION.md) |
| [L12-03-catalog-revalidation](exercises/L12-03-catalog-revalidation/README.md) | Catalog revalidation | [solution](solutions/L12-03-catalog-revalidation/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L12-boss-storefront](exercises/L12-boss-storefront/README.md) | Storefront | [solution](solutions/L12-boss-storefront/SOLUTION.md) |

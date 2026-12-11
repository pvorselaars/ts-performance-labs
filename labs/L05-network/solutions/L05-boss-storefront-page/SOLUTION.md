# L05 Boss: storefront page - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profiles show
The CPU profile is idle, so the numbers come from the harness and from the structure of the requests (simulated network: 10 ms round trip, 10 kB/ms, 6 connections). **Three** defects, all from Lab 5:

| # | Defect | Cost | Earlier exercise |
|---|---|---|---|
| F | The 12 fragments are requested one after the other, though each needs only the user id | 12 round trips in a row, about 120 ms per page | [L05-01](../../../L05-network/solutions/L05-01-dashboard-load/SOLUTION.md) |
| L | `getCatalog(category)` returns every product of the category (about 12,000), and the page shows 24 | A response of well over 1 MB: transfer time plus a sort and parse | [L05-02](../../../L05-network/solutions/L05-02-order-list/SOLUTION.md) |
| P | One `getPrice` call per product shown, in series: 24 round trips | About 240 ms per page | [L05-02](../../../L05-network/solutions/L05-02-order-list/SOLUTION.md) |

Harness output before: about 1,031 ms (two pages). After: about 109 ms. The checksum is identical.

## How they overlap
Applying subsets of the fixes (median of warmed runs; budget 250 ms):

| F: fragments in parallel | L: `limit` on catalog | P: one `getPrices` | Median time |
|---|---|---|---|
| | | | 1,008 ms |
| | | x | 550 ms |
| | x | | 769 ms |
| | x | x | **307 ms** |
| x | | | 806 ms |
| x | | x | 349 ms |
| x | x | | 569 ms |
| x | x | x | 106 ms |

- **No single fix gets under the budget**, and no pair does either: the best pair (L and P) is 307 ms. All three are needed, which is the point of the budget.
- **The dependent chain is short**: session, then catalog, then prices (three round trips plus the transfers). Everything else can overlap it. In the fixed version the fragments and the catalog are requested together, so the twelve small requests share the six connections with the catalog request and add almost nothing.
- **Fixing L first looks disappointing** (about 240 ms saved of 1,000), and so does fixing F first, because each only removes one of three stretches of a longer chain.

## Fixes
1. Start all the fragment requests together, and the catalog request alongside them.
2. Pass `PageSize` to `getCatalog` so the server sends only the products shown.
3. Ask for all prices in one call (`getPrices`) once the product ids are known.

## A good post-mortem for this one
> **Storefront page.** *Summary.* A page took ~0.5 s on a quiet network, CPU idle. *Root causes.* A staircase of fragment requests, an over-fetch of the whole category, and 24 serial price requests. *Masking.* Each stretch was only a part of the same long chain, so no single fix reached the target. *Detection.* The network waterfall, not a CPU profile. *Prevention.* A request-count and bytes budget for the page in CI, and reviewing `await` in a loop as a smell.

## Take-aways
1. **A waterfall is a sum.** The fixes only pay off when the whole critical path is shortened.
2. **Bytes and round trips are different costs**: the catalog was a bytes problem, the prices a round-trip problem.
3. **If the API offers a batch or a limit, use it**; if it doesn't, ask for one.

## Go further
- What happens if you remove the limit of 6 connections? Which fix matters less?
- Could the catalog be requested before the session returns? What would you need to know?
- What would the page cost on a 100 ms round trip? Change `RoundTripMs` locally and predict first.

## Further reading
- [[31]](../../../../docs/READING-LIST.md#ref31): latency versus bandwidth: why 24 small requests and one huge one are different problems.
- [[32]](../../../../docs/READING-LIST.md#ref32): HTTP/1.x connection limits.

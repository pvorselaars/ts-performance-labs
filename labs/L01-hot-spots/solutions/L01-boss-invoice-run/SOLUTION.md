# L01 Boss: invoice run - Solution

Read this only after you have passed *and* written your post-mortem.

## What the profile shows
Measured with the harness and a raw `.cpuprofile`, on Node 24.22 (V8 13.6). **Three** defects, all already seen in Lab 1:

| # | Defect | In the profile | Earlier exercise |
|---|---|---|---|
| 1 | The customer for each bill is found with `customers.find(...)`: a linear scan of 16,000 customers per invoice | **31%** of samples on the `find` line | [L01-01](../../../L01-hot-spots/solutions/L01-01-contact-import/SOLUTION.md) |
| 2 | Each invoice is deep-copied with `JSON.parse(JSON.stringify(inv))` so that its `note` can be trimmed | **29%** on the clone line, and about 30 MB of the allocation | [L01-03](../../../L01-hot-spots/solutions/L01-03-config-edits/SOLUTION.md) |
| 3 | The sort comparator calls `netCents` (a rounding loop over every line) twice per comparison | About 20% spread over the rounding loop and the line loop, because `netCents` is inlined into the comparator | [L01-04](../../../L01-hot-spots/solutions/L01-04-price-sort/SOLUTION.md) |

Harness output before: about 320 ms, about 77 MB allocated. After: about 46 ms, about 45 MB (almost all of it the generated data). The checksum is identical.

## How they mask each other
Measured by applying subsets of the fixes (median of 5 warmed runs; time budget 125 ms):

| Lookup | Clone | Sort key | Median time |
|---|---|---|---|
| | | | 312 ms |
| x | | | 243 ms |
| | x | | 262 ms |
| | | x | 222 ms |
| x | x | | 141 ms |
| x | | x | 144 ms |
| | x | x | 195 ms |
| x | x | x | 52 ms |

*The rows were measured in one session and the summary above in another, so the all-fixes configuration reads 52 ms here and about 46 ms above. That is run-to-run noise: compare rows within the table, not against the summary.*

No single fix brings the run under budget, and no pair does either. Each fix on its own looks like a modest improvement (50 to 90 ms), which is exactly why it is easy to stop after one: "I fixed the biggest thing and it got 30% faster" is not the same as "it passes".

## Fixes
1. A `Map` from customer id to customer, built once.
2. Copy only what changes: `{ ...inv, note: inv.note.trim() }`. The lines and history are shared and never modified, so a shallow copy preserves the guarantee that the caller's invoices are untouched.
3. Compute each invoice's net value once, store it next to the invoice, and sort on the stored value (decorate, sort, undecorate). The bill then reuses the stored value instead of computing it again.

## A good post-mortem for this one
> **Month-end invoice run, 20,000 invoices.** *Summary.* The run took ~0.3 s and allocated ~77 MB for data that needs ~45 MB. *Root causes.* (1) Linear customer lookup per invoice. (2) Deep copy by JSON round trip to trim one field. (3) Expensive sort key recomputed per comparison. No single one explained more than a third of the time; each looked reasonable in isolation. *Detection.* A time budget per run on production-sized data; a trend line for the duration against the number of customers. *What I got wrong.* (Typical) "It's the sort": it was the biggest single item at ~20% and not the cause. *Prevention.* A time and an allocation budget in CI, on 16,000 customers and 20,000 invoices.

## Take-aways
1. **A flat profile means several causes.** Read the top four lines, not only the first.
2. **Each defect scales with a different quantity** here: customers, invoices times fields, and invoices times log invoices. That is why they grow at different speeds as the business grows.
3. **A partial fix looks like progress** and can still be far from the goal. Keep the budget in view.

## Go further
- Double the customers (in a scratch copy; the checksum will change). Which version of the three defects grows with it?
- Replace the stored net value with a `Map` keyed by invoice id. Is it faster or slower than storing it next to the invoice, and why?
- Is the shallow copy really needed? What would change if the function simply trimmed the note in the caller's object?

## Further reading
- [[14]](../../../../docs/READING-LIST.md#ref14): flame graphs, and reading a flat profile.
- [[20]](../../../../docs/READING-LIST.md#ref20): asymptotic analysis, for why each defect has a different growth rate.

# Lab 14: Angular production capstones

Real pages fail in several ways at once, and each fix hides the next problem. These capstones combine what earlier labs taught, with no pointers to which defect is where.

**Skills:** Triaging a page with several problems; using counters to separate them; proving behaviour is unchanged with the checksum.

**Mastery checkpoint:** Given a slow Angular page you have never seen, list in 15 minutes what you would measure first, and in what order you would fix what you find.

Run one: `npm run lab -- run L14-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

## How these exercises run
Install the Angular workspace once with `cd labs-angular && npm ci`, then run an exercise as usual (expect `FAIL`). L14-03 runs in headless Chrome instead (see [Lab 10](../L10-rendering-layout/README.md#how-these-exercises-run)). See [Lab 9](../L09-change-detection/README.md#how-the-angular-labs-run) for how the components are rendered and why the budgets are exact counters.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L14-01-support-console](exercises/L14-01-support-console/README.md) | Support console | [solution](solutions/L14-01-support-console/SOLUTION.md) |
| [L14-02-order-wall](exercises/L14-02-order-wall/README.md) | Order wall | [solution](solutions/L14-02-order-wall/SOLUTION.md) |
| [L14-03-catalog-browser](exercises/L14-03-catalog-browser/README.md) | Catalog browser (headless Chrome) | [solution](solutions/L14-03-catalog-browser/SOLUTION.md) |

The Lab 13 boss ([launch page](../L13-build-delivery/exercises/L13-boss-launch-page/README.md)) is the build-and-delivery capstone.

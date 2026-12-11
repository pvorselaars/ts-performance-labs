# Lab 11: RxJS & state

A stream is code that runs for every subscriber, for every emission, and until somebody unsubscribes. The CPU profile of such an app is flat; you have to count.

**Skills:** Counting requests, emissions and live subscriptions with a small wrapper and a counter; choosing between the RxJS operators.

**Mastery checkpoint:** Given a component with an unfamiliar stream pipeline, work out in under 10 minutes how many requests one user action makes and whether anything is still subscribed after the component is destroyed.

Run one: `npm run lab -- run L11-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 11 reading list](../../docs/READING-LIST.md#level-11-rxjs-state)

## How these exercises run
Install the Angular workspace once with `cd labs-angular && npm ci`, then run an exercise as usual (expect `FAIL`). See [Lab 9](../L09-change-detection/README.md#how-the-angular-labs-run) for how the components are rendered and why the budgets are exact counters.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L11-01-search-box](exercises/L11-01-search-box/README.md) | Search box | [solution](solutions/L11-01-search-box/SOLUTION.md) |
| [L11-02-order-page](exercises/L11-02-order-page/README.md) | Order page | [solution](solutions/L11-02-order-page/SOLUTION.md) |
| [L11-03-price-board](exercises/L11-03-price-board/README.md) | Price board | [solution](solutions/L11-03-price-board/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L11-boss-trading-desk](exercises/L11-boss-trading-desk/README.md) | Trading desk | [solution](solutions/L11-boss-trading-desk/SOLUTION.md) |

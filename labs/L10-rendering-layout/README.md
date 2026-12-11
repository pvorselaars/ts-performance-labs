# Lab 10: Angular rendering & forms

Every interaction pays for the DOM that already exists, and a form pays for every control it holds. The profile is flat and the code reads like ordinary Angular.

**Skills:** Counting DOM nodes and per-field work; the Performance panel in a real browser; reading what one keystroke costs.

**Mastery checkpoint:** Given a screen that feels slow while scrolling or typing, measure how many DOM nodes it has and how much work one keystroke does, in under 10 minutes.

Run one: `npm run lab -- run L10-01` (expect `FAIL`), work it as described in the [top-level README](../../README.md), and only then open the solution.

**Further reading:** [Lab 10 reading list](../../docs/READING-LIST.md#level-10-angular-rendering-forms)

## How these exercises run
Same setup as the other Angular labs: `cd labs-angular && npm ci` once; see [Lab 9](../L09-change-detection/README.md#how-the-angular-labs-run). Most exercises render the page under Node with a server-side DOM, so the counters are exact and there is no layout, paint or scrolling. L10-03 and L10-08 run in a real browser: it needs Chrome or Chromium (found on the `PATH`, or set `CHROME_BIN`) and measures time inside the page, so layout is included. Browser times are plain ms and noisier than counters. Add `--page` to write the page to `.lab/browser/` and open it in Chrome yourself.

## Exercises
| Exercise | Scenario | Spoiler |
|---|---|---|
| [L10-01-order-grid](exercises/L10-01-order-grid/README.md) | Order grid | [solution](solutions/L10-01-order-grid/SOLUTION.md) |
| [L10-02-invoice-form](exercises/L10-02-invoice-form/README.md) | Invoice form | [solution](solutions/L10-02-invoice-form/SOLUTION.md) |
| [L10-03-card-heights](exercises/L10-03-card-heights/README.md) | Card heights | [solution](solutions/L10-03-card-heights/SOLUTION.md) |
| [L10-04-signup-validators](exercises/L10-04-signup-validators/README.md) | Signup validators | [solution](solutions/L10-04-signup-validators/SOLUTION.md) |
| [L10-05-survey-tree](exercises/L10-05-survey-tree/README.md) | Survey tree | [solution](solutions/L10-05-survey-tree/SOLUTION.md) |
| [L10-06-booking-rules](exercises/L10-06-booking-rules/README.md) | Booking rules | [solution](solutions/L10-06-booking-rules/SOLUTION.md) |
| [L10-07-address-lookup](exercises/L10-07-address-lookup/README.md) | Address lookup | [solution](solutions/L10-07-address-lookup/SOLUTION.md) |
| [L10-08-ledger-table](exercises/L10-08-ledger-table/README.md) | Ledger table | [solution](solutions/L10-08-ledger-table/SOLUTION.md) |
| [L10-09-import-preview](exercises/L10-09-import-preview/README.md) | Import preview | [solution](solutions/L10-09-import-preview/SOLUTION.md) |

## Final boss fight
A disguised combination of this lab's forms defects: no per-defect hints. Do it last.

| Exercise | Scenario | Spoiler |
|---|---|---|
| [L10-boss-onboarding](exercises/L10-boss-onboarding/README.md) | Onboarding | [solution](solutions/L10-boss-onboarding/SOLUTION.md) |

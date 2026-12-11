# L10 Boss: Onboarding

*New Customer*

## Symptom
The signup page of a subscription product validates its details, prices the chosen plan and looks up the address for the postcode, all in one form. In a session with 60 edits and four postcodes typed one character at a time, the validators ran 925 times, the draft was saved 171 times and the price fields were recalculated 87 times. The address service got 24 requests for four addresses, and 20 of the answers arrived for a postcode the customer had already typed over. A run takes about 200 ms, most of it waiting for the service.

There are no pointers beyond this: use what you have learned in Lab 10.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| `validatorCalls` (exact) | 150 |
| `autosaves` (exact) | 110 |
| `recalculations` (exact) | 40 |
| `backendRequests` (exact) | 8 |
| `staleResponses` (exact) | 0 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- The checksum covers the validation messages, the price line, the saved draft and the address shown, so a fix that leaves any of them out of date does not count.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-boss
```
- Keep a lab log. Solution: `../../solutions/L10-boss-onboarding`, only after you pass.

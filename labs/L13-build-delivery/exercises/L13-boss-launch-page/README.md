# L13 Boss: Launch page

*First Visit*

## Symptom
The launch page of the product (a home page, a billing page for account owners, and an analytics page for staff) downloads **123.7 KB** of minified JavaScript before it shows anything, and the first visit on a mobile connection is slow. The home page itself is two components and a greeting. The team's size dashboard reports gzipped size, 36 KB, and calls it acceptable.

There are no pointers beyond this: use what you have learned in Lab 13.

## Goal
Keep the exact same behaviour (same checksum: all three pages render the same text) and pass:

| Budget | Value |
|---|---|
| `initialKB` (minified, not gzipped) | 40 |

## Note
- Edit any file in `features/`, `ui/` and `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L13-boss
npm run lab -- run L13-boss --analyze
```
- Keep a lab log. Solution: `../../solutions/L13-boss-launch-page`, only after you pass.

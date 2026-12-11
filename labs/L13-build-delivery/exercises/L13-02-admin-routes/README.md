# L13-02: Admin routes

*Staff Only*

## Symptom
The app has four pages: home, settings, reports and an admin area. Every user downloads **93.5 KB** of minified JavaScript up front. Admin is opened by a handful of staff, reports by about one user in five, and everybody opens home. The admin page brings a utility library of its own and the reports page another one. The home page itself is a one-line function.

## Goal
Keep the exact same behaviour (same checksum: all four pages still render, in the same order) and pass:

| Budget | Value |
|---|---|
| `initialKB` (minified, not gzipped) | 5 |

## Note
- Edit `workload.ts` (the router). Don't edit the files in `pages/` and don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L13-02
npm run lab -- run L13-02 --analyze
```
- Keep a lab log. Solution: `../../solutions/L13-02-admin-routes`, only after you pass.

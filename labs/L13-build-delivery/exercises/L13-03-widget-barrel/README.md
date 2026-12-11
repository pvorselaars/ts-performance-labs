# L13-03: Widget barrel

*Two Of Twenty*

## Symptom
The shared widget library has twenty widgets. The login page uses two widgets. Its initial download is **53 KB** of minified JavaScript, about ten times what two widgets weigh. Nobody on the team is sure which of the other eighteen are in there or why. Gzipped it is only 4.3 KB, so the team's size dashboard, which looks at gzipped sizes, does not flag it.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| `initialKB` (minified, not gzipped) | 12 |

## Note
- Edit `workload.ts` and, if you want, the files in `widgets/`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L13-03
npm run lab -- run L13-03 --analyze
```
- Keep a lab log. Solution: `../../solutions/L13-03-widget-barrel`, only after you pass.

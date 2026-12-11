# L13-04: Two versions

*Same Name, Twice*

## Symptom
The shop's invoicing and reporting pages both format amounts with the same currency library, and the app ships **24.0 KB** of minified JavaScript (4.2 KB gzipped) before the first page. The library on its own is about half of that. The team's size report, which goes by gzipped size, shows nothing worth a ticket, and the lockfile only lists one library with that name.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| `initialKB` (minified, not gzipped) | 16 |

## Note
- Edit any file in `features/`, `vendor/` and `workload.ts`. Don't edit `spec.ts`. (`vendor/` stands in for packages in `node_modules`: treat a change in it as a change of which version you depend on.)
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L13-04
npm run lab -- run L13-04 --analyze     # what the initial download is made of
```
- Keep a lab log. Solution: `../../solutions/L13-04-two-versions`, only after you pass.

# L10-09: Import preview

*Frozen Tab*

## Symptom
A back-office page lets a clerk pick a 40,000-line file and shows a preview of the first 100 entries and the total. While the file is being read the page does not react to anything: no click, no scroll, no spinner animation. The harness shows a single event-loop stall of about 53 ms in this test and the same data in a real browser is much worse, because real files are longer. The whole read takes under 100 ms, and the clerks say it "feels like a crash".

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 100 ref-ms |
| Longest event-loop stall | 15 ref-ms |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- The preview and the total must still cover all 40,000 lines: the checksum is of the final text on screen.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L10-09
```
- Keep a lab log. Solution: `../../solutions/L10-09-import-preview`, only after you pass.

# S-OBS-01-metric-labels: Metric labels

*Telemetry Bill*

## Symptom
A service handles 30,000 requests and its metrics are scraped every 2,000 requests. The metrics scraper's bill is the reason this was opened: one scrape lists thousands of series instead of the dozen the dashboard uses. Over the run the scrape renders 155,226 series lines, the service builds a debug message for all 30,000 requests although it only logs at `info`, and a run takes about 106 ms and allocates about 134 MB. The dashboard only ever shows a total per route.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 60 ref-ms |
| Median allocated | 60 MB |
| `debugBuilds` (exact) | 0 |
| `seriesExported` (exact) | 500 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-OBS-01-metric-labels
```
- Keep a lab log. Solution: `../../solutions/S-OBS-01-metric-labels`, only after you pass.

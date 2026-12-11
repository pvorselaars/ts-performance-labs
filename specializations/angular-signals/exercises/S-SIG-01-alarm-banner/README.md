# S-SIG-01-alarm-banner: Alarm banner

*All Clear*

## Symptom
A plant board shows a banner with the sensors that are over their limit, and tells a pager service when alarms are active. Every second all 200 sensors report, but the set of alarms changes only twice in a minute (at second 20 and at second 45). Over 60 seconds the banner's text was built 61 times and the pager service was told about alarms 31 times, once for every second on which an alarm was active. The pager's owner complains about the noise.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| `bannerFormats` (exact) | 10 |
| `notifications` (exact) | 3 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-SIG-01-alarm-banner
```
- Keep a lab log. Solution: `../../solutions/S-SIG-01-alarm-banner`, only after you pass.

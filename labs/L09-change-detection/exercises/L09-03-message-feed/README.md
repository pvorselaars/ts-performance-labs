# L09-03: Message feed

*Newest First*

## Symptom
A support screen shows the 200 latest chat messages, newest at the top. When a new message arrives, the whole list is rendered again: for 60 arrivals the app formats the time of a message 12,200 times, although only 60 messages are new, and a run takes about 360 ms. The messages are `OnPush` components that receive an unchanged message object, so nothing should need to be done for the old ones.

## Goal
Keep the exact same page (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 55 ref-ms |
| Median allocated | 11 MB |
| `renders` (exact) | 600 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Setup: `cd labs-angular && npm ci` once. Run it with
```
npm run lab -- run L09-03
```
- Keep a lab log. Solution: `../../solutions/L09-03-message-feed`, only after you pass.

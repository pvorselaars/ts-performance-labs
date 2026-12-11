# S-WS-01-slow-consumers: Slow consumers

*Price Feed*

## Symptom
A price feed pushes 400 updates of about 1 KB to 300 connected clients; one client in five is on a poor connection and receives only a trickle. A run takes about 158 ms and allocates about 110 MB, and the server serialized the update 120,000 times for 400 updates. At the busiest moment 14.5 MB were waiting in the send buffers, and the slow clients' buffers kept growing for the whole run. The sockets here are a stand-in for WebSockets: `send` queues the bytes, the network drains a number of bytes per tick, and `bufferedAmount` says what is still queued.

## Goal
Keep the exact same behaviour (same checksum) and pass:

| Budget | Value |
|---|---|
| Median time | 40 ref-ms |
| Median allocated | 50 MB |
| `serializations` (exact) | 1,000 |
| `peakBufferedKB` (exact) | 2,000 |

## Note
- Edit `workload.ts`. Don't edit `spec.ts`.
- Run it with
```
npm run lab -- run S-WS-01-slow-consumers
```
- Keep a lab log. Solution: `../../solutions/S-WS-01-slow-consumers`, only after you pass.

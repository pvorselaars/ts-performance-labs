# S-RPC-01: Session per call - Solution

## What the measurements show
Measured with the harness on Node 24.22 (V8 13.6); the time is plain ms on a loopback connection (a real network makes the difference larger):

| Version | Median time | `sessions` |
|---|---|---|
| Exercise | about 32.6 ms | 150 |
| Solution | about 7.3 ms | 1 |

## Root cause
`fetchPrice` opens a new HTTP/2 session for each request and closes it afterwards. HTTP/2 is built so that many requests share one connection, each as its own stream, and everything that makes it cheaper than HTTP/1.1 is lost when every request starts from nothing: a new socket, a new settings exchange, and a fresh HPACK table, so the headers that are the same on every request are sent in full every time. Over TLS and a real network, the handshakes make it much worse than here.

## The fix
Open one session per service and keep it (`PriceClient`). All 150 requests become streams on it, ten at a time, and the session is closed once at the end. In a real client, a session also needs reconnection when the server closes it and a limit on concurrent streams (the server announces it in its settings).

## Take-aways
1. **Count connections, not only requests.** A request cost that looks like latency is often connection set-up.
2. **Multiplexing needs a long-lived connection** to pay off, and so does header compression.
3. **A client that holds a connection owns its life cycle**: close it, replace it when it breaks, and bound the number of streams.

## Go further
- Set `maxConcurrentStreams: 4` in the server settings. What happens to the time, and where do the other requests wait?
- Add a 2 KB cookie header to every request and compare the bytes sent with one session and with 150 (the `bytesRead` of the server's sockets).
- How would a gRPC channel behave here? What does a unary call, a server stream and a bidirectional stream each need to stay open?

## Further reading
See the [reading list](../../../../docs/READING-LIST.md).

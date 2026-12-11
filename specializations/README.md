# Specializations

Optional side tracks that branch off the core levels. None is needed to finish Levels 0 to 14. Each track lives in its own folder with the same layout as a lab (`exercises/<id>/`, `solutions/<id>/`), is run and gated the same way (`npm run lab -- run S-OBS-01`, `npm run gate -- S-`), and starts with one exercise so far.

| Track | Prerequisite | Exercise | Scenario | Spoiler |
|---|---|---|---|---|
| Observability | L8, L13 | [S-OBS-01-metric-labels](observability/exercises/S-OBS-01-metric-labels/README.md) | Telemetry bill | [solution](observability/solutions/S-OBS-01-metric-labels/SOLUTION.md) |
| Serialization & wire formats | L2, L5 | [S-SER-01-schema-validation](serialization/exercises/S-SER-01-schema-validation/README.md) | Bad rows | [solution](serialization/solutions/S-SER-01-schema-validation/SOLUTION.md) |
| Systems design patterns | L4, L12 | [S-PAT-01-limiter-and-idempotency](systems-patterns/exercises/S-PAT-01-limiter-and-idempotency/README.md) | Fair use | [solution](systems-patterns/solutions/S-PAT-01-limiter-and-idempotency/SOLUTION.md) |
| Messaging & background work | L4, L5 | [S-MSG-01-consumer-batches](messaging/exercises/S-MSG-01-consumer-batches/README.md) | Backlog | [solution](messaging/solutions/S-MSG-01-consumer-batches/SOLUTION.md) |
| Startup, cold start & bundling | L6, L13 | [S-BOOT-01-eager-registry](startup/exercises/S-BOOT-01-eager-registry/README.md) | Cold start | [solution](startup/solutions/S-BOOT-01-eager-registry/SOLUTION.md) |
| WebSockets & real-time | L5, L11 | [S-WS-01-slow-consumers](realtime/exercises/S-WS-01-slow-consumers/README.md) | Price feed | [solution](realtime/solutions/S-WS-01-slow-consumers/SOLUTION.md) |
| gRPC & HTTP/2-3 | L5 | [S-RPC-01-session-per-call](rpc/exercises/S-RPC-01-session-per-call/README.md) | Basket prices | [solution](rpc/solutions/S-RPC-01-session-per-call/SOLUTION.md) |
| Signals & reactivity migration (Angular) | L9, L11 | [S-SIG-01-alarm-banner](angular-signals/exercises/S-SIG-01-alarm-banner/README.md) | All clear | [solution](angular-signals/solutions/S-SIG-01-alarm-banner/SOLUTION.md) |

The Angular track needs the Angular workspace (`cd labs-angular && npm ci`, see [Lab 9](../labs/L09-change-detection/README.md#how-the-angular-labs-run)). The others need only Node.

Not started yet: SSR & hydration, micro frontends, PWA & offline caching (see the [ROADMAP](../ROADMAP.md#specializations)).

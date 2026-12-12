import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Request {
  route: string;
  userId: number;
  status: number;
  ms: number;
  body: { items: number[]; note: string };
}

// ---- A tiny logger: nothing is written below the configured level.
const LogLevel = 'info' as 'debug' | 'info';
let debugBuilds = 0;
const sink: string[] = [];
const logger = {
  isDebug(): boolean {
    return LogLevel === 'debug';
  },
  debug(message: string): void {
    if (LogLevel === 'debug') sink.push(message);
  },
  info(message: string): void {
    sink.push(message);
  },
};

// ---- A tiny metrics registry: a counter per label set, rendered in the text format a scraper reads.
const counters = new Map<string, number>();
let seriesExported = 0;
function inc(name: string, labels: Record<string, string | number>): void {
  const key = `${name}{${Object.entries(labels)
    .map(([k, v]) => `${k}="${v}"`)
    .join(',')}}`;
  counters.set(key, (counters.get(key) ?? 0) + 1);
}
function scrape(): string[] {
  const lines = [...counters].map(([series, value]) => `${series} ${value}`).sort();
  seriesExported += lines.length;
  return lines;
}

function handle(req: Request): void {
  if (logger.isDebug()) {
    debugBuilds++;
    logger.debug(`request ${req.route} user=${req.userId} ${JSON.stringify(req.body)}`);
  }
  inc('http_requests_total', { route: req.route, status: req.status }); // a label has a handful of values, never one per user
  if (req.status >= 500) logger.info(`error ${req.status} on ${req.route}`);
}

function createRequests(count: number): Request[] {
  const next = createRng(42);
  const routes = ['/orders', '/items', '/users', '/search'];
  return Array.from({ length: count }, () => ({
    route: routes[next(routes.length)]!,
    userId: next(5_000),
    status: next(50) === 0 ? 500 : 200,
    ms: 1 + next(200),
    body: { items: Array.from({ length: 12 }, () => next(1_000)), note: `note-${next(100_000)}` },
  }));
}

// A service handles 30,000 requests; its metrics are scraped every 2,000 requests. The dashboard sums the counters per route.
export function workload(): number {
  counters.clear();
  sink.length = 0;
  seriesExported = 0;
  debugBuilds = 0;
  const requests = createRequests(30_000);
  const perRoute = new Map<string, number>();
  for (let i = 0; i < requests.length; i++) {
    handle(requests[i]!);
    if ((i + 1) % 2_000 === 0) {
      perRoute.clear();
      for (const line of scrape()) {
        const route = /route="([^"]+)"/.exec(line)![1]!;
        perRoute.set(route, (perRoute.get(route) ?? 0) + Number(line.slice(line.lastIndexOf(' ') + 1)));
      }
    }
  }
  return (
    hash32(
      [...perRoute]
        .sort()
        .map(([r, n]) => `${r}:${n}`)
        .join('|') + sink.length,
    ) >>> 0
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { debugBuilds, seriesExported };
}

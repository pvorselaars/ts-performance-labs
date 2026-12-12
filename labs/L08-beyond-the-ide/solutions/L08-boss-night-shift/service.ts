import { createServer, type Server } from 'node:http';
import { createRng } from '../../../../src/harness-node/lab.ts';

// A small internal service: a settings export, a product search and a session log.
function createConfig(): Record<string, unknown> {
  const next = createRng(5);
  const config: Record<string, unknown> = {};
  for (let s = 0; s < 600; s++) {
    config[`section-${s}`] = {
      enabled: next(2) === 1,
      limits: Array.from({ length: 40 }, () => next(1_000)),
      label: `Section ${next(10_000)} (${'x'.repeat(40)})`,
    };
  }
  return config;
}
const CONFIG = createConfig();

/** Search queries are limited to words and single spaces. */
const QUERY_SHAPE = /^(?:\w+\s)*\w*$/;

/** Who asked for what, kept for the audit. */
const sessions = new Map<number, { path: string; trail: string[] }>();
let sessionCount = 0;

export function createService(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://service.test');
    const send = (body: string) => {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(body);
    };

    if (url.pathname === '/export') {
      // The caller gets the settings, stamped with the request number.
      const copy: Record<string, unknown> = { ...CONFIG, requested: Number(url.searchParams.get('n')) };
      send(`${Object.keys(copy).length}:${copy.requested}`);
    } else if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      send(QUERY_SHAPE.test(q) ? `ok:${q.length}` : `rejected:${q.length}`);
    } else if (url.pathname === '/session') {
      const id = ++sessionCount;
      const entry = { path: url.pathname, trail: Array.from({ length: 2_000 }, (_, i) => `step-${id}-${i}`) };
      sessions.set(id, entry);
      res.on('close', () => sessions.delete(id)); // the audit keeps a session only while it is open
      send(`session ok`);
    } else {
      res.writeHead(404).end();
    }
  });
}

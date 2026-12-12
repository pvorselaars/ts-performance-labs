import { createServer, type Server } from 'node:http';
import { pbkdf2 } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { createRng } from '../../../../src/harness-node/lab.ts';

// A small internal service: sign-in, an event feed and a customer report.
const bus = new EventEmitter();
bus.setMaxListeners(0); // (silences the warning Node would otherwise print)

function createCustomers(count: number): string[] {
  const next = createRng(11);
  const names: string[] = [];
  for (let i = 0; i < count; i++)
    names.push(
      `${['Anna', 'Émile', 'Zoë', 'Åsa', 'Bram', 'Çelik', 'Dirk', 'Éva'][next(8)]} ${['de Vries', 'Jansen', 'Øvergaard', 'Müller', 'Bakker'][next(5)]} ${next(10_000)}`,
    );
  return names;
}
const CUSTOMERS = createCustomers(3_000);
const collator = new Intl.Collator();

function snapshot(): { id: number; label: string }[] {
  return Array.from({ length: 2_000 }, (_, i) => ({ id: i, label: `event-${i}` }));
}

export function createService(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://service.test');
    const send = (body: string) => {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(body);
    };

    if (url.pathname === '/login') {
      const user = url.searchParams.get('user') ?? '';
      pbkdf2(user, 'static-salt', 50_000, 16, 'sha256', (err, key) => {
        // runs on the libuv thread pool
        if (err) {
          res.writeHead(500).end();
          return;
        }
        send(key.toString('hex'));
      });
    } else if (url.pathname === '/events') {
      const events = snapshot();
      const onTick = () => events.length; // notified when the feed ticks
      bus.on('tick', onTick);
      res.on('close', () => bus.off('tick', onTick)); // and forgotten when the request is over
      send(`subscribed to ${events.length} events`);
    } else if (url.pathname === '/report') {
      // One entry per distinct customer name, then sorted for display.
      const sorted = [...new Set(CUSTOMERS)].sort(collator.compare);
      send(`${sorted.length}:${sorted[0]}:${sorted[sorted.length - 1]}`);
    } else {
      res.writeHead(404).end();
    }
  });
}

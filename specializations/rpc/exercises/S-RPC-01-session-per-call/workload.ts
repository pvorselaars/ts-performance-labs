import { connect, createServer, type ClientHttp2Session } from 'node:http2';
import type { AddressInfo } from 'node:net';
import { hash32 } from '../../../../src/harness-node/lab.ts';

let sessions = 0;
let requestsServed = 0;

/** The price service: one small JSON answer per request (an HTTP/2 server, in this process). */
async function startServer(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = createServer();
  server.on('session', () => {
    sessions++;
  });
  server.on('stream', (stream, headers) => {
    requestsServed++;
    const id = Number(String(headers[':path']).split('/').pop());
    stream.respond({ ':status': 200, 'content-type': 'application/json' });
    stream.end(JSON.stringify({ id, price: hash32(`price-${id}`) % 100_000 }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}

/** One request on a session; resolves with the body text. */
function get(session: ClientHttp2Session, path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = session.request({ ':path': path });
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk: string) => {
      body += chunk;
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
    req.end();
  });
}

/** The client of the service: fetches the price of one item. */
async function fetchPrice(url: string, id: number): Promise<string> {
  const session = connect(url);
  try {
    return await get(session, `/price/${id}`);
  } finally {
    session.close();
  }
}

// A basket page asks for the price of 150 items, ten at a time.
export async function workload(): Promise<number> {
  sessions = 0;
  requestsServed = 0;
  const server = await startServer();
  try {
    const bodies: string[] = [];
    for (let first = 0; first < 150; first += 10) {
      bodies.push(...(await Promise.all(Array.from({ length: 10 }, (_, i) => fetchPrice(server.url, first + i)))));
    }
    return hash32(bodies.join('|')) >>> 0;
  } finally {
    await server.close();
  }
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { sessions, requestsServed };
}

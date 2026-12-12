import type { AddressInfo } from 'node:net';
import { hash32 } from '../../../../src/harness-node/lab.ts';
import { createService } from './service.ts';

// The driver: starts the service on a free port and sends it a mixed batch of traffic. Not part of the exercise; the service is.
async function inBatches<T>(
  items: string[],
  concurrency: number,
  fetchOne: (path: string) => Promise<T>,
): Promise<T[]> {
  const out: T[] = new Array(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const i = next++;
      out[i] = await fetchOne(items[i]!);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return out;
}

export async function workload(): Promise<number> {
  const server = createService();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const get = async (path: string) => (await fetch(base + path)).text();

  const exports = Array.from({ length: 100 }, (_, i) => `/export?n=${i}`);
  const searches = Array.from(
    { length: 24 },
    (_, i) => `/search?q=${'a'.repeat(20 + (i % 4) * 2)}${i % 2 === 0 ? '!' : ''}`,
  );
  const sessions = Array.from({ length: 200 }, (_, i) => `/session?id=${i}`);
  const bodies = [
    ...(await inBatches(exports, 4, get)),
    ...(await inBatches(searches, 4, get)),
    ...(await inBatches(sessions, 8, get)),
  ];

  server.closeAllConnections();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return hash32(bodies.join('|')) >>> 0;
}

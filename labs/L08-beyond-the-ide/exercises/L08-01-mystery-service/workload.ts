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
      out[i] = await fetchOne(items[i]);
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

  const logins = Array.from({ length: 30 }, (_, i) => `/login?user=user${i}`);
  const events = Array.from({ length: 200 }, (_, i) => `/events?id=${i}`);
  const reports = Array.from({ length: 30 }, (_, i) => `/report?n=${i}`);
  const bodies = [
    ...(await inBatches(logins, 4, get)),
    ...(await inBatches(events, 8, get)),
    ...(await inBatches(reports, 4, get)),
  ];

  server.closeAllConnections();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return hash32(bodies.join('|')) >>> 0;
}

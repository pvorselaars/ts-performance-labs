import { setTimeout as sleep } from 'node:timers/promises';
import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Order {
  id: number;
  customer: string;
  status: string;
  totalCents: number;
  placedAt: number;
  lines: { sku: string; qty: number }[];
}

// ---- A stand-in server and link. You may call it with these URLs; do not change it.
//   GET /orders                      every order, newest first
//   GET /orders?limit=N&offset=M     N orders starting at position M, newest first
// The link has a 10 ms round trip and carries 10 MB per second.
const RoundTripMs = 10;
const BytesPerMs = 10_000;

function createOrders(count: number): Order[] {
  const next = createRng(42);
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    const lines = Array.from({ length: next(4) + 1 }, () => ({ sku: `SKU-${next(5_000)}`, qty: next(9) + 1 }));
    orders.push({
      id: i + 1,
      customer: `Customer ${next(2_000)}`,
      status: ['new', 'paid', 'shipped', 'closed'][next(4)],
      totalCents: next(500_000),
      placedAt: 1_700_000_000 + i * 60,
      lines,
    });
  }
  return orders.reverse();
}
const ORDERS = createOrders(20_000);

export async function get(url: string): Promise<string> {
  const query = new URL(url, 'http://shop.test').searchParams;
  const limit = query.has('limit') ? Number(query.get('limit')) : ORDERS.length;
  const offset = Number(query.get('offset') ?? 0);
  const body = JSON.stringify(ORDERS.slice(offset, offset + limit));
  await sleep(RoundTripMs + body.length / BytesPerMs);
  return body;
}

// ---- The page. It shows 25 orders at a time.
const PageSize = 25;

export async function loadPage(page: number): Promise<Order[]> {
  const all = JSON.parse(await get('/orders')) as Order[];
  return all.slice(page * PageSize, (page + 1) * PageSize);
}

export async function workload(): Promise<number> {
  let checksum = 0;
  let shown = 0;
  for (const page of [0, 1, 2, 3]) {
    for (const order of await loadPage(page)) {
      checksum = (checksum * 31 + order.id + order.totalCents + order.lines.length) % 1_000_000_007;
      shown++;
    }
  }
  return checksum * 1_000_003 + shown;
}

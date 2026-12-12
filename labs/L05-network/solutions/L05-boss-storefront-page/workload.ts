import { setTimeout as sleep } from 'node:timers/promises';
import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Product {
  id: number;
  name: string;
  category: number;
  rank: number;
}
export interface Page {
  userId: number;
  fragments: Record<string, unknown>;
  products: (Product & { priceCents: number })[];
}

// ---- A stand-in network and shop server. Every request costs a round trip plus the time to carry its body; like HTTP/1.1
// in a browser, at most 6 requests are in flight at once. Do not change this part; use any call in `api`.
const RoundTripMs = 10;
const BytesPerMs = 10_000;
const MaxConnections = 6;
let active = 0;
const waiting: Array<() => void> = [];

async function request(produce: () => string): Promise<string> {
  if (active >= MaxConnections) await new Promise<void>((resolve) => waiting.push(resolve));
  active++;
  try {
    const body = produce();
    await sleep(RoundTripMs + body.length / BytesPerMs);
    return body;
  } finally {
    active--;
    waiting.shift()?.();
  }
}

function createProducts(count: number): Product[] {
  const next = createRng(42);
  const products: Product[] = [];
  for (let i = 0; i < count; i++)
    products.push({
      id: i + 1,
      name: `Product ${next(100_000)} with a reasonably descriptive name`,
      category: next(4),
      rank: next(1_000_000),
    });
  return products;
}
const PRODUCTS = createProducts(48_000);
const priceOf = (id: number) => 199 + ((id * 7919) % 50_000);

export const FragmentNames = [
  'user',
  'cart',
  'promo',
  'wishlist',
  'banners',
  'alerts',
  'locale',
  'settings',
  'recent',
  'tips',
  'footer',
  'ads',
];

export const api = {
  getSession: () => request(() => JSON.stringify({ userId: 7 })),
  /** A small independent part of the page: needs only the user id. */
  getFragment: (name: string, userId: number) =>
    request(() => JSON.stringify({ name, userId, items: name.length * 3 })),
  /** Products of a category, best-ranked first. Without `limit` it returns every product in the category. */
  getCatalog: (category: number, limit?: number) =>
    request(() => {
      const all = PRODUCTS.filter((p) => p.category === category).sort((a, b) => a.rank - b.rank || a.id - b.id);
      return JSON.stringify(limit === undefined ? all : all.slice(0, limit));
    }),
  getPrice: (id: number) => request(() => JSON.stringify(priceOf(id))),
  /** One request for many prices, in the order asked. */
  getPrices: (ids: number[]) => request(() => JSON.stringify(ids.map(priceOf))),
};

// ---- The page. It shows the 24 best-ranked products of a category.
const PageSize = 24;

export async function loadPage(category: number): Promise<Page> {
  const session = JSON.parse(await api.getSession()) as { userId: number };
  // Everything after the session is independent of everything else: start it together, and ask only for the products shown.
  const [fragmentList, catalog] = await Promise.all([
    Promise.all(
      FragmentNames.map(async (name) => [name, JSON.parse(await api.getFragment(name, session.userId))] as const),
    ),
    api.getCatalog(category, PageSize).then((body) => JSON.parse(body) as Product[]),
  ]);
  const prices = JSON.parse(await api.getPrices(catalog.map((p) => p.id))) as number[];
  const products: Page['products'] = catalog.map((p, i) => ({ ...p, priceCents: prices[i] }));
  return { userId: session.userId, fragments: Object.fromEntries(fragmentList), products };
}

export async function workload(): Promise<number> {
  let checksum = 0;
  for (const category of [1, 3]) {
    const page = await loadPage(category);
    for (const p of page.products) checksum = (checksum * 31 + p.id + p.priceCents) % 1_000_000_007;
    checksum = (checksum * 31 + Object.keys(page.fragments).length + page.userId) % 1_000_000_007;
  }
  return checksum;
}

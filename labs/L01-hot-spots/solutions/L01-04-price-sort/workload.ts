import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Product {
  id: number;
  name: string;
  priceCents: number;
  discountPct: number;
  shippingCents: number;
}

// What the customer pays: discounted price plus shipping, rounded to whole cents.
function landedCostCents(p: Product): number {
  let cost = p.priceCents;
  for (let i = 0; i < 200; i++) cost = cost * (1 - p.discountPct / 100 / 200) + p.shippingCents / 200;
  return Math.round(cost);
}

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// Cheapest first; ties broken by name, then id. Each sort key is computed once per product, not once per comparison.
export function sortByLandedCost(products: Product[]): Product[] {
  const keyed = products.map((product) => ({ product, cost: landedCostCents(product) }));
  keyed.sort((a, b) => a.cost - b.cost || cmp(a.product.name, b.product.name) || a.product.id - b.product.id);
  return keyed.map((k) => k.product);
}

function createProducts(count: number): Product[] {
  const next = createRng(42);
  const products: Product[] = [];
  for (let i = 0; i < count; i++) {
    products.push({
      id: i + 1,
      name: `Product ${next(1_000)}`,
      priceCents: next(9_000) + 500,
      discountPct: next(5) * 5,
      shippingCents: next(4) * 100,
    });
  }
  return products;
}

export function workload(): number {
  const sorted = sortByLandedCost(createProducts(20_000));
  let checksum = 0;
  for (const p of sorted) checksum = (checksum * 31 + p.id) % 1_000_000_007;
  return checksum * 1_000_003 + sorted.length;
}

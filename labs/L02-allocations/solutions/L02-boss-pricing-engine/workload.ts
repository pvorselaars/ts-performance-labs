import { createRng } from '../../../../src/harness-node/lab.ts';

export interface RawLine {
  feed: number;
  sku: number;
  qty: number;
  unitCents: number;
  discountPct?: number;
  promo?: string;
  gift?: boolean;
  region?: string;
  channel?: string;
  coupon?: number;
  note?: string;
}
export interface Line {
  sku: number;
  qty: number;
  unitCents: number;
  discountPct?: number;
  promo?: string;
  gift?: boolean;
  region?: string;
  channel?: string;
  coupon?: number;
  note?: string;
}

// Lines arrive from six order feeds that fill in whichever optional fields they have, each in its own order.
// One literal, every property, always in the same order: every line has the same shape.
export function parseLine(raw: RawLine): Line {
  return {
    sku: raw.sku,
    qty: raw.qty,
    unitCents: raw.unitCents,
    discountPct: raw.discountPct,
    promo: raw.promo,
    gift: raw.gift,
    region: raw.region,
    channel: raw.channel,
    coupon: raw.coupon,
    note: raw.note,
  };
}

// Price of one line after every rule that applies has had its say.
// The rules are created once; each one is told which line and tier it is pricing.
const rules: Array<(cents: number, line: Line, tier: number) => number> = [
  (c, line) => c * (1 - (line.discountPct ?? 0) / 100),
  (c, line) => (line.promo === 'BOGO' ? c * 0.75 : c),
  (c, _line, tier) => (tier >= 2 ? c * 0.97 : c),
  (c, line) => (line.channel === 'web' ? c * 0.99 : c),
  (c, line) => c - (line.coupon ?? 0),
  (c, line) => (line.region === 'EU' ? c * 1.02 : c),
  (c, line) => (line.gift ? 0 : c),
];

export function priceLine(line: Line, tier: number): number {
  let cents = line.unitCents * line.qty;
  for (const rule of rules) cents = rule(cents, line, tier);
  return Math.round(cents);
}

// Revenue per SKU over every priced line.
export function revenueBySku(lines: Line[], tiers: number[]): Record<string, number> {
  const totals = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const key = `sku-${lines[i].sku}`;
    totals.set(key, (totals.get(key) ?? 0) + priceLine(lines[i], tiers[i]));
  }
  return Object.fromEntries(totals);
}

// What the whole order book would be worth if every customer were on each of the 4 tiers.
export function tierScenarios(lines: Line[]): number[] {
  const totals: number[] = [];
  for (let tier = 0; tier < 4; tier++) {
    let total = 0;
    for (const line of lines) total += priceLine(line, tier);
    totals.push(total);
  }
  return totals;
}

function createRaw(count: number): { raw: RawLine[]; tiers: number[] } {
  const next = createRng(42);
  const raw: RawLine[] = [];
  const tiers: number[] = [];
  for (let i = 0; i < count; i++) {
    const r: RawLine = { feed: next(6), sku: next(100), qty: next(9) + 1, unitCents: next(20_000) + 100 };
    if (next(2) === 0) r.discountPct = next(4) * 5;
    if (next(5) === 0) r.promo = 'BOGO';
    if (next(10) === 0) r.gift = true;
    if (next(2) === 0) r.region = ['EU', 'US'][next(2)];
    if (next(2) === 0) r.channel = ['web', 'store'][next(2)];
    if (next(3) === 0) r.coupon = next(500);
    if (next(2) === 0) r.note = 'x';
    raw.push(r);
    tiers.push(next(4));
  }
  return { raw, tiers };
}

export function workload(): number {
  const { raw, tiers } = createRaw(100_000);
  const lines = raw.map(parseLine);
  const revenue = revenueBySku(lines, tiers);
  let checksum = 0;
  for (const total of tierScenarios(lines)) checksum = (checksum * 31 + total) % 1_000_000_007;
  for (const [sku, cents] of Object.entries(revenue)) checksum = (checksum * 31 + cents + sku.length) % 1_000_000_007;
  return checksum * 1_000_003 + Object.keys(revenue).length;
}

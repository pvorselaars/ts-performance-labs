import { createRng } from '../../../../src/harness-node/lab.ts';

// Counts sales per price bucket (one bucket per 10 cents) and returns the counts, bucket 0 first.
export function histogram(pricesCents: number[]): number[] {
  let max = 0;
  for (const p of pricesCents) if (p > max) max = p;
  const counts = new Array<number>(Math.floor(max / 10) + 1).fill(0);
  for (const p of pricesCents) counts[Math.floor(p / 10)]++;
  return counts;
}

function createPrices(count: number): number[] {
  const next = createRng(42);
  const prices: number[] = [];
  for (let i = 0; i < count; i++) prices.push(next(500_000));
  return prices;
}

export function workload(): number {
  const prices = createPrices(100_000);
  let checksum = 0;
  for (let pass = 0; pass < 10; pass++) {
    const counts = histogram(prices);
    let sum = 0;
    for (let i = 0; i < counts.length; i++) sum += (counts[i] ?? 0) * (i % 7);
    checksum = (checksum * 31 + sum) % 1_000_000_007;
  }
  return checksum;
}

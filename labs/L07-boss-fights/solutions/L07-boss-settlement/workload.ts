import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Txn {
  ref: string;
  account: string;
  cents: number;
  day: number;
}
export interface Settlement {
  accounts: number;
  unique: number;
  duplicates: number;
  totals: Record<string, number>;
}

// Every settled transaction leaves an audit entry, so support can answer "what happened to this payment?" later.
const audit = new WeakMap<Txn, { settledAt: number; trail: number[] }>();

export function settle(txns: Txn[]): Settlement {
  // The feed redelivers some transactions: keep the first one seen for each reference.
  const seen = new Set<string>();
  const unique: Txn[] = [];
  for (const t of txns) {
    if (seen.has(t.ref)) continue;
    seen.add(t.ref);
    unique.push(t);
  }

  const byAccount = new Map<string, number>();
  for (const t of unique) byAccount.set(t.account, (byAccount.get(t.account) ?? 0) + t.cents);
  const totals = Object.fromEntries(byAccount);

  for (const t of unique) {
    const trail: number[] = [];
    for (let i = 0; i < 150; i++) trail.push((t.cents + i * 7) % 997);
    audit.set(t, { settledAt: t.day, trail });
  }

  return {
    accounts: Object.keys(totals).length,
    unique: unique.length,
    duplicates: txns.length - unique.length,
    totals,
  };
}

function createFeed(count: number): Txn[] {
  const next = createRng(42);
  const feed: Txn[] = [];
  for (let i = 0; i < count; i++) {
    const redelivery = i > 100 && next(5) === 0;
    const ref = redelivery ? feed[next(i)].ref : `TX-${i}-${next(1_000_000)}`;
    feed.push({ ref, account: `ACC-${next(400)}`, cents: next(100_000), day: next(30) });
  }
  return feed;
}

export function workload(): number {
  const result = settle(createFeed(12_000));
  let checksum = 0;
  for (const [account, cents] of Object.entries(result.totals))
    checksum = (checksum * 31 + cents + account.length) % 1_000_000_007;
  return checksum * 1_000_003 + result.unique * 7 + result.duplicates;
}

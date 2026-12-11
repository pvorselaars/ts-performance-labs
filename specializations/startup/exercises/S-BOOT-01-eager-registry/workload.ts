import { hash32 } from '../../../../src/harness-node/lab.ts';

// ---- The service's reference data: six lookup tables, each built from a rule at start-up.
const Names = ['orders', 'items', 'users', 'invoices', 'reports', 'audit'] as const;
type Name = (typeof Names)[number];

function buildTable(name: Name): Map<string, number> {
  const table = new Map<string, number>();
  for (let i = 0; i < 60_000; i++) table.set(`${name}-${i}`, (hash32(`${name}:${i}`) >>> 0) % 10_000);
  return table;
}

let tables: Record<Name, Map<string, number>> | undefined;

/** Called on the first request: the service is "ready" when every table is. */
function registry(): Record<Name, Map<string, number>> {
  tables ??= Object.fromEntries(Names.map((n) => [n, buildTable(n)])) as Record<Name, Map<string, number>>;
  return tables;
}

/** One request: price an order line from two of the tables. */
function handle(i: number): number {
  const t = registry();
  return (t.orders.get(`orders-${i % 60_000}`) ?? 0) + (t.items.get(`items-${(i * 7) % 60_000}`) ?? 0);
}

// A serverless function is started cold and answers 200 requests before it is stopped.
export function workload(): number {
  let checksum = 0;
  for (let i = 0; i < 200; i++) checksum = (checksum * 31 + handle(i)) % 1_000_000_007;
  return checksum;
}

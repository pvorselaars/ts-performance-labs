import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Customer {
  id: number;
  name: string;
  country: string;
  vatPct: number;
}
export interface Line {
  sku: string;
  qty: number;
  unitCents: number;
}
export interface Entry {
  at: number;
  by: string;
  action: string;
}
export interface Invoice {
  id: number;
  customerId: number;
  lines: Line[];
  note: string;
  history: Entry[];
}
export interface Bill {
  invoice: number;
  customer: string;
  totalCents: number;
}

function customerFor(customers: Customer[], id: number): Customer {
  return customers.find((c) => c.id === id)!;
}

// What the invoice is worth before VAT, with each line rounded to whole cents the way the ledger does it.
function netCents(inv: Invoice): number {
  let total = 0;
  for (const line of inv.lines) {
    let cents = line.unitCents * line.qty;
    for (let i = 0; i < 12; i++) cents = Math.round(cents * 1.0000001);
    total += cents;
  }
  return total;
}

export function runInvoices(customers: Customer[], invoices: Invoice[]): Bill[] {
  // Work on private copies: the run tidies the note and must not change what the caller passed in.
  const prepared: Invoice[] = invoices.map((inv) => {
    const copy: Invoice = JSON.parse(JSON.stringify(inv));
    copy.note = copy.note.trim();
    return copy;
  });
  // Smallest invoices first, ties by id.
  prepared.sort((a, b) => netCents(a) - netCents(b) || a.id - b.id);
  return prepared.map((inv) => {
    const customer = customerFor(customers, inv.customerId);
    return {
      invoice: inv.id,
      customer: customer.name,
      totalCents: Math.round(netCents(inv) * (1 + customer.vatPct / 100)),
    };
  });
}

function createData(customerCount: number, invoiceCount: number): { customers: Customer[]; invoices: Invoice[] } {
  const next = createRng(42);
  const customers: Customer[] = [];
  for (let i = 0; i < customerCount; i++)
    customers.push({
      id: i * 3 + 1,
      name: `Customer ${i}`,
      country: ['NL', 'DE', 'FR'][next(3)],
      vatPct: [21, 19, 20][next(3)],
    });
  const invoices: Invoice[] = [];
  for (let i = 0; i < invoiceCount; i++) {
    const lines: Line[] = Array.from({ length: next(9) + 4 }, () => ({
      sku: `SKU-${next(900)}`,
      qty: next(9) + 1,
      unitCents: next(20_000) + 100,
    }));
    invoices.push({
      id: i + 1,
      customerId: customers[next(customerCount)].id,
      lines,
      note: `  note ${next(1000)}  `,
      history: Array.from({ length: 8 }, (_, h) => ({
        at: 1_700_000_000 + h * 3_600,
        by: `clerk-${next(50)}`,
        action: ['created', 'checked', 'approved', 'queued'][next(4)],
      })),
    });
  }
  return { customers, invoices };
}

export function workload(): number {
  const { customers, invoices } = createData(16_000, 20_000);
  const bills = runInvoices(customers, invoices);
  let checksum = 0;
  for (const b of bills) checksum = (checksum * 31 + b.totalCents + b.invoice) % 1_000_000_007;
  return checksum * 1_000_003 + bills.length;
}

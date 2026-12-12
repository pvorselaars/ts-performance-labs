import { ChangeDetectionStrategy, Component } from '@angular/core';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Product {
  id: number;
  name: string;
  cents: number;
  vatPct: number;
  stock: number;
  reserved: number;
}

function createProducts(count: number): Product[] {
  const next = createRng(42);
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Product ${next(10_000)}`,
    cents: 500 + next(50_000),
    vatPct: [0, 9, 21][next(3)]!,
    stock: next(200),
    reserved: next(40),
  }));
}

// ---- Formatting helpers (the shop's own code: they are not what you are tuning).
const Euro = { style: 'currency', currency: 'EUR' } as const;
let formatCalls = 0;
const money = (cents: number): string => {
  formatCalls++;
  return (cents / 100).toLocaleString('nl-NL', Euro);
};
const stockText = (stock: number, reserved: number): string => {
  formatCalls++;
  const free = stock - reserved;
  return free <= 0 ? 'sold out' : free < 10 ? `only ${free} left` : 'in stock';
};

interface Row {
  id: number;
  name: string;
  price: string;
  stock: string;
  reserved: string;
}

@Component({
  selector: 'app-catalog',
  changeDetection: ChangeDetectionStrategy.Eager, // check on every tick, like an older app that was never moved to OnPush
  template: `
    <p class="clock">Last refresh: {{ clock }}s ago</p>
    <table>
      <tbody>
        @for (r of rows; track r.id) {
          <tr>
            <td>{{ r.name }}</td>
            <td>{{ r.price }}</td>
            <td>{{ r.stock }}</td>
            <td>{{ r.reserved }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
class CatalogComponent {
  // The display text of a product only changes when the product does, so it is worked out once, here.
  rows: Row[] = createProducts(400).map((p) => ({
    id: p.id,
    name: p.name,
    price: money(Math.round(p.cents * (1 + p.vatPct / 100))),
    stock: stockText(p.stock, p.reserved),
    reserved: money(p.cents * p.reserved),
  }));
  clock = 0;
}

// The page stays open while a timer refreshes "Last refresh" once a second: 25 seconds on screen.
export async function workload(): Promise<number> {
  formatCalls = 0;
  return withApp(CatalogComponent, 'app-catalog', (app, doc) => {
    const page = app.components[0]!.instance as CatalogComponent;
    for (let second = 1; second <= 25; second++) {
      page.clock = second;
      app.tick();
    }
    return hash32(doc.body.textContent ?? '');
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { formatCalls };
}

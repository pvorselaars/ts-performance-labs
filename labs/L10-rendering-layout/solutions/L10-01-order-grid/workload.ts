import { ChangeDetectionStrategy, Component } from '@angular/core';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Order {
  id: number;
  customer: string;
  cents: number;
  status: string;
}

const RowHeight = 32; // px
const ViewportRows = 20; // rows visible at once

function createOrders(count: number): Order[] {
  const next = createRng(42);
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    customer: `Customer ${next(5_000)}`,
    cents: 500 + next(250_000),
    status: ['open', 'paid', 'shipped', 'returned'][next(4)]!,
  }));
}

let rowsRendered = 0;

// Only the rows in (and just around) the viewport exist in the DOM. A spacer keeps the scrollbar the right size.
const Buffer = 10;

@Component({
  selector: 'app-grid',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="viewport">
      <div class="spacer" [style.height.px]="orders.length * ${RowHeight}"></div>
      <table>
        <tbody>
          @for (o of window; track o.id) {
            <tr [attr.data-row]="o.id - 1">
              <td>{{ o.id }}</td>
              <td>{{ o.customer }}</td>
              <td>{{ label(o) }}</td>
              <td>{{ o.status }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
class GridComponent {
  readonly orders = createOrders(10_000);
  window: Order[] = [];
  scrollTop = 0;
  constructor() {
    this.scrollTo(0);
  }
  label(o: Order): string {
    rowsRendered++;
    return (o.cents / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
  }
  scrollTo(top: number): void {
    this.scrollTop = top;
    const first = Math.max(0, Math.floor(top / RowHeight) - Buffer);
    this.window = this.orders.slice(first, first + ViewportRows + 2 * Buffer);
  }
}

/** What a user would see: the text of the rows that sit inside the viewport. */
function visibleText(doc: Document, scrollTop: number): string {
  const first = Math.floor(scrollTop / RowHeight);
  const parts: string[] = [];
  for (const tr of Array.from(doc.querySelectorAll('tr[data-row]'))) {
    const index = Number(tr.getAttribute('data-row'));
    if (index >= first && index < first + ViewportRows) parts.push(tr.textContent ?? '');
  }
  return parts.join('|');
}

// The user scrolls down the list in 8 steps and reads what is on screen after each one.
export async function workload(): Promise<number> {
  rowsRendered = 0;
  return withApp(GridComponent, 'app-grid', (app, doc) => {
    const grid = app.components[0]!.instance as GridComponent;
    let checksum = 0;
    app.tick();
    for (let step = 0; step < 8; step++) {
      grid.scrollTo(step * 37 * RowHeight);
      app.tick();
      checksum = (checksum * 31 + hash32(visibleText(doc, grid.scrollTop))) % 1_000_000_007;
    }
    domNodes = doc.getElementsByTagName('*').length;
    return checksum;
  });
}

let domNodes = 0;

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { rowsRendered, domNodes };
}

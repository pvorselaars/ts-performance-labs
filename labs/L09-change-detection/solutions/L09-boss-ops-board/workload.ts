import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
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
interface Gauge {
  id: number;
  label: string;
  value: number;
  limit: number;
}
interface Message {
  id: number;
  author: string;
  text: string;
  sentAt: number;
}

const next = createRng(42);
const products: Product[] = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  name: `Product ${next(10_000)}`,
  cents: 500 + next(50_000),
  vatPct: [0, 9, 21][next(3)]!,
  stock: next(200),
  reserved: next(40),
}));
const gaugesAtStart: Gauge[] = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  label: `Sensor ${next(900) + 100}`,
  value: next(1_000),
  limit: 300 + next(700),
}));
let nextId = 1;
let nextMsg = createRng(7);
function createMessage(): Message {
  const id = nextId++;
  return {
    id,
    author: `user${nextMsg(500)}`,
    text: `Message number ${nextMsg(1_000_000)}`,
    sentAt: 1_700_000_000 + id * 37,
  };
}

// ---- The shop's own formatting helpers (not what you are tuning).
const Euro = { style: 'currency', currency: 'EUR' } as const;
let formatCalls = 0,
  describeCalls = 0,
  renders = 0;
const money = (cents: number): string => {
  formatCalls++;
  return (cents / 100).toLocaleString('nl-NL', Euro);
};
const stockText = (stock: number, reserved: number): string => {
  formatCalls++;
  const free = stock - reserved;
  return free <= 0 ? 'sold out' : free < 10 ? `only ${free} left` : 'in stock';
};
function describeGauge(g: Gauge): string {
  describeCalls++;
  const pct = ((g.value / g.limit) * 100).toLocaleString('nl-NL', { maximumFractionDigits: 1 });
  return `${g.label}: ${g.value.toLocaleString('nl-NL')} of ${g.limit.toLocaleString('nl-NL')} (${pct}%)`;
}

@Component({
  selector: 'app-gauge',
  template: `<li [class.alarm]="gauge.value > gauge.limit">{{ text() }}</li>`,
})
class GaugeComponent {
  @Input({ required: true }) gauge!: Gauge;
  text(): string {
    return describeGauge(this.gauge);
  }
}

@Component({
  selector: 'app-message',
  template: `<li><b>{{ m.author }}</b> {{ time() }}: {{ m.text }}</li>`,
})
class MessageComponent {
  @Input({ required: true }) m!: Message;
  time(): string {
    renders++;
    return new Date(this.m.sentAt * 1000).toLocaleTimeString('nl-NL', { timeZone: 'UTC' });
  }
}

@Component({
  selector: 'app-board',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GaugeComponent, MessageComponent],
  template: `
    <h1>Operations board, {{ seconds }}s since start</h1>
    <h2>Stock</h2>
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
    <h2>Plant</h2>
    <ul>
      @for (g of gauges; track g.id) { <app-gauge [gauge]="g" /> }
    </ul>
    <h2>Messages</h2>
    <ul>
      @for (m of messages; track m.id) { <app-message [m]="m" /> }
    </ul>
  `,
})
class BoardComponent {
  rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: this.priceWithVat(p),
    stock: this.stockLabel(p),
    reserved: this.reservedValue(p),
  }));
  gauges = gaugesAtStart.map((g) => ({ ...g }));
  messages: Message[] = [];
  seconds = 0;
  priceWithVat(p: Product): string {
    return money(Math.round(p.cents * (1 + p.vatPct / 100)));
  }
  stockLabel(p: Product): string {
    return stockText(p.stock, p.reserved);
  }
  reservedValue(p: Product): string {
    return money(p.cents * p.reserved);
  }
  /** New messages are shown first; the board keeps the latest 100. */
  push(m: Message): void {
    this.messages = [m, ...this.messages].slice(0, 100);
  }
}

// The board is on a wall screen for 30 seconds. Every second the clock moves, every fifth second the feed delivers a new
// reading for one gauge and every second second a new message arrives.
export async function workload(): Promise<number> {
  formatCalls = 0;
  describeCalls = 0;
  renders = 0;
  nextId = 1;
  nextMsg = createRng(7);
  return withApp(BoardComponent, 'app-board', (app, doc) => {
    const board = app.components[0]!.instance as BoardComponent;
    board.messages = Array.from({ length: 100 }, createMessage).reverse();
    app.tick();
    for (let second = 1; second <= 30; second++) {
      board.seconds = second;
      if (second % 5 === 0) {
        const i = (second * 7) % board.gauges.length;
        board.gauges = board.gauges.map((g, j) => (j === i ? { ...g, value: g.value + 123 } : g));
      } // the feed's update
      if (second % 2 === 0) board.push(createMessage());
      app.tick();
    }
    return hash32(doc.body.textContent ?? '') >>> 0;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { formatCalls, describeCalls, renders };
}

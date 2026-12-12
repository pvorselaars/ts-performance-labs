// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { AsyncPipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  BehaviorSubject,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  shareReplay,
  Subject,
  switchMap,
  takeUntil,
  timer,
} from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Order {
  id: number;
  customer: string;
  cents: number;
}
interface Quote {
  seq: number;
  netCents: number;
  vatCents: number;
  rate: number;
}

let searchRequests = 0;
let orderRequests = 0;
let formatCalls = 0;
let glitches = 0;
let openSubscriptions = 0;

/** Counts a stream's live subscriptions, so a subscription that is never closed shows up after the page is gone. */
function tracked<T>(source: Observable<T>): Observable<T> {
  return new Observable<T>((subscriber) => {
    openSubscriptions++;
    const inner = source.subscribe(subscriber);
    return () => {
      openSubscriptions--;
      inner.unsubscribe();
    };
  });
}

const Catalog = (() => {
  const next = createRng(42);
  return Array.from(
    { length: 400 },
    (_, i) => `item ${String.fromCharCode(97 + next(26))}${String.fromCharCode(97 + next(26))}${next(1000)} #${i}`,
  );
})();

/** The search service (a stand-in): one request per call, answered after 3 ms. */
function search(query: string): Observable<string[]> {
  searchRequests++;
  return tracked(timer(3).pipe(map(() => Catalog.filter((name) => name.includes(query)).slice(0, 8))));
}

/** A live stock figure for one result: it keeps emitting until somebody unsubscribes. */
function liveStock(name: string): Observable<number> {
  return tracked(timer(0, 20).pipe(map((tick) => name.length + tick)));
}

/** The order service (a stand-in): every subscription to the observable it returns is one request. */
function fetchOrders(version: number): Observable<Order[]> {
  return new Observable<Order[]>((subscriber) => {
    orderRequests++;
    const next = createRng(1_000 + version);
    const orders = Array.from({ length: 40 }, (_, i) => ({
      id: i + 1,
      customer: `Customer ${next(500)}`,
      cents: 1_000 + next(90_000),
    }));
    const timerSub = timer(2).subscribe(() => {
      subscriber.next(orders);
      subscriber.complete();
    });
    return () => timerSub.unsubscribe();
  });
}

const next0 = createRng(7);
const quotes: Quote[] = Array.from({ length: 600 }, (_, i) => {
  const netCents = 10_000 + next0(90_000),
    rate = 80 + next0(40);
  return { seq: i + 1, netCents, vatCents: Math.round(netCents * 0.21), rate };
});
let current = quotes[0]!; // the quote the store holds right now, to recognise a screen built from mixed quotes

/** Builds the text of the price panel. The shop's own code: it is not what you are tuning. */
function formatPanel(netCents: number, vatCents: number, rate: number): string {
  formatCalls++;
  if (current.netCents !== netCents || current.vatCents !== vatCents || current.rate !== rate) glitches++;
  const total = netCents + vatCents;
  let digest = 0;
  for (let i = 0; i < 40; i++) digest = (digest * 31 + total + rate + i) % 100_003;
  return `net ${netCents} + vat ${vatCents} = ${total} (${((total * rate) / 100).toFixed(2)} in local currency, ${digest})`;
}

@Component({
  selector: 'app-desk',
  imports: [AsyncPipe],
  template: `
    <section class="search">
      <ul>@for (r of results; track r) { <li>{{ r }}</li> }</ul>
      <p>Stock of the first hit: {{ firstStockShown }}</p>
    </section>
    <section class="orders">
      @if (orders$ | async; as orders) {
        @if (orders.length) { <h2>{{ orders.length }} orders, total {{ total(orders) }}</h2> }
        <ul>@for (o of orders; track o.id) { <li>{{ o.customer }}: {{ o.cents }}</li> }</ul>
        <p class="footer">Largest order: {{ largest(orders) }}</p>
      }
    </section>
    <section class="prices">
      <p class="header">{{ panel$ | async }}</p>
      <p class="cart">{{ panel$ | async }}</p>
    </section>
  `,
})
class DeskComponent implements OnInit, OnDestroy {
  readonly typed$ = new Subject<string>();
  results: string[] = [];
  firstStockShown = 'n/a';

  /** Bumping `version` reloads the list (the "refresh" button). */
  readonly version$ = new BehaviorSubject(1);
  readonly orders$ = tracked(this.version$.pipe(switchMap((v) => fetchOrders(v))));

  readonly quote$ = new BehaviorSubject<Quote>(quotes[0]!);
  readonly panel$: Observable<string> = this.quote$.pipe(
    map((q) => formatPanel(q.netCents, q.vatCents, q.rate)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  private readonly destroyed$ = new Subject<void>();

  ngOnInit(): void {
    this.typed$
      .pipe(
        debounceTime(100),
        distinctUntilChanged(),
        switchMap((query) => search(query)),
        switchMap((results) => {
          this.results = results;
          return results.length > 0 ? liveStock(results[0]!) : [];
        }),
        takeUntil(this.destroyed$),
      )
      .subscribe((stock) => {
        this.firstStockShown = stock > 0 ? 'in stock' : 'none';
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
  total(orders: Order[]): number {
    return orders.reduce((sum, o) => sum + o.cents, 0);
  }
  largest(orders: Order[]): number {
    return orders.reduce((max, o) => Math.max(max, o.cents), 0);
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// A trader works at the desk: types a search a key at a time, refreshes the orders five times, and quotes keep arriving
// (600 of them). Then the trader leaves the page.
export async function workload(): Promise<number> {
  searchRequests = 0;
  orderRequests = 0;
  formatCalls = 0;
  glitches = 0;
  openSubscriptions = 0;
  current = quotes[0]!;
  const text = await withApp(DeskComponent, 'app-desk', async (app, doc) => {
    const page = app.components[0]!.instance as DeskComponent;
    await pause(12);
    app.tick();
    let q = 0;
    const feed = (n: number) => {
      for (let i = 0; i < n; i++) {
        current = quotes[q++]!;
        page.quote$.next(current);
      }
    };
    for (const word of ['item k2', 'item a']) {
      for (let n = 1; n <= word.length; n++) {
        page.typed$.next(word.slice(0, n));
        feed(20);
        await pause(10);
      }
      await pause(250);
      app.tick();
    }
    for (let version = 2; version <= 6; version++) {
      page.version$.next(version);
      feed(20);
      await pause(12);
      app.tick();
    }
    feed(quotes.length - q);
    app.tick();
    return doc.body.textContent ?? '';
  });
  return hash32(text) >>> 0;
}

/** Exact counters for `maxMetrics`. `openSubscriptions` is read after the page has been destroyed. */
export function counts(): Record<string, number> {
  return { searchRequests, orderRequests, formatCalls, glitches, openSubscriptions };
}

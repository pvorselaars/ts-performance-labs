// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { BehaviorSubject, map, Observable, switchMap, timer } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Order {
  id: number;
  customer: string;
  cents: number;
}

let requests = 0;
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

/** The order service (a stand-in): every subscription to the observable it returns is one request. */
function fetchOrders(version: number): Observable<Order[]> {
  return new Observable<Order[]>((subscriber) => {
    requests++;
    const next = createRng(1_000 + version);
    const orders = Array.from({ length: 60 }, (_, i) => ({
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

@Component({
  selector: 'app-orders',
  imports: [AsyncPipe],
  template: `
    @if ((orders$ | async)?.length) {
      <h2>{{ (orders$ | async)?.length }} orders, total {{ total((orders$ | async) ?? []) }}</h2>
    }
    <ul>
      @for (o of orders$ | async; track o.id) {
        <li>{{ o.customer }}: {{ o.cents }}</li>
      }
    </ul>
    <p class="footer">Largest order: {{ largest((orders$ | async) ?? []) }}</p>
  `,
})
class OrdersComponent {
  /** Bumping `version` reloads the list (the "refresh" button). */
  readonly version$ = new BehaviorSubject(1);
  readonly orders$ = tracked(this.version$.pipe(switchMap((v) => fetchOrders(v))));
  total(orders: Order[]): number {
    return orders.reduce((sum, o) => sum + o.cents, 0);
  }
  largest(orders: Order[]): number {
    return orders.reduce((max, o) => Math.max(max, o.cents), 0);
  }
}

const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 12));

// The page is opened and refreshed nine times; then the user leaves it.
export async function workload(): Promise<number> {
  requests = 0;
  openSubscriptions = 0;
  const text = await withApp(OrdersComponent, 'app-orders', async (app, doc) => {
    const page = app.components[0]!.instance as OrdersComponent;
    await settle();
    app.tick();
    for (let version = 2; version <= 10; version++) {
      page.version$.next(version);
      await settle();
      app.tick();
    }
    return doc.body.textContent ?? '';
  });
  return hash32(text) >>> 0;
}

/** Exact counters for `maxMetrics`. `openSubscriptions` is read after the page has been destroyed. */
export function counts(): Record<string, number> {
  return { requests, openSubscriptions };
}

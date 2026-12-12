// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, Input } from '@angular/core';
import { Subject, shareReplay, type Observable } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

interface Order {
  id: number;
  productId: number;
  qty: number;
}
interface Product {
  id: number;
  name: string;
}
interface FeedEvent {
  orderId: number;
  qty: number;
}

let backendRequests = 0;
let openCalls = 0;
let handledEvents = 0;

const server = fakeServer((req) => {
  backendRequests++;
  const m = /^\/api\/products\/(\d+)$/.exec(req.url);
  return m ? { body: { id: Number(m[1]), name: `Product ${m[1]}` } } : { status: 404 };
}, 1);

/** The live order feed of the warehouse: one stream for the whole app. */
let feed = new Subject<FeedEvent>();

/** One shared answer per product, for every visit to the wall. */
const products = new Map<number, Observable<Product>>();

const baseOrders: Order[] = (() => {
  const next = createRng(42);
  return Array.from({ length: 12 }, (_, i) => ({ id: i + 1, productId: 1 + next(5), qty: 1 + next(20) }));
})();

@Component({
  selector: 'app-product-name',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `{{ name }}`,
})
class ProductName {
  @Input({ required: true }) id!: number;
  name = '...';
  private http = inject(HttpClient);
  private product(): Observable<Product> {
    let p = products.get(this.id);
    if (!p) products.set(this.id, (p = this.http.get<Product>(`/api/products/${this.id}`).pipe(shareReplay(1))));
    return p;
  }
  ngOnInit(): void {
    this.product().subscribe((p) => {
      this.name = p.name;
    });
  }
}

@Component({
  selector: 'app-wall',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ProductName],
  template: `
    <h2>{{ open.length }} open orders, {{ lastEvent }}</h2>
    <ul>
      @for (o of open; track o.id) { <li>#{{ o.id }} <app-product-name [id]="o.productId" /> x{{ o.qty }}</li> }
    </ul>
  `,
})
class OrderWall {
  private http = inject(HttpClient);
  private orders: Order[] = baseOrders.map((o) => ({ ...o }));
  lastEvent = 'no events yet';

  open: Order[] = this.orders.filter((o) => o.qty > 0);

  constructor() {
    openCalls++;
    const sub = feed.subscribe((e) => {
      handledEvents++;
      const order = this.orders.find((o) => o.id === e.orderId);
      if (order) order.qty = e.qty;
      this.lastEvent = `last: #${e.orderId} now ${e.qty}`;
      openCalls++;
      this.open = this.orders.filter((o) => o.qty > 0);
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }
}

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OrderWall],
  template: `@if (showWall) { <app-wall /> }`,
})
class Shell {
  showWall = false;
}

const settle = () => new Promise<void>((r) => setTimeout(r, 6));

// A manager opens the wall, watches ten updates, and leaves for another page. Six times.
export async function workload(): Promise<number> {
  backendRequests = 0;
  openCalls = 0;
  handledEvents = 0;
  feed = new Subject<FeedEvent>();
  products.clear();
  return withApp(
    Shell,
    'app-shell',
    async (app, doc) => {
      const shell = app.components[0]!.instance as Shell;
      let checksum = 0;
      for (let visit = 0; visit < 6; visit++) {
        shell.showWall = true;
        app.tick();
        await settle();
        app.tick();
        for (let k = 0; k < 10; k++) {
          feed.next({ orderId: 1 + ((visit * 3 + k) % 12), qty: (visit + k) % 7 });
          app.tick();
          await settle();
          app.tick();
        }
        checksum = (checksum * 31 + (hash32(doc.body.textContent ?? '') >>> 0)) % 1_000_000_007;
        shell.showWall = false;
        app.tick();
      }
      // The feed carries on after the manager has left.
      for (let k = 0; k < 10; k++) feed.next({ orderId: 1 + k, qty: 3 });
      return checksum;
    },
    [provideHttpClient(), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { backendRequests, openCalls, handledEvents, liveSubscribers: feed.observed ? feed.observers.length : 0 };
}

import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { debounceTime, distinctUntilChanged, map, Observable, Subject, switchMap, takeUntil, timer } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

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

const Catalog = (() => {
  const next = createRng(42);
  return Array.from(
    { length: 400 },
    (_, i) => `item ${String.fromCharCode(97 + next(26))}${String.fromCharCode(97 + next(26))}${next(1000)} #${i}`,
  );
})();

/** The search service (a stand-in): one request per call, answered after 3 ms. */
function search(query: string): Observable<string[]> {
  requests++;
  return tracked(timer(3).pipe(map(() => Catalog.filter((name) => name.includes(query)).slice(0, 8))));
}

/** A live stock figure for one result: it keeps emitting until somebody unsubscribes. */
function liveStock(name: string): Observable<number> {
  return tracked(timer(0, 20).pipe(map((tick) => name.length + tick)));
}

@Component({
  selector: 'app-search',
  changeDetection: ChangeDetectionStrategy.Eager, // the component keeps plain fields, so it is checked on every tick
  template: `
    <ul>@for (r of results; track r) { <li>{{ r }}</li> }</ul>
    <p>Stock of the first hit: {{ firstStockShown }}</p>
  `,
})
class SearchComponent implements OnInit, OnDestroy {
  readonly typed$ = new Subject<string>();
  results: string[] = [];
  firstStockShown = 'n/a';

  private readonly destroyed$ = new Subject<void>();

  ngOnInit(): void {
    this.typed$
      .pipe(
        debounceTime(100), // wait until the typing pauses
        distinctUntilChanged(),
        switchMap((query) => search(query)), // a newer query replaces the older one
        switchMap((results) => {
          this.results = results;
          return results.length > 0 ? liveStock(results[0]!) : []; // and a new result list replaces the old stock stream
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
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// A user types "item" and then refines it, one key every 10 ms, pauses, and does it again; then leaves the page.
export async function workload(): Promise<number> {
  requests = 0;
  openSubscriptions = 0;
  const text = await withApp(SearchComponent, 'app-search', async (app, doc) => {
    const page = app.components[0]!.instance as SearchComponent;
    for (const word of ['item k2', 'item a']) {
      for (let n = 1; n <= word.length; n++) {
        page.typed$.next(word.slice(0, n));
        await pause(10);
      }
      await pause(250);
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

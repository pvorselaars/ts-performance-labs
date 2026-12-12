// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
  type HttpEvent,
  type HttpInterceptorFn,
} from '@angular/common/http';
import { Component } from '@angular/core';
import { finalize, firstValueFrom, shareReplay, type Observable } from 'rxjs';
import { hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

let backendRequests = 0;
let receipts = 0;

/** The server (a stand-in). Every request that reaches it is counted. */
const server = fakeServer((req) => {
  backendRequests++;
  if (req.method === 'POST') return { body: { receipt: ++receipts } }; // every view event gets its own receipt
  if (req.url === '/api/user') return { body: { id: 7, name: 'Ada', plan: 'pro' } };
  if (req.url === '/api/settings') return { body: { theme: 'dark', pageSize: 25 } };
  if (req.url === '/api/flags') return { body: { beta: true, newCheckout: false } };
  return { status: 404 };
});

// ---- The app's interceptors.
// GET requests are safe to share: while one is on its way, anyone asking for the same URL gets the same answer.
// Anything else (a POST is an action, with its own receipt) goes through untouched.
const inFlight = new Map<string, Observable<HttpEvent<unknown>>>();
const dedupeGets: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req);
  const key = req.urlWithParams;
  let shared = inFlight.get(key);
  if (!shared) {
    shared = next(req).pipe(
      finalize(() => inFlight.delete(key)),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    inFlight.set(key, shared);
  }
  return shared;
};
const interceptors: HttpInterceptorFn[] = [dedupeGets];

// ---- Five widgets on the page. Each one loads what it needs, independently, when the page opens, and reports a view.
async function loadWidget(http: HttpClient, name: string): Promise<number> {
  const [user, settings, flags] = await Promise.all([
    firstValueFrom(http.get<{ id: number; plan: string }>('/api/user')),
    firstValueFrom(http.get<{ pageSize: number }>('/api/settings')),
    firstValueFrom(http.get<{ beta: boolean }>('/api/flags')),
  ]);
  const view = await firstValueFrom(http.post<{ receipt: number }>('/api/views', { widget: name }));
  return hash32(`${name}:${user.id}:${user.plan}:${settings.pageSize}:${flags.beta}`) ^ view.receipt;
}

@Component({ selector: 'app-root', template: '' })
class Root {}

// The user opens six pages in a row; every page shows the five widgets.
export async function workload(): Promise<number> {
  backendRequests = 0;
  receipts = 0;
  return withApp(
    Root,
    'app-root',
    async (app) => {
      const http = app.injector.get(HttpClient);
      let checksum = 0;
      for (let page = 0; page < 6; page++) {
        const results = await Promise.all(
          ['header', 'sidebar', 'cart', 'recommendations', 'footer'].map((w) => loadWidget(http, w)),
        );
        for (const r of results) checksum = (checksum * 31 + (r >>> 0)) % 1_000_000_007;
      }
      return checksum;
    },
    [provideHttpClient(withInterceptors(interceptors)), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { backendRequests };
}

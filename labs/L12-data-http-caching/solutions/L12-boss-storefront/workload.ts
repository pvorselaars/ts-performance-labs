// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import {
  HttpClient,
  HttpResponse,
  type HttpEvent,
  provideHttpClient,
  withInterceptors,
  type HttpInterceptorFn,
} from '@angular/common/http';
import { Component } from '@angular/core';
import { finalize, firstValueFrom, map, of, shareReplay, tap, type Observable } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer, type Reply } from '../../../../labs-angular/src/fake-http.ts';

interface Item {
  id: number;
  name: string;
  cents: number;
  tags: string[];
}
interface Detail {
  id: number;
  title: string;
  description: string;
  stock: number[];
}

let backendRequests = 0;
let bytesTransferred = 0;
let receipts = 0;
let catalogVersion = 1;
let now = 0; // seconds on the page's clock: the app and its caches read it from here, so a run is exactly repeatable

function catalogBody(version: number): Item[] {
  const next = createRng(version);
  return Array.from({ length: 600 }, (_, i) => ({
    id: i + 1,
    name: `Product ${next(100_000)} (long descriptive name)`,
    cents: 100 + next(90_000),
    tags: [`t${next(20)}`, `t${next(20)}`],
  }));
}

/** The API (a stand-in). It sends an ETag with the catalog and answers 304 with no body when the client already has that version. */
const server = fakeServer((req): Reply => {
  backendRequests++;
  const send = (body: unknown, headers: Record<string, string> = {}): Reply => {
    bytesTransferred += JSON.stringify(body).length;
    return { body, headers };
  };
  if (req.method === 'POST') return { body: { receipt: ++receipts } }; // every view event gets its own receipt
  if (req.url === '/api/user') return send({ id: 7, name: 'Ada', plan: 'pro' });
  if (req.url === '/api/settings') return send({ theme: 'dark', pageSize: 25 });
  if (req.url === '/api/flags') return send({ beta: true, newCheckout: false });
  if (req.url === '/api/config')
    return send(
      { currency: 'EUR', locale: 'nl-NL', supportEmail: 'help@example.test' },
      { 'Cache-Control': 'max-age=300' },
    );
  if (req.url === '/api/catalog') {
    const etag = `"v${catalogVersion}"`;
    if (req.headers.get('If-None-Match') === etag) return { status: 304, headers: { ETag: etag } };
    return send(catalogBody(catalogVersion), { ETag: etag, 'Cache-Control': 'max-age=0, must-revalidate' });
  }
  const id = Number(req.url.split('/').pop());
  const next = createRng(id);
  return send({
    id,
    title: `Item ${next(10_000)}`,
    description: 'x'.repeat(1_500 + next(300)),
    stock: Array.from({ length: 20 }, () => next(100)),
  });
});

// ---- The company's audit policy, as shipped with the app: a JSON document.
const POLICY_JSON = JSON.stringify({
  version: 7,
  audit: { enabled: true, logBodies: false, redact: ['password', 'token'] },
  rules: Array.from({ length: 400 }, (_, i) => ({
    id: i,
    match: `/api/items/${i}*`,
    level: i % 3,
    owner: `team-${i % 17}`,
    note: 'reviewed by security '.repeat(3),
  })),
});

let policyParses = 0;
let bodySerializations = 0;
let policy: { audit: { enabled: boolean; logBodies: boolean } } | undefined;
const parsePolicy = () => {
  if (policy === undefined) {
    policyParses++;
    policy = JSON.parse(POLICY_JSON);
  }
  return policy!;
};

// ---- The audit interceptor: every request is checked against the policy, and every response is recorded.
const auditTrail: { url: string; bytes: number }[] = [];
const audit: HttpInterceptorFn = (req, next) => {
  const policy = parsePolicy(); // read once, kept
  if (!policy.audit.enabled) return next(req);
  return next(req).pipe(
    tap((event) => {
      if (!(event instanceof HttpResponse)) return;
      if (policy.audit.logBodies) console.log(req.url, structuredClone(event.body)); // only when asked for
      auditTrail.push({ url: req.url, bytes: -1 }); // the audit log never needs the body's size
    }),
  );
};

// ---- The app's other interceptors.
// GET requests are safe to share: while one is on its way, anyone asking for the same URL gets the same answer.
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
// A small HTTP cache that follows what the server says.
interface Stored {
  body: unknown;
  etag: string | null;
  freshUntil: number;
}
const stored = new Map<string, Stored>();
const httpCache: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') return next(req);
  const hit = stored.get(req.urlWithParams);
  if (hit && now < hit.freshUntil) return of(new HttpResponse({ status: 200, body: hit.body })); // still fresh: no request at all
  const conditional = hit?.etag ? req.clone({ setHeaders: { 'If-None-Match': hit.etag } }) : req; // stale: ask "has it changed?"
  return next(conditional).pipe(
    map((event) => {
      if (!(event instanceof HttpResponse)) return event;
      if (event.status === 304 && hit) {
        stored.set(req.urlWithParams, { ...hit, freshUntil: now });
        return new HttpResponse({ status: 200, body: hit.body });
      }
      const maxAge = /max-age=(\d+)/.exec(event.headers.get('Cache-Control') ?? '')?.[1];
      stored.set(req.urlWithParams, {
        body: event.body,
        etag: event.headers.get('ETag'),
        freshUntil: now + Number(maxAge ?? 0),
      });
      return event;
    }),
  );
};
const interceptors: HttpInterceptorFn[] = [audit, dedupeGets, httpCache];

// ---- Four widgets on each page. Each one loads what it needs, independently, when the page opens, and reports a view.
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

// A shopper opens six pages, one a minute. Each page shows four widgets, the catalog, the shop config and six item
// details. The catalog changes after the third page. This is the server side of a rendered page: a Node process has no
// browser cache in front of it.
export async function workload(): Promise<number> {
  backendRequests = 0;
  bytesTransferred = 0;
  receipts = 0;
  catalogVersion = 1;
  now = 0;
  policyParses = 0;
  bodySerializations = 0;
  policy = undefined;
  stored.clear();
  inFlight.clear();
  auditTrail.length = 0;
  return withApp(
    Root,
    'app-root',
    async (app) => {
      const http = app.injector.get(HttpClient);
      let checksum = 0;
      for (let page = 1; page <= 6; page++) {
        now = (page - 1) * 60;
        if (page === 4) catalogVersion = 2;
        const [widgets, catalog, config, details] = await Promise.all([
          Promise.all(['header', 'cart', 'recommendations', 'footer'].map((w) => loadWidget(http, w))),
          firstValueFrom(http.get<Item[]>('/api/catalog')),
          firstValueFrom(http.get<{ currency: string }>('/api/config')),
          Promise.all([1, 2, 3, 4, 5, 6].map((i) => firstValueFrom(http.get<Detail>(`/api/items/${i * 11}`)))),
        ]);
        for (const r of widgets) checksum = (checksum * 31 + (r >>> 0)) % 1_000_000_007;
        checksum =
          (checksum * 31 +
            hash32(`${catalog.length}:${catalog[0]!.name}:${catalog[catalog.length - 1]!.cents}:${config.currency}`)) %
          1_000_000_007;
        for (const d of details) checksum = (checksum * 31 + d.id + d.stock[3]!) % 1_000_000_007;
      }
      return (checksum + auditTrail.length) % 1_000_000_007;
    },
    [provideHttpClient(withInterceptors(interceptors)), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return {
    backendRequests,
    kilobytesTransferred: Math.round(bytesTransferred / 1024),
    policyParses,
    bodySerializations,
  };
}

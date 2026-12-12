// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import {
  HttpClient,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
  type HttpInterceptorFn,
} from '@angular/common/http';
import { Component } from '@angular/core';
import { firstValueFrom, map, of } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer, type Reply } from '../../../../labs-angular/src/fake-http.ts';

interface Item {
  id: number;
  name: string;
  cents: number;
  tags: string[];
}

let backendRequests = 0;
let bytesTransferred = 0;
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
  if (req.url === '/api/config') {
    const body = { currency: 'EUR', locale: 'nl-NL', supportEmail: 'help@example.test' };
    bytesTransferred += JSON.stringify(body).length;
    return { body, headers: { 'Cache-Control': 'max-age=300' } }; // fresh for five minutes
  }
  if (req.url === '/api/catalog') {
    const etag = `"v${catalogVersion}"`;
    if (req.headers.get('If-None-Match') === etag) return { status: 304, headers: { ETag: etag } }; // nothing to send
    const body = catalogBody(catalogVersion);
    bytesTransferred += JSON.stringify(body).length;
    return { body, headers: { ETag: etag, 'Cache-Control': 'max-age=0, must-revalidate' } };
  }
  return { status: 404 };
});

// ---- The app's interceptors: a small HTTP cache that follows what the server says.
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
const interceptors: HttpInterceptorFn[] = [httpCache];

@Component({ selector: 'app-root', template: '' })
class Root {}

// A kiosk page polls the catalog and the config once a minute for twelve minutes. The catalog changes twice, after the
// third and the eighth poll. This is the server side of a rendered page: a Node process has no browser cache in front of it.
export async function workload(): Promise<number> {
  backendRequests = 0;
  bytesTransferred = 0;
  catalogVersion = 1;
  now = 0;
  stored.clear();
  return withApp(
    Root,
    'app-root',
    async (app) => {
      const http = app.injector.get(HttpClient);
      let checksum = 0;
      for (let poll = 1; poll <= 12; poll++) {
        now = (poll - 1) * 60;
        if (poll === 4) catalogVersion = 2;
        if (poll === 9) catalogVersion = 3;
        const [catalog, config] = await Promise.all([
          firstValueFrom(http.get<Item[]>('/api/catalog')),
          firstValueFrom(http.get<{ currency: string }>('/api/config')),
        ]);
        checksum =
          (checksum * 31 +
            hash32(`${catalog.length}:${catalog[0]!.name}:${catalog[catalog.length - 1]!.cents}:${config.currency}`)) %
          1_000_000_007;
      }
      return checksum;
    },
    [provideHttpClient(withInterceptors(interceptors)), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { backendRequests, kilobytesTransferred: Math.round(bytesTransferred / 1024) };
}

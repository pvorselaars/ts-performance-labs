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
import { firstValueFrom, tap } from 'rxjs';
import { createRng } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

interface Item {
  id: number;
  title: string;
  description: string;
  cents: number;
  stock: number[];
}

// ---- The server (a stand-in): 1,200 items of about 2 kB each.
const server = fakeServer((req) => {
  const id = Number(req.url.split('/').pop());
  const next = createRng(id);
  const item: Item = {
    id,
    title: `Item ${next(10_000)}`,
    description: 'x'.repeat(1_500 + next(300)),
    cents: 100 + next(90_000),
    stock: Array.from({ length: 20 }, () => next(100)),
  };
  return { body: item };
}, 0);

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
const parsePolicy = () => {
  policyParses++;
  return JSON.parse(POLICY_JSON) as { audit: { enabled: boolean; logBodies: boolean } };
};
const sizeOf = (body: unknown) => {
  bodySerializations++;
  return JSON.stringify(body).length;
};

// ---- The audit interceptor: every request is checked against the policy, and every response is recorded.
const auditTrail: { url: string; bytes: number }[] = [];
const audit: HttpInterceptorFn = (req, next) => {
  const policy = parsePolicy();
  if (!policy.audit.enabled) return next(req);
  return next(req).pipe(
    tap((event) => {
      if (!(event instanceof HttpResponse)) return;
      const copy = structuredClone(event.body); // an untouched copy for the auditors
      const bytes = sizeOf(copy);
      if (policy.audit.logBodies) console.log(req.url, copy); // switched off in production
      auditTrail.push({ url: req.url, bytes });
    }),
  );
};

@Component({ selector: 'app-root', template: '' })
class Root {}

// A product grid loads 1,200 items, twenty at a time.
export async function workload(): Promise<number> {
  policyParses = 0;
  bodySerializations = 0;
  auditTrail.length = 0;
  return withApp(
    Root,
    'app-root',
    async (app) => {
      const http = app.injector.get(HttpClient);
      let checksum = 0;
      for (let first = 1; first <= 1_200; first += 20) {
        const items = await Promise.all(
          Array.from({ length: 20 }, (_, i) => firstValueFrom(http.get<Item>(`/api/items/${first + i}`))),
        );
        for (const item of items) checksum = (checksum * 31 + item.id + item.cents + item.stock[3]!) % 1_000_000_007;
      }
      return checksum + auditTrail.length;
    },
    [provideHttpClient(withInterceptors([audit])), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { policyParses, bodySerializations };
}

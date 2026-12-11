// A stand-in HTTP server for the Angular labs. Replaces the real HttpBackend, so HttpClient, interceptors and everything
// else in the app are the real thing, and only the network is fake: no sockets, no ports, nothing to flake.
import { HttpBackend, HttpHeaders, HttpResponse, type HttpEvent, type HttpRequest } from '@angular/common/http';
import type { Provider } from '@angular/core';
import { Observable } from 'rxjs';

export interface Reply { status?: number; body?: unknown; headers?: Record<string, string> }

/** `handler` runs once per request that reaches the "network"; the answer arrives after `latencyMs`. */
export function fakeServer(handler: (req: HttpRequest<unknown>) => Reply, latencyMs = 2): Provider {
  const backend: HttpBackend = {
    handle: (req) => new Observable<HttpEvent<unknown>>((subscriber) => {
      const reply = handler(req);
      const timer = setTimeout(() => {
        subscriber.next(new HttpResponse({ status: reply.status ?? 200, body: reply.body ?? null, headers: new HttpHeaders(reply.headers ?? {}), url: req.urlWithParams }));
        subscriber.complete();
      }, latencyMs);
      return () => clearTimeout(timer);
    }),
  };
  return { provide: HttpBackend, useValue: backend };
}

// boot.ts must come first: it loads the JIT compiler, which @angular/common needs when it is imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { AsyncPipe } from '@angular/common';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { BehaviorSubject, shareReplay, switchMap } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

interface Ticket {
  id: number;
  subject: string;
  priority: number;
  ageHours: number;
}

let backendRequests = 0;
let rowsCreated = 0;
let labelCalls = 0;
let refreshNo = 0;

/** The server (a stand-in): 120 open tickets; on every refresh the tickets are new objects and one of them has aged. */
const server = fakeServer((req) => {
  backendRequests++;
  if (req.url !== '/api/tickets') return { status: 404 };
  const next = createRng(42);
  const tickets: Ticket[] = Array.from({ length: 120 }, (_, i) => ({
    id: i + 1,
    subject: `Printer ${next(900) + 100} is offline`,
    priority: next(4),
    ageHours: next(72),
  }));
  tickets[refreshNo % 120]!.ageHours += 100;
  return { body: tickets };
}, 1);

@Component({
  selector: 'app-ticket-row',
  template: `<li [class.urgent]="t.priority === 3">{{ text }}</li>`,
})
class TicketRow {
  text = '';
  private _t!: Ticket;
  @Input({ required: true }) set t(value: Ticket) {
    this._t = value;
    this.text = this.label();
  }
  get t(): Ticket {
    return this._t;
  }
  constructor() {
    rowsCreated++;
  }
  label(): string {
    labelCalls++;
    const age = this.t.ageHours >= 48 ? `${Math.floor(this.t.ageHours / 24)} days` : `${this.t.ageHours} h`;
    return `#${this.t.id.toLocaleString('nl-NL')} ${this.t.subject} (P${this.t.priority}, ${age})`;
  }
}

@Component({
  selector: 'app-console',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AsyncPipe, TicketRow],
  template: `
    <h1>@if (tickets$ | async; as list) { {{ list.length }} open tickets } @else { loading }, {{ seconds }}s on shift</h1>
    <ul>
      @if (tickets$ | async; as list) {
        @for (t of list; track t.id) { <app-ticket-row [t]="t" /> }
      }
    </ul>
  `,
})
class ConsoleComponent {
  private http = inject(HttpClient);
  refresh$ = new BehaviorSubject(0);
  tickets$ = this.refresh$.pipe(
    switchMap(() => this.http.get<Ticket[]>('/api/tickets')),
    shareReplay(1),
  );
  seconds = 0;
}

const settle = () => new Promise<void>((r) => setTimeout(r, 8));

// An agent works with the console for six refreshes (one per poll). Between polls the shift clock ticks a few times.
export async function workload(): Promise<number> {
  backendRequests = 0;
  rowsCreated = 0;
  labelCalls = 0;
  refreshNo = 0;
  return withApp(
    ConsoleComponent,
    'app-console',
    async (app, doc) => {
      const page = app.components[0]!.instance as ConsoleComponent;
      app.tick();
      await settle();
      app.tick();
      for (let poll = 1; poll <= 6; poll++) {
        refreshNo = poll;
        page.refresh$.next(poll);
        await settle();
        app.tick();
        for (let s = 0; s < 4; s++) {
          page.seconds++;
          app.tick();
        }
      }
      return hash32(doc.body.textContent ?? '') >>> 0;
    },
    [provideHttpClient(), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { backendRequests, rowsCreated, labelCalls };
}

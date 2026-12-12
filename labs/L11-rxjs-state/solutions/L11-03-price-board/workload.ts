import { BehaviorSubject, map, shareReplay, type Observable } from 'rxjs';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Quote {
  seq: number;
  netCents: number;
  vatCents: number;
  rate: number;
}

const next0 = createRng(42);
const quotes: Quote[] = Array.from({ length: 1_500 }, (_, i) => {
  const netCents = 10_000 + next0(90_000),
    rate = 80 + next0(40);
  return { seq: i + 1, netCents, vatCents: Math.round(netCents * 0.21), rate };
});

let formatCalls = 0;
let glitches = 0;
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

// ---- The price store: one stream of quotes, and three selectors derived from it.
class PriceStore {
  readonly quote$ = new BehaviorSubject<Quote>(quotes[0]!);
  /** What the price panel shows: one function of one quote, worked out once and shared by every place that shows it. */
  readonly panel$: Observable<string> = this.quote$.pipe(
    map((q) => formatPanel(q.netCents, q.vatCents, q.rate)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}

// The same panel is shown in three places on the page (header, cart, checkout). 1,500 new quotes arrive.
export function workload(): number {
  formatCalls = 0;
  glitches = 0;
  current = quotes[0]!;
  const store = new PriceStore();
  const shown: string[] = ['', '', ''];
  const subscriptions = shown.map((_, place) =>
    store.panel$.subscribe((text) => {
      shown[place] = text;
    }),
  );
  for (const q of quotes) {
    current = q;
    store.quote$.next(q);
  }
  for (const s of subscriptions) s.unsubscribe();
  return hash32(shown.join('|')) >>> 0;
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { formatCalls, glitches };
}

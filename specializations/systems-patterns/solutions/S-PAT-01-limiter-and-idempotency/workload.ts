import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

const WindowMs = 5_000;
const Limit = 300; // requests per client per window
const IdempotencyTtlMs = 5_000;

let scans = 0;
let peakKeys = 0;
let calls = 0;

// ---- Sliding-window rate limiter: a client may make `Limit` requests in any `WindowMs`.
const hits = new Map<string, { times: number[]; head: number }>();
function allow(client: string, now: number): boolean {
  let h = hits.get(client);
  if (!h) {
    h = { times: [], head: 0 };
    hits.set(client, h);
  }
  // Timestamps only grow, so the expired ones are always at the front: step over them, each one exactly once.
  while (h.head < h.times.length && h.times[h.head]! <= now - WindowMs) {
    h.head++;
    scans++;
  }
  if (h.head > 1_024) {
    h.times = h.times.slice(h.head);
    h.head = 0;
  }
  const ok = h.times.length - h.head < Limit;
  if (ok) h.times.push(now);
  return ok;
}

// ---- Idempotency store: a request that repeats an earlier key within the TTL gets the stored answer back.
const answers = new Map<string, { at: number; answer: number }>();
function idempotent(key: string, now: number, compute: () => number): number {
  // Entries are in the order they were added, so the expired ones are at the front of the map: sweep now and then, not on every call.
  if ((++calls & 511) === 0)
    for (const [k, v] of answers) {
      if (now - v.at <= IdempotencyTtlMs) break;
      answers.delete(k);
    }
  const stored = answers.get(key);
  if (stored && now - stored.at <= IdempotencyTtlMs) return stored.answer;
  const answer = compute();
  answers.set(key, { at: now, answer });
  if (answers.size > peakKeys) peakKeys = answers.size;
  return answer;
}

interface Req {
  client: string;
  key: string;
  at: number;
}

function createTraffic(count: number): Req[] {
  const next = createRng(42);
  const reqs: Req[] = [];
  for (let i = 0; i < count; i++) {
    const heavy = next(10) < 4; // two heavy clients send four in ten requests
    const client = heavy ? `heavy-${next(2)}` : `client-${next(300)}`;
    const retry = i > 20 && next(10) === 0; // one in ten repeats a recent key
    reqs.push({ client, key: retry ? reqs[i - 1 - next(20)]!.key : `key-${i}`, at: i }); // one request per ms
  }
  return reqs;
}

export function workload(): number {
  hits.clear();
  answers.clear();
  scans = 0;
  peakKeys = 0;
  calls = 0;
  let checksum = 0,
    computed = 0;
  for (const r of createTraffic(40_000)) {
    if (!allow(r.client, r.at)) {
      checksum = (checksum * 31 + 7) % 1_000_000_007;
      continue;
    }
    const answer = idempotent(r.key, r.at, () => {
      computed++;
      return hash32(r.key) % 1_000;
    });
    checksum = (checksum * 31 + answer) % 1_000_000_007;
  }
  return checksum * 100_000 + computed;
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { scans, peakKeys };
}

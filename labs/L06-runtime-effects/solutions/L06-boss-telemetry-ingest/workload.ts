import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Event {
  id: number;
  host: string;
  level: number;
  ms: number;
  token: string;
  agent: string;
  trace: string;
}

const Levels = ['debug', 'info', 'warn', 'error'];

function createEvents(count: number): Event[] {
  const next = createRng(42);
  const events: Event[] = [];
  for (let i = 0; i < count; i++) {
    events.push({
      id: i + 1,
      host: `host-${next(40)}`,
      level: next(4),
      ms: next(5_000),
      token: `tok-${next(1_000_000)}`,
      agent: `agent/${next(30)}`,
      trace: `t${next(1_000_000)}`,
    });
  }
  return events;
}

// Step 1: personal data must not travel on. The token and the agent are removed.
function scrub(e: Event): Event {
  return { id: e.id, host: e.host, level: e.level, ms: e.ms, token: '', agent: '', trace: e.trace };
}

// Step 2: one line of text per event, in the format the log shipper wants.
const formatLine = (e: Event): string => e.host + ' ' + Levels[e.level] + ' ' + e.ms + 'ms ' + e.trace;

// Step 3: the intake queue. Events are taken in arrival order and shipped; each one is read several times on the way.
export function workload(): number {
  const incoming = createEvents(80_000);
  let head = 0;
  let checksum = 0;
  while (head < incoming.length) {
    const e = scrub(incoming[head++]);
    const line = formatLine(e);
    for (let k = 0; k < 6; k++)
      checksum = (checksum * 31 + e.ms + e.level + e.host.length + e.trace.length + line.length) % 1_000_000_007;
  }
  return checksum;
}

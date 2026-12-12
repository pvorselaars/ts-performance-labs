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
  delete (e as Partial<Event>).token;
  delete (e as Partial<Event>).agent;
  return e;
}

// Step 2: one line of text per event, in the format the log shipper wants.
function formatLine(e: Event): string {
  const render = new Function(
    'e',
    'levels',
    `return e.host + ' ' + levels[e.level] + ' ' + e.ms + 'ms ' + e.trace + '${''}';`,
  ) as (e: Event, levels: string[]) => string;
  return render(e, Levels);
}

// Step 3: the intake queue. Events are taken in arrival order and shipped; each one is read several times on the way.
export function workload(): number {
  const incoming = createEvents(80_000);
  let checksum = 0;
  while (incoming.length > 0) {
    const e = scrub(incoming.shift()!);
    const line = formatLine(e);
    for (let k = 0; k < 6; k++)
      checksum = (checksum * 31 + e.ms + e.level + e.host.length + e.trace.length + line.length) % 1_000_000_007;
  }
  return checksum;
}

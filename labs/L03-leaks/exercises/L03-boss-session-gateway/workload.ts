import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Request {
  id: number;
  user: number;
}
export interface Session {
  id: number;
  close(): void;
}

// ---- Per-request summary, shared by the logger and the handler, so it is worked out once and remembered.
const memo = new Map<Request, number[]>();

export function summarize(req: Request): number[] {
  const hit = memo.get(req);
  if (hit !== undefined) return hit;
  const summary: number[] = [];
  for (let i = 0; i < 700; i++) summary.push((req.id * 31 + req.user * 7 + i * 17) % 1000);
  memo.set(req, summary);
  return summary;
}

// ---- The support menu keeps one entry per session that has ever been opened: an id and a label.
const registry: { id: number; describe: () => string }[] = [];

// ---- A refresh job for the live items of one session.
function startRefresh(req: Request): ReturnType<typeof setInterval> {
  const live = Array.from({ length: 150 }, (_, i) => ({ id: i, label: `item-${req.id}-${i}` }));
  const refresh = setInterval(() => live.length, 60_000);
  refresh.unref();
  return refresh;
}

export function openSession(req: Request): Session {
  const summary = summarize(req);
  const history = Array.from({ length: 800 }, (_, i) => (req.id * 13 + i) % 1_000);
  const total = () => history.reduce((a, b) => a + b, 0);
  const label = `session ${req.id}: ${total()} (${summary[3]})`;
  registry.push({ id: req.id, describe: () => label });

  const refresh = startRefresh(req);
  return {
    id: req.id,
    close() {
      // nothing to release
    },
  };
}

function createRequests(count: number): Request[] {
  const next = createRng(42);
  const requests: Request[] = [];
  for (let i = 0; i < count; i++) requests.push({ id: i + 1, user: next(5_000) });
  return requests;
}

// One batch: open a session per request, use it, close it. The requests and sessions are not needed afterwards.
export function workload(): number {
  const sessions: Session[] = [];
  let checksum = 0;
  for (const req of createRequests(1_500)) {
    const s = openSession(req);
    checksum = (checksum * 31 + summarize(req)[9] + s.id) % 1_000_000_007;
    sessions.push(s);
  }
  for (const s of sessions) s.close();
  for (const e of registry.slice(-5)) checksum = (checksum * 31 + e.describe().length) % 1_000_000_007;
  return checksum;
}

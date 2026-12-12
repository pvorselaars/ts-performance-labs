import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Request {
  id: number;
  userId: number;
  path: string;
}
export interface Summary {
  userId: number;
  path: string;
  trace: number[];
}

// The logger and the handler both need the summary of a request, so it is worked out once and remembered. A WeakMap
// lets a summary go as soon as its request does.
const memo = new WeakMap<Request, Summary>();

export function summarize(req: Request): Summary {
  const hit = memo.get(req);
  if (hit !== undefined) return hit;
  const trace: number[] = [];
  for (let i = 0; i < 120; i++) trace.push((req.id * 31 + i * 17) % 1000);
  const summary: Summary = { userId: req.userId, path: req.path, trace };
  memo.set(req, summary);
  return summary;
}

function createRequests(count: number): Request[] {
  const next = createRng(42);
  const requests: Request[] = [];
  for (let i = 0; i < count; i++) requests.push({ id: i + 1, userId: next(5_000), path: `/api/items/${next(1_000)}` });
  return requests;
}

// One batch of traffic. The requests are not needed once the batch is done.
export function workload(): number {
  let checksum = 0;
  for (const req of createRequests(20_000)) {
    const logged = summarize(req);
    const handled = summarize(req);
    checksum = (checksum * 31 + logged.trace[7] + handled.trace.length + handled.userId) % 1_000_000_007;
  }
  return checksum;
}

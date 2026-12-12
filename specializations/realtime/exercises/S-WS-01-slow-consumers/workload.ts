import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Update {
  seq: number;
  prices: number[];
}

let serializations = 0;
let peakBufferedKB = 0;

// ---- A stand-in for a WebSocket: `send` queues bytes, the network drains `rate` bytes per tick, and a message counts as
// delivered when its last byte has gone. `bufferedAmount` is what is still queued, as on the real thing.
class Socket {
  private queue: { seq: number; text: string; left: number }[] = [];
  bufferedAmount = 0;
  received = 0; // the newest update that reached the client
  pending: string | undefined;
  pendingSeq = 0;
  readonly rate: number;
  constructor(rate: number) {
    this.rate = rate;
  }
  send(seq: number, text: string): void {
    this.queue.push({ seq, text, left: text.length });
    this.bufferedAmount += text.length;
  }
  drain(): void {
    let budget = this.rate;
    while (budget > 0 && this.queue.length > 0) {
      const head = this.queue[0]!;
      const n = Math.min(budget, head.left);
      head.left -= n;
      budget -= n;
      this.bufferedAmount -= n;
      if (head.left === 0) {
        this.received = head.seq;
        this.queue.shift();
      }
    }
  }
}

function createSockets(): Socket[] {
  const next = createRng(42);
  return Array.from({ length: 300 }, () => new Socket(next(5) === 0 ? 100 : 4_000)); // one client in five is on a bad connection
}

function createUpdates(): Update[] {
  const next = createRng(7);
  return Array.from({ length: 400 }, (_, i) => ({
    seq: i + 1,
    prices: Array.from({ length: 120 }, () => 1_000 + next(90_000)),
  }));
}

/** Sends one update to every connected client. */
function broadcast(sockets: Socket[], update: Update): void {
  for (const socket of sockets) {
    serializations++;
    socket.send(update.seq, JSON.stringify(update));
  }
}

function totalBufferedKB(sockets: Socket[]): number {
  return sockets.reduce((sum, s) => sum + s.bufferedAmount, 0) / 1024;
}

// A price feed publishes 400 updates, one per network tick; afterwards the network keeps draining until it is empty.
export function workload(): number {
  serializations = 0;
  peakBufferedKB = 0;
  const sockets = createSockets();
  for (const update of createUpdates()) {
    broadcast(sockets, update);
    for (const s of sockets) s.drain();
    peakBufferedKB = Math.max(peakBufferedKB, totalBufferedKB(sockets));
  }
  for (let tick = 0; tick < 100_000 && sockets.some((s) => s.bufferedAmount > 0 || s.pending !== undefined); tick++)
    for (const s of sockets) s.drain();
  return hash32(sockets.map((s) => s.received).join(',')) >>> 0;
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { serializations, peakBufferedKB: Math.round(peakBufferedKB) };
}

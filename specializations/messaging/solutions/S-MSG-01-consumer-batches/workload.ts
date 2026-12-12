import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

interface Message {
  id: number;
  payload: string;
}

let dbWrites = 0;
let failedWrites = 0;

class PoisonError extends Error {
  readonly id: number;
  constructor(id: number) {
    super(`message ${id} cannot be stored`);
    this.id = id;
  }
}

// ---- The database (a stand-in): one round trip per call, about a millisecond whatever the number of rows. Some
// messages are poison: the database always rejects them.
const stored: number[] = [];
const POISON = new Set([17, 120, 244]);
async function dbWrite(rows: Message[]): Promise<void> {
  dbWrites++;
  await new Promise<void>((resolve) => setTimeout(resolve, 1));
  for (const row of rows)
    if (POISON.has(row.id)) {
      failedWrites++;
      throw new PoisonError(row.id);
    }
  for (const row of rows) stored.push(row.id);
}

function createQueue(): Message[] {
  const next = createRng(42);
  return Array.from({ length: 300 }, (_, id) => ({ id, payload: `event-${next(1_000_000)}` }));
}

const BatchSize = 50;

/** The consumer: stores messages in batches. A message the database names as poison is set aside at once (retrying
 *  cannot help), and the rest of the batch is stored in the next round trip. */
async function consume(queue: Message[], deadLetters: number[]): Promise<void> {
  for (let first = 0; first < queue.length; first += BatchSize) {
    let batch = queue.slice(first, first + BatchSize);
    while (batch.length > 0) {
      try {
        await dbWrite(batch);
        break;
      } catch (e) {
        const id = (e as PoisonError).id;
        deadLetters.push(id);
        batch = batch.filter((m) => m.id !== id);
      }
    }
  }
}

export async function workload(): Promise<number> {
  dbWrites = 0;
  failedWrites = 0;
  stored.length = 0;
  const deadLetters: number[] = [];
  await consume(createQueue(), deadLetters);
  return hash32(`${stored.join(',')}|${deadLetters.sort((a, b) => a - b).join(',')}`) >>> 0;
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { dbWrites, failedWrites };
}

import { setImmediate as yieldToLoop, setTimeout as sleep } from 'node:timers/promises';
import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Row {
  id: number;
  account: string;
  cents: number;
}
export interface Account {
  id: string;
  discountPct: number;
}

// ---- The account service (a stand-in; not yours to change). About 4 ms per call; it turns callers away once 8 are in flight.
const LatencyMs = 4;
const MaxInFlight = 8;
let inFlight = 0;
export async function fetchAccount(id: string): Promise<Account> {
  if (inFlight >= MaxInFlight) throw new Error(`503 overloaded (${inFlight} in flight)`);
  inFlight++;
  try {
    await sleep(LatencyMs);
    return { id, discountPct: (id.length * 3) % 20 };
  } finally {
    inFlight--;
  }
}

// ---- The upload: one JSON object per line, as a single string.
function createUpload(lines: number): string {
  const next = createRng(42);
  const out: string[] = [];
  for (let i = 0; i < lines; i++)
    out.push(JSON.stringify({ id: i + 1, account: `acct-${next(160)}`, cents: next(100_000) }));
  return out.join('\n');
}
const UPLOAD = createUpload(120_000);

// A: look up every distinct account the upload mentions.
export async function lookupAccounts(ids: string[]): Promise<Map<string, Account>> {
  const found: Account[] = new Array(ids.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < ids.length) {
      const i = next++;
      found[i] = await fetchAccount(ids[i]);
    }
  }
  await Promise.all(Array.from({ length: MaxInFlight }, worker));
  return new Map(ids.map((id, i) => [id, found[i]]));
}

// B: turn the upload into rows.
const SliceChars = 128 * 1024;
export async function parseUpload(upload: string): Promise<Row[]> {
  const rows: Row[] = [];
  let pos = 0;
  while (pos < upload.length) {
    let end = upload.indexOf('\n', pos + SliceChars);
    if (end === -1) end = upload.length;
    for (const row of JSON.parse(`[${upload.slice(pos, end).replaceAll('\n', ',')}]`) as Row[]) rows.push(row);
    pos = end + 1;
    await yieldToLoop();
  }
  return rows;
}

// C: apply the pricing rule to every row and fold the results into one number.
async function applyRule(row: Row, account: Account): Promise<number> {
  let salt = row.cents;
  for (let k = 0; k < 25; k++) salt = (salt * 33 + k) % 2_147_483_647;
  return Math.round(row.cents * (1 - account.discountPct / 100)) + (salt & 1);
}

export async function drain(rows: Row[], accounts: Map<string, Account>): Promise<number> {
  let checksum = 0;
  for (let i = 0; i < rows.length; i++) {
    checksum = (checksum * 31 + (await applyRule(rows[i], accounts.get(rows[i].account)!))) % 1_000_000_007;
    if (i % 4_000 === 3_999) await yieldToLoop(); // awaiting a resolved promise does not let timers or I/O run; this does
  }
  return checksum;
}

// Run
export async function workload(): Promise<number> {
  const rows = await parseUpload(UPLOAD);
  const accounts = await lookupAccounts([...new Set(rows.map((r) => r.account))]);
  return (await drain(rows, accounts)) * 1_000 + accounts.size;
}

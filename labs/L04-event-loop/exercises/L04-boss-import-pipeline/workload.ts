import { setTimeout as sleep } from 'node:timers/promises';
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
  const accounts = new Map<string, Account>();
  for (const id of ids) accounts.set(id, await fetchAccount(id));
  return accounts;
}

// B: turn the upload into rows.
export async function parseUpload(upload: string): Promise<Row[]> {
  return JSON.parse(`[${upload.split('\n').join(',')}]`) as Row[];
}

// C: apply the pricing rule to every row and fold the results into one number.
async function applyRule(row: Row, account: Account): Promise<number> {
  let salt = row.cents;
  for (let k = 0; k < 25; k++) salt = (salt * 33 + k) % 2_147_483_647;
  return Math.round(row.cents * (1 - account.discountPct / 100)) + (salt & 1);
}

export async function drain(rows: Row[], accounts: Map<string, Account>): Promise<number> {
  let checksum = 0;
  for (const row of rows)
    checksum = (checksum * 31 + (await applyRule(row, accounts.get(row.account)!))) % 1_000_000_007;
  return checksum;
}

// Run
export async function workload(): Promise<number> {
  const rows = await parseUpload(UPLOAD);
  const accounts = await lookupAccounts([...new Set(rows.map((r) => r.account))]);
  return (await drain(rows, accounts)) * 1_000 + accounts.size;
}

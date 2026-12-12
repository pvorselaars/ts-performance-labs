import { setImmediate } from 'node:timers/promises';
import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Row {
  id: number;
  account: string;
  tags: string[];
  amountCents: number;
}

// An uploaded report: one JSON object per line (about 14 MB). It arrives as a single string.
function createUpload(lines: number): string {
  const next = createRng(42);
  const out: string[] = [];
  for (let i = 0; i < lines; i++) {
    const row: Row = {
      id: i + 1,
      account: `acct-${next(5_000)}`,
      tags: [`t${next(20)}`, `t${next(20)}`],
      amountCents: next(1_000_000),
    };
    out.push(JSON.stringify(row));
  }
  return out.join('\n');
}
const UPLOAD = createUpload(150_000);

// Turns the upload into rows, a slice at a time, and lets the event loop run between slices.
const SliceChars = 256 * 1024;
export async function parseUpload(upload: string): Promise<Row[]> {
  const rows: Row[] = [];
  let pos = 0;
  while (pos < upload.length) {
    let end = upload.indexOf('\n', pos + SliceChars);
    if (end === -1) end = upload.length;
    rows.push(...(JSON.parse(`[${upload.slice(pos, end).replaceAll('\n', ',')}]`) as Row[]));
    pos = end + 1;
    await setImmediate();
  }
  return rows;
}

// Everything else the service is doing at the same time depends on the event loop getting a turn.
export async function workload(): Promise<number> {
  const rows = await parseUpload(UPLOAD);
  let checksum = 0;
  for (const row of rows) checksum = (checksum * 31 + row.amountCents + row.tags.length) % 1_000_000_007;
  return checksum * 1_000_003 + rows.length;
}

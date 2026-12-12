import { createReadStream } from 'node:fs';

export interface Group { count: number; size: number }
interface Header { snapshot: { meta: { node_fields: string[]; node_types: (string[] | string)[] } } }

const bytes = (s: string): number[] => [...Buffer.from(s)];
const NODES = bytes('"nodes":['), STRINGS = bytes('"strings":[');
const endsWith = (win: number[], tok: number[]): boolean => tok.every((b, i) => win[win.length - tok.length + i] === b);

/**
 * Live objects grouped by constructor name (other kinds by kind, e.g. "(string)"), with count and self size in bytes.
 * Streams the file in one pass: a snapshot of a leaking program is easily a gigabyte, more than JSON.parse can take.
 */
export async function groups(file: string): Promise<Map<string, Group>> {
  const S = { Header: 0, Nodes: 1, Skip: 2, Strings: 3, Done: 4 } as const;
  let state: number = S.Header;
  const win: number[] = [];                       // the last few bytes, to spot a section marker across chunk boundaries
  const head: number[] = [];
  let types: string[] = [], width = 0, iType = 0, iName = 0, iSize = 0;
  // Nodes: the number being read, which field of the record it is, and the running totals per (type, name index).
  let num = 0, inNum = false, field = 0, rType = 0, rName = 0, rSize = 0;
  const byKey = new Map<number, Group>();         // key = nameIndex * 32 + type
  // Strings: only the names of objects are needed, so every other string is skipped without being decoded.
  let wanted: Set<number> | undefined;
  let strIndex = 0, inStr = false, esc = false;
  let cur: number[] = [];
  const names = new Map<number, string>();

  for await (const chunk of createReadStream(file) as AsyncIterable<Buffer>) {
    for (let p = 0; p < chunk.length; p++) {
      const b = chunk[p]!;
      switch (state) {
        case S.Header:
          head.push(b); win.push(b); if (win.length > 16) win.shift();
          if (endsWith(win, NODES)) {
            const text = Buffer.from(head.slice(0, head.length - NODES.length)).toString('utf8').replace(/[,\s]+$/, '') + '}';
            const meta = (JSON.parse(text) as Header).snapshot.meta;
            const f = meta.node_fields;
            width = f.length; iType = f.indexOf('type'); iName = f.indexOf('name'); iSize = f.indexOf('self_size');
            types = meta.node_types[iType] as string[];
            state = S.Nodes;
          }
          break;
        case S.Nodes:
          if (b >= 48 && b <= 57) { num = num * 10 + (b - 48); inNum = true; break; }
          if (inNum) {
            if (field === iType) rType = num; else if (field === iName) rName = num; else if (field === iSize) rSize = num;
            if (++field === width) {
              field = 0;
              const key = rName * 32 + rType;
              const g = byKey.get(key);
              if (g) { g.count++; g.size += rSize; } else byKey.set(key, { count: 1, size: rSize });
            }
            num = 0; inNum = false;
          }
          if (b === 93 /* ] */) {
            wanted = new Set();
            for (const key of byKey.keys()) { const t = types[key % 32]!; if (t === 'object' || t === 'closure') wanted.add(Math.floor(key / 32)); }
            win.length = 0; state = S.Skip;
          }
          break;
        case S.Skip:
          win.push(b); if (win.length > 16) win.shift();
          if (endsWith(win, STRINGS)) state = S.Strings;
          break;
        case S.Strings:
          if (!inStr) {
            if (b === 34) { inStr = true; esc = false; cur = []; }
            else if (b === 93) state = S.Done;
            break;
          }
          if (esc) esc = false;
          else if (b === 92) esc = true;
          else if (b === 34) {
            if (wanted!.has(strIndex)) names.set(strIndex, JSON.parse('"' + Buffer.from(cur).toString('utf8') + '"') as string);
            strIndex++; inStr = false;
            break;
          }
          if (wanted!.has(strIndex)) cur.push(b);
          break;
        case S.Done:
          break;
      }
    }
  }
  if (state === S.Header) throw new Error(`${file} is not a .heapsnapshot (no "nodes" section found)`);

  const out = new Map<string, Group>();
  for (const [key, g] of byKey) {
    const t = types[key % 32]!;
    const name = t === 'object' || t === 'closure' ? names.get(Math.floor(key / 32)) || '(anonymous)' : `(${t})`;
    const o = out.get(name) ?? { count: 0, size: 0 };
    o.count += g.count; o.size += g.size;
    out.set(name, o);
  }
  return out;
}

const kb = (n: number): string => `${n >= 0 ? '+' : ''}${(n / 1024).toFixed(1)}`;

/** What grew between two snapshots, by constructor: the first place to look for a leak. */
export async function snapshotDiff(fileA: string, fileB: string, top: number): Promise<string[]> {
  const [a, b] = await Promise.all([groups(fileA), groups(fileB)]);
  const rows = [...new Set([...a.keys(), ...b.keys()])].map(k => {
    const x = a.get(k) ?? { count: 0, size: 0 }, y = b.get(k) ?? { count: 0, size: 0 };
    return { k, x, y, dSize: y.size - x.size, dCount: y.count - x.count };
  }).filter(r => r.dSize !== 0 || r.dCount !== 0).sort((p, q) => q.dSize - p.dSize);
  const sum = (m: Map<string, Group>): number => [...m.values()].reduce((t, g) => t + g.size, 0);
  const out = [`A  ${fileA}  (${(sum(a) / 1048576).toFixed(1)} MB live)`, `B  ${fileB}  (${(sum(b) / 1048576).toFixed(1)} MB live)`, '',
    'Growth by constructor, biggest first (self size: the object itself, not what it points to)',
    ` count A  count B   change   size change KB  constructor`];
  for (const r of rows.slice(0, top))
    out.push(`${String(r.x.count).padStart(8)} ${String(r.y.count).padStart(8)} ${((r.dCount >= 0 ? '+' : '') + r.dCount).padStart(8)} ${kb(r.dSize).padStart(14)}  ${r.k}`);
  if (!rows.length) out.push('  no difference');
  out.push('', 'Growth is not proof of a leak. For *why* it is still alive, open the snapshot in Chrome DevTools (Memory) and read the Retainers.');
  return out;
}

import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { repoRoot } from './lib.ts';

interface CallFrame { functionName: string; url: string; lineNumber: number; columnNumber: number }
interface CpuProfile {
  startTime: number; endTime: number; samples: number[];
  nodes: { id: number; callFrame: CallFrame; children?: number[]; positionTicks?: { line: number; ticks: number }[] }[];
}

export interface FnStat { key: string; name: string; where: string; self: number; total: number }
export interface Analysis { file: string; samples: number; ms: number; fns: Map<string, FnStat>; lines: Map<string, { where: string; url: string; line: number; ticks: number }> }

const load = (file: string): CpuProfile => JSON.parse(readFileSync(file, 'utf8')) as CpuProfile;

/**
 * `path:line:col` (1-based, repo-relative) for project files: WebStorm turns that into a link in the Run and Terminal
 * tools. Node strips types without moving anything, so these positions are already the .ts positions.
 */
function where(url: string, line?: number, col?: number): string {
  if (!url) return '';
  let shown = url;
  if (url.startsWith('file://')) {
    const rel = relative(repoRoot, fileURLToPath(url)).split('\\').join('/');
    shown = rel.startsWith('..') ? fileURLToPath(url) : rel;
  }
  if (line === undefined || line < 0) return shown;
  return `${shown}:${line + 1}${col === undefined || col < 0 ? '' : `:${col + 1}`}`;
}

export function analyze(file: string): Analysis {
  const p = load(file);
  const byId = new Map(p.nodes.map(n => [n.id, n]));
  const parent = new Map<number, number>();
  for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);

  const selfById = new Map<number, number>();
  for (const id of p.samples) selfById.set(id, (selfById.get(id) ?? 0) + 1);

  const fns = new Map<string, FnStat>();
  const stat = (f: CallFrame): FnStat => {
    const name = f.functionName || '(anonymous)';
    // Named functions are keyed without their position so a diff still matches them after lines move; anonymous ones need it.
    // An exercise and its solution count as the same place, so you can diff one against the other.
    const url = f.url.replace('/solutions/', '/exercises/');
    const key = f.functionName ? `${url}\t${f.functionName}` : `${url}\t${f.lineNumber}:${f.columnNumber}`;
    let s = fns.get(key);
    if (!s) fns.set(key, s = { key, name, where: where(f.url, f.lineNumber, f.columnNumber), self: 0, total: 0 });
    return s;
  };

  const lines = new Map<string, { where: string; url: string; line: number; ticks: number }>();
  for (const n of p.nodes) {
    for (const { line, ticks } of n.positionTicks ?? []) {
      const k = `${n.callFrame.url}\t${line}`;
      const e = lines.get(k) ?? { where: where(n.callFrame.url, line - 1), url: n.callFrame.url, line, ticks: 0 };
      e.ticks += ticks;
      lines.set(k, e);
    }
    const self = selfById.get(n.id);
    if (!self) continue;
    stat(n.callFrame).self += self;
    // Total: the samples under a function, counted once even when it recurses.
    const seen = new Set<string>();
    for (let id: number | undefined = n.id; id !== undefined; id = parent.get(id)) {
      const s = stat(byId.get(id)!.callFrame);
      if (!seen.has(s.key)) { seen.add(s.key); s.total += self; }
    }
  }
  return { file, samples: p.samples.length, ms: (p.endTime - p.startTime) / 1000, fns, lines };
}

const pct = (n: number, of: number): string => `${(n / of * 100).toFixed(1)}%`.padStart(6);
const isEngine = (s: FnStat): boolean => s.name.startsWith('(') && s.name !== '(anonymous)';

function lineSource(a: Analysis): (url: string, line: number) => string {
  const cache = new Map<string, string[]>();
  return (url, line) => {
    if (!url.startsWith('file://')) return '';
    if (!cache.has(url)) {
      try { cache.set(url, readFileSync(fileURLToPath(url), 'utf8').split('\n')); } catch { cache.set(url, []); }
    }
    return (cache.get(url)![line - 1] ?? '').trim();
  };
}

function lineRows(a: Analysis, top: number): string[] {
  const src = lineSource(a);
  return [...a.lines.values()].filter(l => l.url).sort((x, y) => y.ticks - x.ticks).slice(0, top)
    .map(l => `${pct(l.ticks, a.samples)}  ${String(l.ticks).padStart(6)}  ${l.where.padEnd(52)} ${src(l.url, l.line)}`);
}

/** The hottest source lines (V8 `positionTicks`), which neither Chrome DevTools nor the Firefox Profiler shows. */
export function hotLines(file: string, top: number): string[] {
  const a = analyze(file);
  return [`${a.samples} samples in ${file}`, ...lineRows(a, top)];
}

/** Top functions by self time, plus the hot lines, every location printed as a clickable path:line:col. */
export function report(file: string, top: number): string[] {
  const a = analyze(file);
  const fns = [...a.fns.values()];
  const out = [`${a.samples} samples over ${a.ms.toFixed(0)} ms in ${file}`, '', 'Hottest functions by self time (what they do themselves; callees excluded)'];
  out.push(' self%  total%  function                            location');
  for (const f of fns.filter(f => f.self > 0).sort((x, y) => y.self - x.self).slice(0, top))
    out.push(`${pct(f.self, a.samples)} ${pct(f.total, a.samples)}  ${f.name.slice(0, 34).padEnd(34)}  ${f.where}`);
  out.push('', 'Hottest functions by total time (including callees; entry points always rank high)');
  out.push(' self%  total%  function                            location');
  for (const f of fns.filter(f => !isEngine(f) && f.total > 0).sort((x, y) => y.total - x.total).slice(0, top))
    out.push(`${pct(f.self, a.samples)} ${pct(f.total, a.samples)}  ${f.name.slice(0, 34).padEnd(34)}  ${f.where}`);
  out.push('', 'Hottest lines');
  out.push(...lineRows(a, top));
  return out;
}

/** Compare two profiles by share of samples, so runs of different length (--seconds) still compare fairly. */
export function diff(fileA: string, fileB: string, top: number): string[] {
  const a = analyze(fileA), b = analyze(fileB);
  const keys = new Set([...a.fns.keys(), ...b.fns.keys()]);
  const rows = [...keys].map(k => {
    const x = a.fns.get(k), y = b.fns.get(k);
    const sa = (x?.self ?? 0) / a.samples * 100, sb = (y?.self ?? 0) / b.samples * 100;
    return { f: (y ?? x)!, sa, sb, d: sb - sa, new: !x, gone: !y };
  }).filter(r => Math.abs(r.d) >= 0.05).sort((p, q) => Math.abs(q.d) - Math.abs(p.d)).slice(0, top);

  const fmt = (n: number): string => `${n.toFixed(1)}%`.padStart(6);
  const out = [
    `A  ${a.samples} samples over ${a.ms.toFixed(0)} ms  ${fileA}`,
    `B  ${b.samples} samples over ${b.ms.toFixed(0)} ms  ${fileB}`,
    '', 'Self-time share per function, largest change first (pp = percentage points of the whole profile)',
    '     A       B   change  function                            location',
  ];
  for (const r of rows) {
    const note = r.new ? '  (new)' : r.gone ? '  (gone)' : '';
    out.push(`${fmt(r.sa)} ${fmt(r.sb)} ${((r.d >= 0 ? '+' : '') + r.d.toFixed(1) + 'pp').padStart(8)}  ${r.f.name.slice(0, 34).padEnd(34)}  ${r.f.where}${note}`);
  }
  const user = (x: Analysis): Set<string> => new Set([...x.fns.values()].filter(f => f.self > 0 && !isEngine(f) && f.where.startsWith('labs')).map(f => f.where.replace('/solutions/', '/exercises/').split('/').slice(0, 4).join('/')));
  const ua = user(a), ub = user(b);
  if (ua.size && ub.size && ![...ua].some(k => ub.has(k))) out.splice(2, 0, '', 'Warning: these profiles come from different exercises, so the comparison is not meaningful.');
  if (!rows.length) out.push('  no function changed by 0.05pp or more');
  out.push('', 'Shares, not milliseconds: if the work got faster the same program spends its time in what is left, so read a drop in',
    'the hot function together with the run times from `npm run lab -- run <id>`.');
  return out;
}

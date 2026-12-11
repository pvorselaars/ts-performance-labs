// Entry point for exercises that need a real browser (layout, paint): the workload is bundled for the browser, run inside
// headless Chrome (`--dump-dom` prints the page after its scripts have run), and the numbers come back through the DOM.
// Layout is what these exercises are about, and there is no layout under Node, so time is the measurement here.
//
//   npm run lab -- run L10-03            warm up, measure, PASS/FAIL like any other exercise
//   npm run lab -- run L10-03 --page     also write the page to .lab/browser/ and print its file:// URL, to open in Chrome and profile
//
// Chrome is found through $CHROME_BIN, or google-chrome / chromium / chromium-browser / chrome on the PATH.
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LabSpec } from '../../src/harness-node/lab.ts';

const root = join(import.meta.dirname, '..', '..');

function findChrome(): string | undefined {
  const candidates = [process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'].filter((c): c is string => !!c);
  return candidates.find((c) => spawnSync(c, ['--version'], { stdio: 'ignore' }).status === 0);
}

interface PageResult { checksum: number; times: number[]; firstMs: number; counts: Record<string, number>; error?: string }

export async function runBrowserFromDir(dir: string, args: string[]): Promise<number> {
  const isSolution = dir.split(sep).includes('solutions');
  const specDir = isSolution ? join(dir, '..', '..', 'exercises', basename(dir)) : dir;
  const { spec } = await import(pathToFileURL(join(specDir, 'spec.ts')).href) as { spec: LabSpec };
  console.log(`== ${spec.name} ==`);

  const outDir = join(root, '.lab', 'browser');
  mkdirSync(outDir, { recursive: true });
  const prefix = `${isSolution ? 's' : 'e'}-${basename(dir)}`;
  const bundle = join(outDir, `${prefix}.js`);
  await build({ entryPoints: [join(dir, 'workload.ts')], outfile: bundle, bundle: true, platform: 'browser', format: 'iife', globalName: 'lab', target: 'es2022', logLevel: 'warning', sourcemap: 'inline', tsconfig: join(import.meta.dirname, '..', 'tsconfig.json') });

  const warmup = spec.warmupRuns ?? 2, measured = spec.measuredRuns ?? 5;
  const page = join(outDir, `${prefix}.html`);
  writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head><body>
<pre id="lab-status">running...</pre>
<script src="${prefix}.js"></script>
<script>
(function () {
  var out = { checksum: 0, times: [], firstMs: 0, counts: {} };
  try {
    for (var i = 0; i < ${warmup}; i++) { var t0 = performance.now(); out.checksum = lab.workload(); if (i === 0) out.firstMs = performance.now() - t0; }
    for (var j = 0; j < ${measured}; j++) { var t1 = performance.now(); out.checksum = lab.workload(); out.times.push(performance.now() - t1); if (lab.counts) { var c = lab.counts(); for (var k in c) out.counts[k] = Math.max(out.counts[k] || 0, c[k]); } }
  } catch (e) { out.error = String(e && e.stack || e); }
  var el = document.getElementById('lab-status'); el.setAttribute('data-result', JSON.stringify(out));
  el.textContent = out.error ? 'error: ' + out.error : 'done: median ' + out.times.slice().sort(function (a, b) { return a - b; })[Math.floor(out.times.length / 2)].toFixed(1) + ' ms, checksum ' + out.checksum;
})();
</script></body></html>`);
  if (args.includes('--page')) console.log(`Page written: ${pathToFileURL(page).href}\nOpen it in Chrome (it runs the workload on load) and use the Performance panel.\n`);

  const chrome = findChrome();
  if (!chrome) { console.log('!! No Chrome found. Install Chrome or Chromium, or set CHROME_BIN.'); return 3; }
  const profile = mkdtempSync(join(tmpdir(), 'perflab-chrome-'));
  const r = spawnSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--window-size=1280,800', `--user-data-dir=${profile}`, '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', timeout: 180_000, maxBuffer: 64 * 1024 * 1024 });
  rmSync(profile, { recursive: true, force: true });
  const m = /data-result="([^"]*)"/.exec(r.stdout ?? '');
  if (!m) { console.log('!! Chrome did not report a result.', r.error ?? '', (r.stderr ?? '').split('\n').slice(-3).join('\n')); return 3; }
  const result = JSON.parse(m[1]!.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) as PageResult;
  if (result.error) { console.log(`!! The workload threw in the browser:\n${result.error}`); return 2; }
  if (result.checksum !== spec.expectedChecksum) { console.log(`WRONG RESULT: checksum ${result.checksum}, expected ${spec.expectedChecksum}. A 'fast' answer that is wrong doesn't count.`); return 2; }

  const sorted = [...result.times].sort((a, b) => a - b);
  const median = sorted.length % 2 ? sorted[sorted.length >> 1]! : (sorted[sorted.length / 2 - 1]! + sorted[sorted.length / 2]!) / 2;
  console.log(`Browser: ${spawnSync(chrome, ['--version'], { encoding: 'utf8' }).stdout.trim() || basename(chrome)}. Times are plain ms measured inside the page (layout included), not scaled.`);
  console.log(`First run: ${result.firstMs.toFixed(1)} ms (cold, part of the warm-up, not in the median).\n`);
  console.log(`${'run'.padStart(4)} ${'ms'.padStart(10)}`);
  result.times.forEach((t, i) => console.log(`${String(i + 1).padStart(4)} ${t.toFixed(1).padStart(10)}`));
  console.log();
  console.log(`${'metric'.padEnd(14)} ${'value'.padStart(10)} ${'budget'.padStart(10)}  unit result`);
  let ok = true;
  const budgets = spec.maxMetrics ?? {};
  for (const [name, budget] of Object.entries(budgets)) {
    if (name === 'alloc' || name === 'retained' || name === 'loopStall') { console.log(`!! "${name}" is not measured for browser exercises.`); return 2; }
    const value = name === 'time' ? median : result.counts[name];
    if (value === undefined) { console.log(`!! The workload module's counts() did not report "${name}".`); return 2; }
    const pass = value <= budget; ok &&= pass;
    console.log(`${(name === 'time' ? 'median time' : name).padEnd(14)} ${value.toFixed(name === 'time' ? 2 : 0).padStart(10)} ${budget.toFixed(name === 'time' ? 2 : 0).padStart(10)}  ${name === 'time' ? 'ms  ' : 'n   '} ${pass ? 'PASS' : 'FAIL'}`);
  }
  console.log(ok ? '\nRESULT: PASS' : '\nRESULT: over budget - keep profiling.');
  return ok ? 0 : 1;
}

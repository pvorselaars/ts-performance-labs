import { mkdirSync } from 'node:fs';
import inspector from 'node:inspector/promises';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import v8 from 'node:v8';
import vm from 'node:vm';
import { basename, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/** What an exercise's `spec.ts` exports: the budgets and the checksum. Shared by the exercise and its solution. */
export interface LabSpec {
  /** Printed in the banner. */
  name: string;
  /** What the *fixed* workload returns. A fast wrong answer doesn't count. Keep it below 2^53 (use {@link hash32} for big outputs). */
  expectedChecksum: number;
  /**
   * Every budget lives here, keyed by metric name; omit a key and that budget is not gated. Omit all of them and the
   * exercise is pure exploration: it runs, prints, and has nothing to pass or fail (the checksum still has to match).
   *
   * Built in, measured by the harness on every run:
   *   `time`      median wall-clock ms per run, in "reference ms": scaled to your machine by the calibration loop,
   *               unless `scaleTime` is false.
   *   `alloc`     median MB allocated per run, counted by V8's sampling heap profiler in a separate, untimed pass.
   *               Absolute, never scaled.
   *   `retained`  median MB still reachable after a full GC following each run (leak exercises; they must not `reset`).
   *   `loopStall` the longest event-loop delay seen during a run, in reference ms (scaled like `time`). Only means
   *               something for an async workload that does real work between awaits.
   *
   * Any other key is a counter the workload module reports through an exported `counts()` function (for example
   * `formatCalls`, `requests`, `openSubscriptions`). Counters are exact and never scaled; the largest value over the
   * measured runs is compared, so the workload must zero them at the start of a run.
   */
  maxMetrics?: Record<string, number>;
  /**
   * Set to false when the workload's time is dominated by a fixed wall-clock wait (timers, simulated network latency)
   * rather than CPU work: a faster CPU does not make those waits shorter, so scaling the budget down for a fast machine
   * would fail a correct fix. `time` and `loopStall` are then compared as written, in plain ms. Default true.
   */
  scaleTime?: boolean;
  /**
   * Optional budget for the very first run (cold: before V8 has tiered anything up), in reference ms and scaled like
   * `time`. It is a single cold measurement, not a median. Use it when the exercise is about start-up behaviour that
   * warm-up would otherwise hide. The first run's time is printed either way.
   */
  maxFirstRunMs?: number;
  warmupRuns?: number;
  measuredRuns?: number;
  /** Called before every run, to put shared state back. It is test scaffolding, never part of the fix. */
  reset?: () => void;
  /** Warm up by time as well as by count so V8 has tiered the hot code up before the measured runs. Default true. */
  timedWarmup?: boolean;
}

/** A workload may be async (I/O, timers, event-loop exercises). It returns the checksum. */
export type Workload = () => number | Promise<number>;
export interface Exercise extends LabSpec {
  workload: Workload;
  /** The current value of every counter named in `maxMetrics` (see there). */
  counts?: () => Record<string, number>;
}

/**
 * Three modes:
 *   (default)        warm up, measure N runs, print a table, PASS/FAIL against the budgets.
 *   --profile        loop the workload for --seconds (default 15) so a profiler gets plenty of samples.
 *                    Add --snapshots to write a heap snapshot after the warm-up and one at the end (.profiles/).
 *   --cold [--runs]  no warm-up, no budgets: watch V8 tier up (Ignition interpreter, Sparkplug baseline, TurboFan optimising; Maglev is opt-in in Node 22).
 *
 * Exit codes: 0 = pass, 1 = over budget, 2 = wrong result (behaviour was broken),
 *             3 = inconclusive (everything checked passed, but the machine was too noisy to check the time budget).
 */
export async function run(ex: Exercise, args: string[]): Promise<number> {
  console.log(`== ${ex.name} ==`);
  warnAboutEnvironment(args);
  if (args.includes('--cold')) return runCold(ex, getInt(args, '--runs', 12));
  if (args.includes('--profile')) return runProfile(ex, getInt(args, '--seconds', 15), args.includes('--snapshots'));
  return runMeasure(ex);
}

/**
 * Entry point shared by every exercise and solution `main.ts` (the file is identical in both).
 * A solution is graded by its exercise's `spec.ts`: one source of truth for budgets and checksum.
 */
export async function runFromDir(dir: string, args: string[]): Promise<number> {
  const isSolution = dir.split(sep).includes('solutions');
  const specDir = isSolution ? join(dir, '..', '..', 'exercises', basename(dir)) : dir;
  const { spec } = await import(pathToFileURL(join(specDir, 'spec.ts')).href) as { spec: LabSpec };
  const { workload, counts } = await import(pathToFileURL(join(dir, 'workload.ts')).href) as { workload: Workload; counts?: () => Record<string, number> };
  return run({ ...spec, workload, counts }, args);
}

/** FNV-1a over a string: a 32-bit checksum for outputs too big to sum into a double. */
export function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h;
}

/**
 * A small seeded PRNG (mulberry32), so every machine generates the same workload data and the checksum stays stable.
 * Returns `next(n)`: an integer in [0, n).
 */
export function createRng(seed: number): (n: number) => number {
  return (n) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
  };
}

// ---- measure ---------------------------------------------------------------------------------------------------

const MinWarmupMs = 1000, MaxWarmupRuns = 60;

async function runMeasure(ex: Exercise): Promise<number> {
  const warmupRuns = ex.warmupRuns ?? 2, measuredRuns = ex.measuredRuns ?? 5, timed = ex.timedWarmup ?? true;
  const budgets = ex.maxMetrics ?? {};
  const has = (name: string) => budgets[name] !== undefined;
  // A wrong checksum does not stop the run: the measurements are still printed (they tell you what the broken code costs),
  // and the run fails with exit code 2 at the end.
  let wrongResult = false;
  const noteResult = (result: number): void => {
    if (wrongResult || result === ex.expectedChecksum) return;
    wrongResult = true;
    console.log(`WRONG RESULT: checksum ${result}, expected ${ex.expectedChecksum}. A 'fast' answer that is wrong doesn't count. Measuring on anyway: the numbers below are for code that gives a different answer.`);
  };

  // Warm up by *time* as well as by count: V8 promotes hot functions to optimised code on a background thread, so a
  // couple of quick runs would leave a correct, fast fix still running slow tier-0 code in the measured runs.
  const warmStart = performance.now();
  let firstMs = 0;
  for (let i = 0; i < MaxWarmupRuns; i++) {
    ex.reset?.();
    const t0 = performance.now();
    const result = await ex.workload();
    if (i === 0) firstMs = performance.now() - t0;
    noteResult(result);
    if (i + 1 >= warmupRuns && (!timed || performance.now() - warmStart >= MinWarmupMs)) break;
  }

  // Calibrate only if something is scaled by it. A budget gated in plain ms (scaleTime: false) does not need it.
  const scaled = (ex.scaleTime ?? true) && (has('time') || has('loopStall') || ex.maxFirstRunMs !== undefined);
  const cal = scaled ? calibrate() : { factor: 1, cv: 0, noisy: false };
  const factor = (ex.scaleTime ?? true) ? cal.factor * timeSlack() : 1;
  if (ex.scaleTime === false) console.log('Time budgets: unscaled (a wait-dominated workload, scaleTime: false).');
  else if (!scaled) console.log('No time budget to scale.');
  else console.log(factor === 1
    ? 'Time budgets: unscaled.'
    : `Machine factor ${cal.factor.toFixed(2)}x vs. reference${timeSlack() > 1 ? ` (and PERFLAB_TIME_SLACK=${timeSlack()}x)` : ''}${has('time') ? `: median budget ${budgets.time} ms -> ${(budgets.time! * factor).toFixed(1)} ms on this machine` : ''} (calibration cv ${(cal.cv * 100).toFixed(1)}%).`);
  if (scaled && cal.noisy) console.log('!! Noisy machine: the calibration loop varied too much to trust a time budget. Close other programs; on Linux and Windows run through `npm run lab` (it pins to isolated cores).');
  console.log(`First run: ${firstMs.toFixed(1)} ms (cold, part of the warm-up, not in the median).`);
  console.log();

  const times: number[] = [], retained: number[] = [], loopDelays: number[] = [];
  const worstCounts: Record<string, number> = {};
  const loopMonitor = has('loopStall') ? monitorEventLoopDelay({ resolution: 1 }) : undefined;
  console.log(`${'run'.padStart(4)} ${'ms'.padStart(10)}`);
  for (let i = 1; i <= measuredRuns; i++) {
    ex.reset?.();
    gc();
    const heap0 = process.memoryUsage().heapUsed;
    loopMonitor?.reset();
    loopMonitor?.enable();
    // Let the monitor's timer tick a few times first: it only records the gap *between* ticks, so a stall that starts
    // before the first tick would go unseen.
    if (loopMonitor) await new Promise(r => setTimeout(r, 5));
    const t0 = performance.now();
    const result = await ex.workload();
    const ms = performance.now() - t0;
    // Give the loop's own timer one turn to fire: after a long synchronous block it is already overdue, and that
    // lateness is what we are here to record. (Without this, the monitor is switched off before it ever sees it.)
    if (loopMonitor) await new Promise(r => setTimeout(r, 3));
    loopMonitor?.disable();
    if (loopMonitor) loopDelays.push(loopMonitor.max / 1e6);
    noteResult(result);
    for (const [k, v] of Object.entries(ex.counts?.() ?? {})) worstCounts[k] = Math.max(worstCounts[k] ?? 0, v);
    times.push(ms);
    console.log(`${String(i).padStart(4)} ${ms.toFixed(1).padStart(10)}`);
    if (has('retained')) { gc(); retained.push(Math.max(0, process.memoryUsage().heapUsed - heap0) / MB); }
  }

  const allocMb = has('alloc') ? await measureAllocatedMB(ex) : undefined;

  const skipTime = scaled && cal.noisy && process.env.PERFLAB_FORCE_TIME !== '1';
  let ok = true;
  console.log();
  row('metric', 'value', 'budget', 'unit', 'result');
  if (ex.maxFirstRunMs !== undefined) {
    const budget = ex.maxFirstRunMs * factor, pass = firstMs <= budget;
    if (skipTime) row('first run', firstMs.toFixed(2), budget.toFixed(2), 'ms', 'SKIP', 'noisy machine');
    else { ok &&= pass; print('first run', firstMs, budget, 'ms', pass, 2, 'cold: before any warm-up'); }
  }
  const medMs = median(times);
  if (has('time')) {
    const budget = budgets.time! * factor, pass = medMs <= budget;
    if (skipTime) row('median time', medMs.toFixed(2), budget.toFixed(2), 'ms', 'SKIP', 'noisy machine');
    else { ok &&= pass; print('median time', medMs, budget, 'ms', pass, 2); }
  } else row('median time', medMs.toFixed(2), '-', 'ms', 'n/a', 'not gated');
  if (allocMb !== undefined) { const pass = allocMb <= budgets.alloc!; ok &&= pass; print('median alloc', allocMb, budgets.alloc!, 'MB', pass); }
  if (has('loopStall')) {
    const budget = budgets.loopStall! * factor, worst = median(loopDelays), pass = worst <= budget;
    if (skipTime) row('loop stall', worst.toFixed(2), budget.toFixed(2), 'ms', 'SKIP', 'noisy machine');
    else { ok &&= pass; print('loop stall', worst, budget, 'ms', pass, 2, 'longest event-loop delay'); }
  }
  if (has('retained')) { const r = median(retained), pass = r <= budgets.retained!; ok &&= pass; print('median kept', r, budgets.retained!, 'MB', pass, 2, 'still reachable after a full GC'); }
  const builtIn = new Set(['time', 'alloc', 'retained', 'loopStall']);
  for (const [name, budget] of Object.entries(budgets)) {
    if (builtIn.has(name)) continue;
    const value = worstCounts[name];
    if (value === undefined) { console.log(`!! The workload module's counts() did not report "${name}".`); return 2; }
    const pass = value <= budget; ok &&= pass;
    print(name, value, budget, 'n', pass, 0);
  }

  if (wrongResult) { console.log(`\nRESULT: WRONG RESULT - the checksum did not match, so the table above does not count${ok ? '' : ' (and it is over budget as well)'}.`); return 2; }
  if (!ok) { console.log('\nRESULT: over budget - keep profiling.'); return 1; }
  if (skipTime) { console.log('\nRESULT: INCONCLUSIVE - everything else passed, but the time budget could not be checked on this noisy machine.'); return 3; }
  console.log(Object.keys(budgets).length === 0 ? '\nRESULT: PASS (nothing gated: an exploration exercise)' : '\nRESULT: PASS');
  return 0;
}

/** Prints one result row: the median value against its budget, and PASS/FAIL. */
function print(name: string, value: number, budget: number, unit: string, ok: boolean, digits = 2, note?: string): void {
  row(name, value.toFixed(digits), budget.toFixed(digits), unit, ok ? 'PASS' : 'FAIL', note);
}

// The header and every result row go through here, so the columns always line up.
function row(metric: string, value: string, budget: string, unit: string, result: string, note?: string): void {
  console.log(`${metric.padEnd(14)} ${value.padStart(10)} ${budget.padStart(10)}  ${unit.padEnd(4)} ${result.padEnd(6)}${note === undefined ? '' : `(${note})`}`.trimEnd());
}

/**
 * V8 has no GC.GetTotalAllocatedBytes(). The closest exact-enough thing is the sampling heap profiler: sample every
 * ~512 bytes (including objects that were collected since), sum the samples. It costs 2-60x in wall time depending on the
 * interval, so it runs as its own untimed pass, never during a timed run. Off-heap ArrayBuffers are added separately.
 * Note that TurboFan can delete allocations that never escape a loop: 0 MB after warm-up is real.
 */
async function measureAllocatedMB(ex: Exercise): Promise<number> {
  const session = new inspector.Session();
  session.connect();
  await session.post('HeapProfiler.enable');
  const samples: number[] = [];
  for (let i = 0; i < 3; i++) {
    ex.reset?.();
    gc();
    await new Promise(r => setImmediate(r));
    const buffers0 = process.memoryUsage().arrayBuffers;
    await session.post('HeapProfiler.startSampling', {
      samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true,
    });
    const t0 = performance.now();
    await ex.workload();
    const ms = performance.now() - t0;
    const { profile } = await session.post('HeapProfiler.stopSampling');
    const buffers = Math.max(0, process.memoryUsage().arrayBuffers - buffers0);
    samples.push((selfSizeTotal(profile.head) + buffers) / MB);
    if (ms > 1000) break;   // a slow workload under the sampler is very slow: one pass is enough
  }
  session.disconnect();
  return median(samples);
}

interface HeapNode { selfSize: number; children: HeapNode[] }
function selfSizeTotal(n: HeapNode): number {
  let total = n.selfSize;
  for (const c of n.children) total += selfSizeTotal(c);
  return total;
}

// ---- cold / profile --------------------------------------------------------------------------------------------

/** --cold [--runs N]: no warm-up, no budgets. Prints every run so you can watch tier-up (run 1 is usually the slowest). */
async function runCold(ex: Exercise, runs: number): Promise<number> {
  const v8Flags = process.execArgv.filter(a => a.startsWith('--')).join(' ');
  console.log(`Cold mode: ${runs} runs, no warm-up, no budgets.  (node flags: ${v8Flags || 'none'})`);
  console.log(`${'run'.padStart(4)} ${'ms'.padStart(10)}`);
  for (let i = 1; i <= runs; i++) {
    ex.reset?.();
    const t0 = performance.now();
    const result = await ex.workload();
    const ms = performance.now() - t0;
    if (!checkResult(ex, result)) return 2;
    console.log(`${String(i).padStart(4)} ${ms.toFixed(1).padStart(10)}`);
  }
  return 0;
}

/** Collect, then write a .heapsnapshot into .profiles/ (a snapshot of a heap with garbage in it shows the garbage too). */
function writeSnapshot(stamp: string, label: string): void {
  mkdirSync('.profiles', { recursive: true });
  gc();
  const file = join('.profiles', `Heap.${stamp}.${label}.heapsnapshot`);
  v8.writeHeapSnapshot(file);
  console.log(`Wrote ${file}`);
}

async function runProfile(ex: Exercise, seconds: number, snapshots = false): Promise<number> {
  console.log(`Profile mode: looping for ~${seconds}s. Attach/start your profiler now if you haven't.`);
  if (!checkResult(ex, await ex.workload())) return 2;   // one warm-up so JIT noise is out of the way
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  if (snapshots) writeSnapshot(stamp, '1-before');
  const end = performance.now() + seconds * 1000;
  let runs = 0;
  while (performance.now() < end) {
    ex.reset?.();
    if (!checkResult(ex, await ex.workload())) return 2;
    runs++;
  }
  console.log(`Done: ${runs} iterations.`);
  if (snapshots) writeSnapshot(stamp, '2-after');
  return 0;
}

// ---- machine-speed calibration ---------------------------------------------------------------------------------
// Time budgets are written in "reference milliseconds". We time a fixed CPU loop and scale budgets by
// (this machine / reference machine), so a fast laptop can't pass by accident and a slow CI box doesn't fail
// spuriously. Allocation budgets are deterministic and never scaled. PERFLAB_NO_SCALE=1 disables all of it.
// Scaling only corrects a machine that is uniformly slower. It cannot correct a machine that is busy: under
// background load the ratio between the loop and the workload drifts, so if the loop's own run-to-run
// variation (cv) is above 3% the time budget is skipped instead of guessed at. This is a heuristic: measured on a
// busy 20-thread box the time/calibration ratio drifted 0.4x-1.8x of its idle value while the cv stayed under 4% in
// 6 of 7 runs. Budgets therefore need real headroom (CONTRIBUTING.md says 3x).
const ReferenceSpinMs = 27.0;
const NoisyCv = 0.03;
let sink = 0;

function spin(): number {
  let x = 88172645 | 0, acc = 0;
  for (let i = 0; i < 20_000_000; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; acc += x & 0xff; }
  return acc;
}

/**
 * `npm run lab -- calibrate`: print this machine's factor, i.e. how many ms here one reference ms takes.
 * Exit 3 if the calibration loop was too noisy to trust.
 */
export function printCalibration(): number {
  const pinned = process.env.PERFLAB_PINNED ? `, pinned to CPUs ${process.env.PERFLAB_PINNED}` : '';
  console.log(`Runtime: Node ${process.version}, V8 ${process.versions.v8}${pinned}`);
  if (process.env.PERFLAB_NO_SCALE === '1') { console.log('PERFLAB_NO_SCALE=1: scaling is off, so 1 reference ms = 1 ms here.'); return 0; }
  const cal = calibrate();
  console.log(`Calibration loop: ${(cal.factor * ReferenceSpinMs).toFixed(1)} ms here, ${ReferenceSpinMs} ms on the reference machine (cv ${(cal.cv * 100).toFixed(1)}%).`);
  console.log(`Machine factor ${cal.factor.toFixed(2)}x: 1 reference ms = ${cal.factor.toFixed(2)} ms here, so divide a median measured here by ${cal.factor.toFixed(2)} to get reference ms.`);
  if (cal.noisy) { console.log('!! Noisy machine: the calibration loop varied too much to trust this factor. Close other programs and try again.'); return 3; }
  return 0;
}

/**
 * PERFLAB_TIME_SLACK=<x >= 1> multiplies every time-scaled budget (`time`, `loopStall`, `maxFirstRunMs`) on top of the
 * machine factor. The gate sets it for *solutions* only (so a fix is not failed by a noisy machine) while exercises are
 * still held to the strict budgets. Counters and allocation are never scaled.
 */
function timeSlack(): number {
  const x = Number(process.env.PERFLAB_TIME_SLACK);
  return Number.isFinite(x) && x > 1 ? x : 1;
}

function calibrate(): { factor: number; cv: number; noisy: boolean } {
  if (process.env.PERFLAB_NO_SCALE === '1') return { factor: 1, cv: 0, noisy: false };
  sink += spin(); sink += spin();   // warm up
  let best = { min: Infinity, cv: Infinity };
  for (let attempt = 0; attempt < 3; attempt++) {
    const xs: number[] = [];
    for (let i = 0; i < 5; i++) { const t0 = performance.now(); sink += spin(); xs.push(performance.now() - t0); }
    const mean = xs.reduce((a, b) => a + b) / xs.length;
    const cv = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length) / mean;
    if (cv < best.cv) best = { min: Math.min(...xs), cv };
    if (cv < NoisyCv) break;
  }
  return { factor: best.min / ReferenceSpinMs, cv: best.cv, noisy: best.cv >= NoisyCv };
}

// ---- helpers ---------------------------------------------------------------------------------------------------

const MB = 1024 * 1024;

v8.setFlagsFromString('--expose-gc');
const gcFn = vm.runInNewContext('gc') as () => void;
function gc(): void { gcFn(); }

function checkResult(ex: Exercise, actual: number): boolean {
  if (actual === ex.expectedChecksum) return true;
  console.log(`WRONG RESULT: checksum ${actual}, expected ${ex.expectedChecksum}. A 'fast' answer that is wrong doesn't count.`);
  return false;
}

function warnAboutEnvironment(args: string[]): void {
  const measuring = !args.includes('--profile') && !args.includes('--cold');
  if (measuring && inspector.url() !== undefined)
    console.log('!! Inspector attached (--inspect). Use --profile mode to profile; a debugger changes timing.');
  if (measuring && process.execArgv.some(a => a.startsWith('--cpu-prof') || a.startsWith('--heap-prof') || a === '--prof'))
    console.log('!! A profiler flag is active. Numbers include profiler overhead: use --profile mode when profiling, plain runs when measuring.');
  const pinned = process.env.PERFLAB_PINNED ? `, pinned to CPUs ${process.env.PERFLAB_PINNED}` : '';
  console.log(`Runtime: Node ${process.version}, V8 ${process.versions.v8}, cores: ${navigatorCores()}${pinned}`);
  console.log();
}

function navigatorCores(): number { return globalThis.navigator?.hardwareConcurrency ?? 0; }

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 === 1 ? s[s.length >> 1]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
}

function getInt(args: string[], name: string, fallback: number): number {
  const i = args.indexOf(name);
  const v = i >= 0 ? Number(args[i + 1]) : NaN;
  return Number.isInteger(v) ? v : fallback;
}

// Perf gate: every *solution* must PASS its budgets (exit 0) and every *exercise* must FAIL them (exit 1).
// A green run means the budgets still separate the fixed code from the slow code, i.e. the gate can actually
// catch regressions.
//
//   npm run gate              everything
//   npm run gate -- L0        only ids starting with "L0"
//   npm run gate -- L0 --slack 2   hold *solutions* to time budgets 2x looser (default 1.5; CI uses 2). Exercises are always
//                                  held to the strict budgets, so the gate still proves the slow version fails.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findProjects, repoRoot, runProject } from '../src/lab-cli/lib.ts';

const args = process.argv.slice(2);
const slackAt = args.indexOf('--slack');
const solutionSlack = slackAt >= 0 ? Number(args[slackAt + 1]) : 1.5;
if (slackAt >= 0) args.splice(slackAt, 2);
const prefix = (args[0] ?? '').toLowerCase();
const TimeoutMs = 300_000;

if (spawnSync(process.execPath, [join(repoRoot, 'scripts', 'typecheck.ts')], { cwd: repoRoot, stdio: 'inherit' }).status !== 0) process.exit(1);

const row = (a: string, b: string, c: string, d: string) => console.log(`${a.padEnd(38)} ${b.padEnd(9)} ${c.padEnd(9)} ${d}`);
row('project', 'expected', 'actual', 'verdict');

let fail = 0, total = 0;
for (const kind of ['solution', 'exercise'] as const) {
  const want = kind === 'exercise' ? 1 : 0;
  for (const p of findProjects().filter(p => p.kind === kind && p.id.toLowerCase().startsWith(prefix))) {
    const name = `${kind}s/${p.id}`;
    // Exploration exercises (no budgets at all) have nothing to pass or fail: skipped.
    const specPath = join(kind === 'exercise' ? p.dir : join(p.dir, '..', '..', 'exercises', p.id), 'spec.ts');
    if (!/maxMetrics:\s*\{\s*[A-Za-z]/.test(readFileSync(specPath, 'utf8'))) { row(name, 'n/a', 'n/a', 'skipped (exploration)'); continue; }
    total++;
    if (kind === 'solution' && solutionSlack > 1) process.env.PERFLAB_TIME_SLACK = String(solutionSlack); else delete process.env.PERFLAB_TIME_SLACK;
    // Exit 3 = inconclusive (noisy machine): retry twice before calling it a surprise.
    let rc = 3;
    for (let attempt = 0; attempt < 3 && rc === 3; attempt++) rc = runProject(p, { quiet: true, timeoutMs: TimeoutMs });
    // A solution that fails once may just have met a noisy moment (a time or allocation budget on a tiny workload): a real
    // regression fails every time, so give it two more tries. An exercise is the opposite case and is never retried.
    let retried = 0;
    while (kind === 'solution' && rc === 1 && retried < 2) { retried++; rc = runProject(p, { quiet: true, timeoutMs: TimeoutMs }); }
    const ok = rc === want;
    if (!ok) { fail = 1; console.log(`--- ${name}: re-running once to show why ---`); runProject(p, { quiet: false, timeoutMs: TimeoutMs }); console.log('---'); }
    row(name, `exit ${want}`, `exit ${rc}`, ok ? (retried ? `OK (passed on retry ${retried})` : 'OK') : rc === 3 ? 'SURPRISE (inconclusive: noisy machine)' : 'SURPRISE');
  }
}
console.log(`checked ${total} projects: ${fail === 0 ? 'all as expected' : 'SURPRISES found'}`);
process.exit(fail);

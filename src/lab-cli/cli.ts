import { join, resolve } from 'node:path';
import { findProjects, newestCpuProfile, newestCpuProfiles, newestProfiles, repoRoot, resolveProject, runProject, runScript, type Project } from './lib.ts';
import { diff, hotLines, report } from './profile-analysis.ts';
import { snapshotDiff } from './snapshot-analysis.ts';

const usage = `Usage: npm run lab -- <command> <id> [options]

  run <id>       warm up, measure, PASS/FAIL against the budgets (exit 0 pass, 1 over budget, 2 wrong result, 3 inconclusive)
  profile <id>   loop for --seconds (default 15) so a profiler gets plenty of samples
  cold <id>      no warm-up, no budgets: watch V8 tier up
  lines [file]   the hottest source lines in a .cpuprofile (default: the newest one in .profiles/), with hit counts
  report [file]  hottest functions (self and total time) and lines, as path:line:col links WebStorm opens on click
  diff [a] [b]   compare two .cpuprofiles by function (default: the two newest, older one as A = before)
  snapshot-diff [a] [b]  what grew between two .heapsnapshots, by constructor (default: the two newest)
  list           every exercise (and solution, with --solution)
  calibrate      this machine's factor: how many ms here one "reference ms" (the unit of time budgets) takes

<id> is an exercise id or a unique prefix, e.g. L00-01. Leave it out when running from inside an exercise or
solution folder (e.g. its package.json's "measure" script) and that folder is used.

Options:
  --solution     use the solution instead of the exercise (only after you have passed the exercise)
  --cpu-prof     write a .cpuprofile into .profiles/ (open it in Chrome DevTools > Performance, the Firefox Profiler, or speedscope; they show time per function; use the 'lines' command for lines)
  --snapshots    with 'profile': write a .heapsnapshot after the warm-up and another at the end (.profiles/); WebStorm opens them, and 'snapshot-diff' compares them
  --heap-prof    write a .heapprofile into .profiles/ (sampling allocation profile)
  --no-pin       don't pin to isolated cores (Linux and Windows; same as PERFLAB_PIN=0)
  --top N        how many rows 'report', 'diff' and 'lines' print (default 10)
  --seconds N, --runs N   passed through to the harness
  --analyze      build exercises (Lab 13): print what the initial download is made of
  --page         browser exercises (L10-03): also write the page to .lab/browser/ and print its file:// URL`;

const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter(a => a.startsWith('--')));
const kind = flags.has('--solution') ? 'solution' : 'exercise';

/** The project folder `npm run` was started from: npm sets INIT_CWD to it, even when the script cds elsewhere. */
function projectFromCwd(): Project | undefined {
  const cwd = resolve(process.env.INIT_CWD ?? process.cwd());
  return findProjects().find(p => p.dir === cwd);
}

function passThrough(): string[] {
  const out: string[] = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--seconds' || rest[i] === '--runs') out.push(rest[i]!, rest[++i] ?? '');
    else if (rest[i] === '--analyze' || rest[i] === '--page' || rest[i] === '--snapshots') out.push(rest[i]!);
  }
  return out;
}

function nodeFlags(): string[] {
  const f: string[] = [];
  if (flags.has('--cpu-prof')) f.push('--cpu-prof', '--cpu-prof-dir=.profiles');
  if (flags.has('--heap-prof')) f.push('--heap-prof', '--heap-prof-dir=.profiles');
  return f;
}

try {
  if (cmd === 'lines' || cmd === 'report' || cmd === 'diff') {
    const ti = rest.indexOf('--top');
    const top = ti >= 0 ? Number(rest[ti + 1]) || 10 : 10;
    const files = rest.filter((a, i) => !a.startsWith('--') && rest[i - 1] !== '--top');
    const none = 'No .cpuprofile found. Make one with: npm run lab -- profile <id> --cpu-prof';
    if (cmd === 'diff') {
      const [a, b] = files.length >= 2 ? files : newestCpuProfiles().slice(0, 2).reverse();
      if (!a || !b || files.length === 1) throw new Error(files.length === 1 ? 'diff needs two profiles: diff <before> <after>' : 'diff needs two .cpuprofiles in .profiles/. Make them with: npm run lab -- profile <id> --cpu-prof');
      console.log(diff(a, b, top).join('\n'));
    } else {
      const file = files[0] ?? newestCpuProfile();
      if (!file) throw new Error(none);
      console.log((cmd === 'report' ? report : hotLines)(file, top).join('\n'));
    }
  } else if (cmd === 'snapshot-diff') {
    const ti = rest.indexOf('--top');
    const top = ti >= 0 ? Number(rest[ti + 1]) || 15 : 15;
    const files = rest.filter((a, i) => !a.startsWith('--') && rest[i - 1] !== '--top');
    const [a, b] = files.length >= 2 ? files : newestProfiles('.heapsnapshot').slice(0, 2).reverse();
    if (!a || !b || files.length === 1) throw new Error('snapshot-diff needs two .heapsnapshots: snapshot-diff <before> <after>, or make a pair with: npm run lab -- profile <id> --snapshots');
    console.log((await snapshotDiff(a, b, top)).join('\n'));
  } else if (cmd === 'calibrate') {
    process.exitCode = runScript(join(repoRoot, 'src', 'harness-node', 'calibrate.ts'), { pin: !flags.has('--no-pin') });
  } else if (cmd === 'list') {
    for (const p of findProjects().filter(p => p.kind === kind)) console.log(`${p.level}  ${p.id}`);
  } else if (cmd === 'run' || cmd === 'profile' || cmd === 'cold') {
    const id = rest.find(a => !a.startsWith('--') && !/^\d+$/.test(a));
    const p = id ? resolveProject(id, kind) : projectFromCwd();
    if (!p) throw new Error(`"${cmd}" needs an exercise id.\n\n${usage}`);
    const modeArgs = cmd === 'profile' ? ['--profile'] : cmd === 'cold' ? ['--cold'] : [];
    process.exitCode = runProject(p, { nodeFlags: nodeFlags(), harnessArgs: [...modeArgs, ...passThrough()], pin: !flags.has('--no-pin') });
  } else {
    console.log(usage);
    process.exitCode = cmd ? 1 : 0;
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}

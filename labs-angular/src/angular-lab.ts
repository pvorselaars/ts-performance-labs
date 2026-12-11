// Entry point for the Angular labs. An Angular exercise's workload.ts uses decorators, which Node cannot run directly, so
// this bundles it with esbuild first (Angular resolved from labs-angular/node_modules), then hands it to the same harness
// as every other lab. Budgets can include exact counters (named in `maxMetrics`), because the interesting numbers for Angular are
// "how many times was my code called", not only milliseconds.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { basename, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, type LabSpec, type Workload } from '../../src/harness-node/lab.ts';

const angularRoot = join(import.meta.dirname, '..');

export async function runAngularFromDir(dir: string, args: string[]): Promise<number> {
  const isSolution = dir.split(sep).includes('solutions');
  const specDir = isSolution ? join(dir, '..', '..', 'exercises', basename(dir)) : dir;
  const { spec } = await import(pathToFileURL(join(specDir, 'spec.ts')).href) as { spec: LabSpec };

  // The bundle goes to .lab/ (git-ignored). Angular is built the way a production build is: ngDevMode off, so the
  // numbers match a deployed app (development mode checks every binding twice).
  const outDir = join(angularRoot, '..', '.lab', 'angular');
  mkdirSync(outDir, { recursive: true });
  const outfile = join(outDir, `${isSolution ? 's' : 'e'}-${basename(dir)}.mjs`);
  await build({
    entryPoints: [join(dir, 'workload.ts')],
    outfile, bundle: true, platform: 'node', format: 'esm', target: 'node22', logLevel: 'warning',
    nodePaths: [join(angularRoot, 'node_modules')],
    tsconfig: join(angularRoot, 'tsconfig.json'),
    define: { ngDevMode: 'false', ngJitMode: 'true' },
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    sourcemap: 'inline',
  });
  const mod = await import(pathToFileURL(outfile).href) as { workload: Workload; counts?: () => Record<string, number> };
  const code = await run({ ...spec, workload: mod.workload, counts: mod.counts }, args);
  // A subscription or timer that an exercise leaks would keep this process alive forever. This does nothing if the loop
  // empties by itself (an unref'd timer does not hold the process open), and ends the process if something is still running.
  setTimeout(() => process.exit(code), 200).unref();
  return code;
}

// Entry point for build-and-delivery exercises. The exercise's workload.ts is the *entry point of a small app*: this bundles
// it the way a production build would (esbuild: tree-shaking, minification, code splitting), measures the output, then runs
// the bundle and checks that the app still behaves (the checksum). Nothing here is timed: the measurements are bytes, which
// are exact for a given set of package versions (they are pinned).
//
//   npm run lab -- run L13-01              build, measure, PASS/FAIL
//   npm run lab -- run L13-01 --analyze    also print which packages and files make up the initial download
//
// Budgets (`maxMetrics`): `initialKB` is the entry chunk plus every chunk it imports statically, i.e. what the browser must
// download before the app can start; `bundleKB` is every chunk together. Both are minified bytes / 1024 (not gzipped).
import { build, type Metafile } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LabSpec } from '../../src/harness-node/lab.ts';

const root = join(import.meta.dirname, '..', '..');

export async function runBuildFromDir(dir: string, args: string[]): Promise<number> {
  const isSolution = dir.split(sep).includes('solutions');
  const specDir = isSolution ? join(dir, '..', '..', 'exercises', basename(dir)) : dir;
  const { spec } = await import(pathToFileURL(join(specDir, 'spec.ts')).href) as { spec: LabSpec };
  console.log(`== ${spec.name} ==`);

  const outDir = join(root, '.lab', 'build', `${isSolution ? 's' : 'e'}-${basename(dir)}`);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const entry = join(dir, 'workload.ts');
  const result = await build({
    entryPoints: [entry], outdir: outDir, entryNames: 'main', chunkNames: 'chunk-[hash]',
    bundle: true, splitting: true, format: 'esm', platform: 'browser', target: 'es2022', minify: true, metafile: true, logLevel: 'warning',
    nodePaths: [join(import.meta.dirname, '..', 'node_modules')], tsconfig: join(import.meta.dirname, '..', 'tsconfig.json'),
  });
  const outputs = result.metafile.outputs;
  const relOut = (f: string) => relative(root, join(outDir, f));
  const entryOut = Object.keys(outputs).find((o) => outputs[o]!.entryPoint !== undefined)!;
  // The initial download: the entry chunk and everything it imports with a static `import` (not `import()`).
  const initial = new Set<string>();
  const visit = (o: string) => { if (initial.has(o)) return; initial.add(o); for (const i of outputs[o]!.imports) if (i.kind === 'import-statement' && outputs[i.path]) visit(i.path); };
  visit(entryOut);
  const kb = (files: Iterable<string>) => [...files].reduce((n, f) => n + outputs[f]!.bytes, 0) / 1024;
  const gz = (files: Iterable<string>) => [...files].reduce((n, f) => n + gzipSync(readFileSync(join(root, f))).length, 0) / 1024;
  const measured: Record<string, number> = { initialKB: kb(initial), bundleKB: kb(Object.keys(outputs)) };

  const mod = await import(pathToFileURL(join(root, entryOut)).href) as { run: () => number | Promise<number> };
  const checksum = await mod.run();
  if (checksum !== spec.expectedChecksum) { console.log(`WRONG RESULT: checksum ${checksum}, expected ${spec.expectedChecksum}. A smaller app that behaves differently doesn't count.`); return 2; }

  console.log(`Built with esbuild: ${Object.keys(outputs).length} file(s), ${initial.size} in the initial download. Sizes are minified bytes / 1024.`);
  console.log(`  initial ${measured.initialKB!.toFixed(1)} KB (${gz(initial).toFixed(1)} KB gzipped), all chunks ${measured.bundleKB!.toFixed(1)} KB (${gz(Object.keys(outputs)).toFixed(1)} KB gzipped)\n`);
  if (args.includes('--analyze')) analyze(result.metafile, initial);

  console.log(`${'metric'.padEnd(14)} ${'value'.padStart(10)} ${'budget'.padStart(10)}  unit result`);
  let ok = true;
  for (const [name, budget] of Object.entries(spec.maxMetrics ?? {})) {
    const value = measured[name];
    if (value === undefined) { console.log(`!! "${name}" is not measured for build exercises (use initialKB or bundleKB).`); return 2; }
    const pass = value <= budget; ok &&= pass;
    console.log(`${name.padEnd(14)} ${value.toFixed(1).padStart(10)} ${budget.toFixed(1).padStart(10)}  KB   ${pass ? 'PASS' : 'FAIL'}`);
  }
  console.log(ok ? '\nRESULT: PASS' : '\nRESULT: over budget - keep profiling.');
  return ok ? 0 : 1;
}

/** What is in the initial download, by package (or by your own file), largest first. */
function analyze(meta: Metafile, initial: Set<string>): void {
  const bySource = new Map<string, number>();
  for (const [out, info] of Object.entries(meta.outputs)) {
    if (!initial.has(out)) continue;
    for (const [input, part] of Object.entries(info.inputs)) {
      const m = /node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(input);
      const key = m ? m[1]! : input.replace(/^.*\/labs\//, 'labs/');
      bySource.set(key, (bySource.get(key) ?? 0) + part.bytesInOutput);
    }
  }
  console.log('Initial download by source (minified bytes):');
  for (const [key, bytes] of [...bySource].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  ${(bytes / 1024).toFixed(1).padStart(7)} KB  ${key}`);
  console.log();
}

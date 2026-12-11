// Type-checks every project set. The Angular labs have their own TypeScript config and node_modules (labs-angular/), and
// are skipped, with a note, when that workspace has not been installed (cd labs-angular && npm ci).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../src/lab-cli/lib.ts';

const sets: [string, string][] = [
  ['tsconfig.json', join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc')],
  ['tsconfig.solutions.json', join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc')],
  ['labs-angular/tsconfig.json', join(repoRoot, 'labs-angular', 'node_modules', 'typescript', 'bin', 'tsc')],
];
let failed = false;
for (const [cfg, tsc] of sets) {
  if (!existsSync(tsc)) { console.log(`skipping ${cfg}: not installed (cd labs-angular && npm ci)`); continue; }
  const r = spawnSync(process.execPath, [tsc, '-p', cfg], { cwd: repoRoot, encoding: 'utf8' });
  if (r.status !== 0) { console.log(r.stdout || r.stderr); console.log(`typecheck failed (${cfg})`); failed = true; }
}
process.exit(failed ? 1 : 0);

import { runBuildFromDir } from '../../../../labs-angular/src/build-lab.ts';

process.exitCode = await runBuildFromDir(import.meta.dirname, process.argv.slice(2));

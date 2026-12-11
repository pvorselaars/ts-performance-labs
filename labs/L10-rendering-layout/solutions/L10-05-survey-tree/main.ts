import { runAngularFromDir } from '../../../../labs-angular/src/angular-lab.ts';

process.exitCode = await runAngularFromDir(import.meta.dirname, process.argv.slice(2));

import { runBrowserFromDir } from '../../../../labs-angular/src/browser-lab.ts';

process.exitCode = await runBrowserFromDir(import.meta.dirname, process.argv.slice(2));

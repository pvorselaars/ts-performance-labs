import { runLighthouseFromDir } from '../../../../labs-angular/src/lighthouse-lab.ts';

process.exitCode = await runLighthouseFromDir(import.meta.dirname, process.argv.slice(2));

import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

export interface Report {
  id: number;
  title: string;
  rows: number[];
}
export interface Entry {
  id: number;
  describe: () => string;
}

// The menu keeps one entry per report that has ever been opened. An entry only needs to print a label.
const registry: Entry[] = [];

export function register(report: Report): void {
  const rows = report.rows;
  const id = report.id;
  const title = report.title;
  const total = () => rows.reduce((sum, v) => sum + v, 0);
  const label = `${title} (${total()} total)`;
  registry.push({ id, describe: () => `${id}: ${label}` });
}

function createReports(count: number, rowsEach: number): Report[] {
  const next = createRng(42);
  const reports: Report[] = [];
  for (let i = 0; i < count; i++) {
    const rows: number[] = [];
    for (let r = 0; r < rowsEach; r++) rows.push(next(1_000));
    reports.push({ id: i + 1, title: `Report ${next(500)}`, rows });
  }
  return reports;
}

// One session: open 40 reports (each with 50,000 rows), then close them.
export function workload(): number {
  for (const report of createReports(40, 50_000)) register(report);
  const labels = registry
    .slice(-40)
    .map((e) => e.describe())
    .join('\n');
  return hash32(labels) >>> 0;
}

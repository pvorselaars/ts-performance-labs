import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Rec {
  id: number;
  name: string;
  age: number;
  email: string;
  score: number;
}

const rules: Array<(rec: Rec) => boolean> = [
  (rec) => rec.name.length > 0,
  (rec) => rec.age >= 18 && rec.age < 120,
  (rec) => rec.email.includes('@'),
  (rec) => rec.score >= 0 && rec.score <= 100,
  (rec) => rec.id > 0,
];

// Returns how many of the rules the record fails. The rules are created once and receive the record as an argument.
export function failures(rec: Rec): number {
  let failed = 0;
  for (const rule of rules) if (!rule(rec)) failed++;
  return failed;
}

function createRecs(count: number): Rec[] {
  const next = createRng(42);
  const recs: Rec[] = [];
  for (let i = 0; i < count; i++) {
    recs.push({
      id: next(50) === 0 ? 0 : i + 1,
      name: next(40) === 0 ? '' : `n${i}`,
      age: next(150),
      email: next(30) === 0 ? 'nope' : `u${i}@x.io`,
      score: next(110),
    });
  }
  return recs;
}

export function workload(): number {
  const recs = createRecs(300_000);
  let checksum = 0;
  for (let round = 0; round < 3; round++)
    for (const rec of recs) checksum = (checksum * 7 + failures(rec)) % 1_000_000_007;
  return checksum;
}

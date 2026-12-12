import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Limits {
  a: number;
  b: number;
  c: number;
}
export interface Section {
  id: number;
  name: string;
  enabled: boolean;
  labels: string[];
  limits: Limits;
}
export interface Config {
  version: number;
  sections: Section[];
}
export interface Edit {
  section: number;
  field: keyof Limits;
  value: number;
}

// Copies only the path that changes and shares everything else with the old config, so "did anything change?"
// is a single comparison against the old value instead of a comparison of two whole documents.
export function applyEdit(config: Config, edit: Edit): { config: Config; changed: boolean } {
  const section = config.sections[edit.section];
  if (section.limits[edit.field] === edit.value) return { config, changed: false };
  const sections = config.sections.slice();
  sections[edit.section] = { ...section, limits: { ...section.limits, [edit.field]: edit.value } };
  return { config: { ...config, sections }, changed: true };
}

function createConfig(sections: number): Config {
  const next = createRng(7);
  const list: Section[] = [];
  for (let i = 0; i < sections; i++) {
    list.push({
      id: i,
      name: `section-${i}`,
      enabled: next(2) === 0,
      labels: [`team-${next(20)}`, `tier-${next(4)}`, `region-${next(8)}`],
      limits: { a: next(5), b: next(5), c: next(5) },
    });
  }
  return { version: 1, sections: list };
}

function createEdits(count: number, sections: number): Edit[] {
  const next = createRng(99);
  const fields: (keyof Limits)[] = ['a', 'b', 'c'];
  const edits: Edit[] = [];
  for (let i = 0; i < count; i++) edits.push({ section: next(sections), field: fields[next(3)], value: next(5) });
  return edits;
}

export function workload(): number {
  let config = createConfig(400);
  let changes = 0;
  for (const edit of createEdits(300, 400)) {
    const result = applyEdit(config, edit);
    config = result.config;
    if (result.changed) changes++;
  }
  let checksum = 0;
  for (const s of config.sections)
    checksum = (checksum * 31 + s.limits.a * 25 + s.limits.b * 5 + s.limits.c) % 1_000_000_007;
  return checksum * 1_000_003 + changes;
}

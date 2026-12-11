import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-BOOT-01 Eager registry',
  expectedChecksum: 520492861,
  maxMetrics: { time: 5 },
  maxFirstRunMs: 45,
};

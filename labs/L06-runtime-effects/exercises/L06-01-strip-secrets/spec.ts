import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L06-01 Strip secrets',
  expectedChecksum: 754165620,
  maxMetrics: { time: 70, alloc: 90 },
};

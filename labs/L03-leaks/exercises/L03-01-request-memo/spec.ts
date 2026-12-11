import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L03-01 Request memo',
  expectedChecksum: 898593666,
  maxMetrics: { time: 40, alloc: 100, retained: 3 },
};

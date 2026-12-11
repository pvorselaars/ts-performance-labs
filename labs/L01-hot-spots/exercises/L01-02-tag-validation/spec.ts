import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L01-02 Tag validation',
  expectedChecksum: 98313018941152,
  maxMetrics: { time: 3, alloc: 2 },
};

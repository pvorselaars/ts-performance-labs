import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L09-02 Live dashboard',
  expectedChecksum: 1723908208,
  maxMetrics: { time: 30, alloc: 5, describeCalls: 600 },
};

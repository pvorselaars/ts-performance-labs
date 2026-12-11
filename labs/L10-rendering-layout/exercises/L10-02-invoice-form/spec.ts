import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L10-02 Invoice form',
  expectedChecksum: 209303514,
  maxMetrics: { time: 120, alloc: 80, formatCalls: 500, summedValues: 1000, validatorRuns: 5 },
};

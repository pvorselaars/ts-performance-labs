import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L12-01 Audit interceptor',
  expectedChecksum: 216767331,
  maxMetrics: { time: 200, alloc: 45, policyParses: 5 },
};

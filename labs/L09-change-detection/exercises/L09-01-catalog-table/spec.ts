import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L09-01 Catalog table',
  expectedChecksum: 1861164049,
  maxMetrics: { time: 100, alloc: 12, formatCalls: 3000 },
};

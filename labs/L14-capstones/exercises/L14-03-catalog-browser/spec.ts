import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L14-03 Catalog browser',
  expectedChecksum: 690766841,
  maxMetrics: { time: 30, listeners: 10, queries: 10 },
};

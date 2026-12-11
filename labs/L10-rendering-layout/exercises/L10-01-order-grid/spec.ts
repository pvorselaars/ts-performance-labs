import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L10-01 Order grid',
  expectedChecksum: -181532341,
  maxMetrics: { time: 60, alloc: 15, rowsRendered: 1500, domNodes: 500 },
};

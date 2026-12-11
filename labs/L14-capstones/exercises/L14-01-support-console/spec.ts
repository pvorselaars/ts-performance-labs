import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L14-01 Support console',
  expectedChecksum: 3963399842,
  maxMetrics: { backendRequests: 8, rowsCreated: 150, labelCalls: 1_000 },
};

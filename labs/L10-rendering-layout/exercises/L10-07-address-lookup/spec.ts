import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L10-07 Address lookup',
  expectedChecksum: 232703453,
  maxMetrics: { backendRequests: 12, staleResponses: 0 },
  scaleTime: false,
};

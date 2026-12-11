import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L12 Boss: Storefront',
  expectedChecksum: 169186958,
  maxMetrics: { backendRequests: 100, kilobytesTransferred: 200, policyParses: 5, bodySerializations: 10 },
  scaleTime: false,
};

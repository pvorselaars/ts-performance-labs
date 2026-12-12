import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-LH-03 Heavy dashboard',
  expectedChecksum: 2438269119,
  maxMetrics: { unusedJsKB: 50, kilobytes: 100 },
};

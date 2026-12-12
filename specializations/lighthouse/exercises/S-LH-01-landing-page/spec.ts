import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-LH-01 Landing page',
  expectedChecksum: 4056172688,
  maxMetrics: { kilobytes: 400, renderBlocking: 1 },
};

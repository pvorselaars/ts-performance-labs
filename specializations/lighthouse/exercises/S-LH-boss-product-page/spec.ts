import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-LH-boss Product page',
  expectedChecksum: 2136271857,
  maxMetrics: { kilobytes: 250, renderBlocking: 1, unusedJsKB: 20, layoutShift: 0.02 },
};

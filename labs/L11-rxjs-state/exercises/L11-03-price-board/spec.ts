import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L11-03 Price board',
  expectedChecksum: 2989314170,
  maxMetrics: { time: 20, alloc: 20, formatCalls: 2000, glitches: 0 },
};

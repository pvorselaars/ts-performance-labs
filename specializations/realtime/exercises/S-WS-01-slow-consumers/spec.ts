import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-WS-01 Slow consumers',
  expectedChecksum: 2744525291,
  maxMetrics: { time: 40, alloc: 50, serializations: 1_000, peakBufferedKB: 2_000 },
};

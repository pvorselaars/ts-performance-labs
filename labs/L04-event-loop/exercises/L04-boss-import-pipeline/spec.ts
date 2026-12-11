import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L04 Boss: import pipeline',
  expectedChecksum: 737681715160,
  maxMetrics: { time: 400, alloc: 150, loopStall: 12 },
};

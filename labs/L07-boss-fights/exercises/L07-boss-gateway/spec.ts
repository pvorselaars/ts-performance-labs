import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L07 Boss: gateway',
  expectedChecksum: 186169762,
  maxMetrics: { time: 150, alloc: 10, loopStall: 8 },
};

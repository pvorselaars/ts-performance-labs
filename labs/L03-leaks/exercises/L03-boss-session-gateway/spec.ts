import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L03 Boss: session gateway',
  expectedChecksum: 623785487,
  maxMetrics: { time: 100, alloc: 120, retained: 3 },
};

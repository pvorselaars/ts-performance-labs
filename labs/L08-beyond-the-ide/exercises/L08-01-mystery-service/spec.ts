import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L08-01 Mystery service',
  expectedChecksum: 364084482,
  maxMetrics: { time: 400, alloc: 100, retained: 3, loopStall: 25 },
};

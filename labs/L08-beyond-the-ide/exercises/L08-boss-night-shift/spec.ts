import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L08 Boss: Night shift',
  expectedChecksum: 768718623,
  maxMetrics: { time: 140, retained: 3, loopStall: 20 },
};

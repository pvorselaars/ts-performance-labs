import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L04-01 Report upload',
  expectedChecksum: 88665069144409,
  maxMetrics: { time: 150, alloc: 150, loopStall: 12 },
};

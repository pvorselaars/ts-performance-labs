import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L03-02 Report registry',
  expectedChecksum: 2323876710,
  maxMetrics: { time: 70, alloc: 100, retained: 3 },
};

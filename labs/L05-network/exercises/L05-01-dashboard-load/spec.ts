import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L05-01 Dashboard load',
  expectedChecksum: 188119332,
  maxMetrics: { time: 240, alloc: 10 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

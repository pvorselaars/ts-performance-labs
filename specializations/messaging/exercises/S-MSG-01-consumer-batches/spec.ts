import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-MSG-01 Consumer batches',
  expectedChecksum: 1370685477,
  maxMetrics: { time: 100, dbWrites: 40, failedWrites: 5 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

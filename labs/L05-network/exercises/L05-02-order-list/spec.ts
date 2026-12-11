import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L05-02 Order list',
  expectedChecksum: 148927108780086,
  maxMetrics: { time: 130, alloc: 5 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

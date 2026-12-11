import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L12-02 Widget requests',
  expectedChecksum: 682739390,
  maxMetrics: { time: 100, alloc: 8, backendRequests: 60 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

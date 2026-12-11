import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L11-02 Order page',
  expectedChecksum: 2880071804,
  maxMetrics: { time: 350, alloc: 5, requests: 15, openSubscriptions: 0 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L04-02 Avatar lookup',
  expectedChecksum: 881471105405503,
  maxMetrics: { time: 250, alloc: 10 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

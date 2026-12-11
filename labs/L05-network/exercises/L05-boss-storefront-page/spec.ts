import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L05 Boss: storefront page',
  expectedChecksum: 473390715,
  maxMetrics: { time: 250, alloc: 20 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L11-01 Search box',
  expectedChecksum: 4170049862,
  maxMetrics: { time: 1800, alloc: 5, requests: 4, openSubscriptions: 0 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

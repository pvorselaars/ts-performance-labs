import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L12-03 Catalog revalidation',
  expectedChecksum: -597594330,
  maxMetrics: { time: 100, alloc: 10, backendRequests: 20, kilobytesTransferred: 250 },
  scaleTime: false,   // the run is mostly waiting on timers: a faster CPU does not shorten it
};

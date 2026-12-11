import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-RPC-01 Session per call',
  expectedChecksum: 2655537699,
  maxMetrics: { time: 20, sessions: 2, requestsServed: 150 },
  scaleTime: false,
};

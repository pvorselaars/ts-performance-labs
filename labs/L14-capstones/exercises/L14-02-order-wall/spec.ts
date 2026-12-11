import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L14-02 Order wall',
  expectedChecksum: 785377960,
  maxMetrics: { backendRequests: 8, openCalls: 100, handledEvents: 80, liveSubscribers: 0 },
};

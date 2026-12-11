import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L11 Boss: Trading desk',
  expectedChecksum: 185995985,
  maxMetrics: { searchRequests: 4, orderRequests: 8, formatCalls: 700, glitches: 0, openSubscriptions: 0 },
  scaleTime: false,
};

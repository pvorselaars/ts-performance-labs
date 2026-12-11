import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-PAT-01 Limiter and idempotency',
  expectedChecksum: 45221911726613,
  maxMetrics: { time: 20, alloc: 40, scans: 100_000, peakKeys: 6_000 },
};

import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L10-08 Ledger table',
  expectedChecksum: 739954338,
  maxMetrics: { time: 40, listeners: 10 },
};

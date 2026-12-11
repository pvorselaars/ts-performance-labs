import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-SIG-01 Alarm banner',
  expectedChecksum: 173214384,
  maxMetrics: { bannerFormats: 10, notifications: 3 },
};

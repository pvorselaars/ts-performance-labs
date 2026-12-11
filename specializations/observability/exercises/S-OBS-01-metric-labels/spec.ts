import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'S-OBS-01 Metric labels',
  expectedChecksum: 1097693550,
  maxMetrics: { time: 60, alloc: 60, debugBuilds: 0, seriesExported: 500 },
};

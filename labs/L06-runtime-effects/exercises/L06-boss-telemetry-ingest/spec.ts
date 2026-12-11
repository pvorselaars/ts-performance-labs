import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L06 Boss: telemetry ingest',
  expectedChecksum: 545202338,
  maxMetrics: { time: 40, alloc: 60 },
};

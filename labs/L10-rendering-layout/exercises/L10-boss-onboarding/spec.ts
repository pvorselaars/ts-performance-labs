import type { LabSpec } from '../../../../src/harness-node/lab.ts';

export const spec: LabSpec = {
  name: 'L10 Boss: Onboarding',
  expectedChecksum: 681797924,
  maxMetrics: { validatorCalls: 150, autosaves: 110, recalculations: 40, backendRequests: 8, staleResponses: 0 },
  scaleTime: false,
};

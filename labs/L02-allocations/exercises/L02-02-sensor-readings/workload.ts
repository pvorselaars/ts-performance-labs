import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Reading {
  sensor: number;
  value: number;
  at: number;
  unit?: string;
  flag?: boolean;
  note?: string;
}

// Different firmware versions report different fields, in different orders.
export function parseReading(raw: {
  sensor: number;
  value: number;
  at: number;
  unit?: string;
  flag?: boolean;
  note?: string;
}): Reading {
  const r: Reading = {} as Reading;
  if (raw.note !== undefined) r.note = raw.note;
  if (raw.flag) r.flag = true;
  r.sensor = raw.sensor;
  if (raw.unit !== undefined) r.unit = raw.unit;
  r.value = raw.value;
  if (raw.note === undefined && raw.sensor % 3 === 0) r.flag = false;
  r.at = raw.at;
  return r;
}

export function averageValue(readings: Reading[]): number {
  let sum = 0;
  for (let i = 0; i < readings.length; i++) sum += readings[i].value + (readings[i].at & 1);
  return sum / readings.length;
}

function createRaw(count: number) {
  const next = createRng(42);
  const raws = [];
  for (let i = 0; i < count; i++) {
    const raw: { sensor: number; value: number; at: number; unit?: string; flag?: boolean; note?: string } = {
      sensor: next(1_000),
      value: next(10_000),
      at: i,
    };
    if (next(2) === 0) raw.unit = 'C';
    if (next(3) === 0) raw.flag = true;
    if (next(5) === 0) raw.note = 'x';
    raws.push(raw);
  }
  return raws;
}

export function workload(): number {
  const readings = createRaw(200_000).map(parseReading);
  let total = 0;
  for (let pass = 0; pass < 100; pass++) total += averageValue(readings);
  return Math.round(total * 1000);
}

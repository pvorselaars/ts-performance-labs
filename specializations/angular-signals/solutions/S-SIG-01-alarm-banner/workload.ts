import { ChangeDetectionStrategy, Component, computed, effect, Input, signal } from '@angular/core';
import { hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Reading {
  id: number;
  value: number;
  limit: number;
}

let bannerFormats = 0;
let notifications = 0;

/** What sensor `id` reads at second `t`: it wobbles around a base value; three sensors cross their limit for a while. */
function readingAt(id: number, t: number): Reading {
  const limit = 500;
  const base = 100 + ((id * 37) % 300);
  const high = (id === 3 && t >= 20 && t < 35) || (id === 77 && t >= 20 && t < 35) || (id === 150 && t >= 45);
  return { id, limit, value: high ? 600 + (t % 5) : base + ((t * ((id % 7) + 1)) % 50) };
}
const readingsAt = (t: number): Reading[] => Array.from({ length: 200 }, (_, id) => readingAt(id, t));

/** Two lists of sensor ids are the same when they hold the same ids: a new array with nothing new in it is not a change. */
const sameIds = (a: number[], b: number[]): boolean => a.length === b.length && a.every((id, i) => id === b[i]);

@Component({
  selector: 'app-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p class="banner">{{ text() }}</p>`,
})
class BannerComponent {
  @Input({ required: true }) alarms!: number[];
  text(): string {
    bannerFormats++;
    const ids = this.alarms;
    return ids.length === 0 ? 'all clear' : `${ids.length} alarms: ${ids.map((id) => `sensor ${id}`).join(', ')}`;
  }
}

@Component({
  selector: 'app-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BannerComponent],
  template: `
    <h1>Plant, second {{ seconds() }}</h1>
    <app-banner [alarms]="alarms()" />
  `,
})
class BoardComponent {
  readonly seconds = signal(0);
  readonly readings = signal<Reading[]>(readingsAt(0));

  /** Ids of the sensors over their limit. */
  readonly alarms = computed(
    () =>
      this.readings()
        .filter((r) => r.value > r.limit)
        .map((r) => r.id),
    { equal: sameIds },
  );

  constructor() {
    // Tell the pager service about the alarms that are active.
    effect(() => {
      const ids = this.alarms();
      notifications += ids.length > 0 ? 1 : 0;
    });
  }
}

// The board runs for 60 seconds: every second all 200 sensors report.
export async function workload(): Promise<number> {
  bannerFormats = 0;
  notifications = 0;
  return withApp(BoardComponent, 'app-board', (app, doc) => {
    const board = app.components[0]!.instance as BoardComponent;
    app.tick();
    let checksum = 0;
    for (let t = 1; t <= 60; t++) {
      board.seconds.set(t);
      board.readings.set(readingsAt(t));
      app.tick();
      checksum = (checksum * 31 + (hash32(doc.body.textContent ?? '') >>> 0)) % 1_000_000_007; // what is on screen, every second
    }
    return checksum;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { bannerFormats, notifications };
}

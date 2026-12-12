import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Gauge {
  id: number;
  label: string;
  value: number;
  limit: number;
}

function createGauges(count: number): Gauge[] {
  const next = createRng(42);
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    label: `Sensor ${next(900) + 100}`,
    value: next(1_000),
    limit: 300 + next(700),
  }));
}

let describeCalls = 0;
function describeGauge(g: Gauge): string {
  describeCalls++;
  const pct = ((g.value / g.limit) * 100).toLocaleString('nl-NL', { maximumFractionDigits: 1 });
  return `${g.label}: ${g.value.toLocaleString('nl-NL')} of ${g.limit.toLocaleString('nl-NL')} (${pct}%)`;
}

@Component({
  selector: 'app-gauge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<li [class.alarm]="gauge.value > gauge.limit">{{ text() }}</li>`,
})
class GaugeComponent {
  @Input({ required: true }) gauge!: Gauge;
  text(): string {
    return describeGauge(this.gauge);
  }
}

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GaugeComponent],
  template: `
    <h1>Plant status, {{ seconds }}s since start</h1>
    <ul>
      @for (g of gauges; track g.id) { <app-gauge [gauge]="g" /> }
    </ul>
  `,
})
class DashboardComponent {
  gauges = createGauges(150);
  seconds = 0;
}

// The dashboard is on a wall screen for 40 seconds. Every second the clock moves; every fifth second the feed delivers
// a new reading for one gauge.
export async function workload(): Promise<number> {
  describeCalls = 0;
  return withApp(DashboardComponent, 'app-dashboard', (app, doc) => {
    const page = app.components[0]!.instance as DashboardComponent;
    for (let second = 1; second <= 40; second++) {
      page.seconds = second;
      if (second % 5 === 0) {
        // The feed's update: a new object, so the gauge's input changes (OnPush looks at the input, not inside it).
        const i = (second * 7) % page.gauges.length;
        page.gauges = page.gauges.map((g, j) => (j === i ? { ...g, value: g.value + 123 } : g));
      }
      app.tick();
    }
    return hash32(doc.body.textContent ?? '') >>> 0;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { describeCalls };
}

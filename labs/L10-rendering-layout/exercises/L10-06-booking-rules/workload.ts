// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

let autosaves = 0;
let recalculations = 0;

const rateFor = (guests: number): number => 8_000 + Math.max(0, guests - 2) * 1_500; // cents per night
const nightsBetween = (start: number, end: number): number => Math.max(0, end - start);

@Component({
  selector: 'app-booking',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      <input formControlName="start" /> <input formControlName="end" /> <input formControlName="guests" />
      <input formControlName="nights" readonly /> <input formControlName="rate" readonly /> <input formControlName="total" readonly />
    </form>
    <p class="summary">{{ form.value.nights }} nights x {{ (form.value.rate ?? 0) / 100 }} = {{ (form.value.total ?? 0) / 100 }}</p>
  `,
})
class Booking {
  readonly form = new FormGroup({
    start: new FormControl(1),
    end: new FormControl(3),
    guests: new FormControl(2),
    nights: new FormControl(2),
    rate: new FormControl(rateFor(2)),
    total: new FormControl(2 * rateFor(2)),
  });
  saved = '';

  constructor() {
    const c = this.form.controls;
    // Each derived field follows the fields it depends on.
    c.start.valueChanges.subscribe(() => {
      recalculations++;
      c.nights.setValue(nightsBetween(c.start.value!, c.end.value!));
    });
    c.end.valueChanges.subscribe(() => {
      recalculations++;
      c.nights.setValue(nightsBetween(c.start.value!, c.end.value!));
    });
    c.guests.valueChanges.subscribe(() => {
      recalculations++;
      c.rate.setValue(rateFor(c.guests.value!));
    });
    c.nights.valueChanges.subscribe(() => {
      recalculations++;
      c.total.setValue(c.nights.value! * c.rate.value!);
    });
    c.rate.valueChanges.subscribe(() => {
      recalculations++;
      c.total.setValue(c.nights.value! * c.rate.value!);
    });
    // The draft is saved whenever the form changes.
    this.form.valueChanges.subscribe((v) => {
      autosaves++;
      this.saved = JSON.stringify(v);
    });
  }
}

// A guest plays with the booking form: 80 edits to the start date, the end date and the number of guests.
export async function workload(): Promise<number> {
  autosaves = 0;
  recalculations = 0;
  const next = createRng(42);
  return withApp(Booking, 'app-booking', (app, doc) => {
    const page = app.components[0]!.instance as Booking;
    app.tick();
    let checksum = 0;
    for (let edit = 0; edit < 80; edit++) {
      const field = (['start', 'end', 'guests'] as const)[next(3)]!;
      page.form.controls[field].setValue(field === 'guests' ? 1 + next(6) : 1 + next(14));
      app.tick();
      checksum =
        (checksum * 31 + (hash32((doc.querySelector('.summary')?.textContent ?? '') + page.saved) >>> 0)) %
        1_000_000_007;
    }
    return checksum;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { autosaves, recalculations };
}

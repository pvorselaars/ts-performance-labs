// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

const Lines = 150;
const Limit = 4_000_000; // cents: an invoice may not go over this

let formatCalls = 0;
let summedValues = 0;
let validatorRuns = 0;

const euro = (cents: number): string => {
  formatCalls++;
  return (cents / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' });
};

@Component({
  selector: 'app-invoice',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      @for (i of indexes; track i) {
        <label>
          Line {{ i + 1 }}
          <input type="number" [formControlName]="'line' + i" />
          <span class="amount">{{ amounts[i] }}</span>
        </label>
      }
    </form>
    <p class="total">Total: {{ totalText }}</p>
    @if (overBudget) { <p class="error">Over the limit of {{ limitText }}</p> }
  `,
})
class InvoiceForm {
  readonly indexes = Array.from({ length: Lines }, (_, i) => i);
  readonly limitText = euro(Limit);
  readonly form = new FormGroup(
    Object.fromEntries(this.indexes.map((i) => ['line' + i, new FormControl(10_000 + i * 100, [Validators.min(0)])])),
  );
  // What the page shows is kept up to date for the one line that changed, instead of being worked out again for all of them.
  private readonly values = this.indexes.map((i) => 10_000 + i * 100);
  private total = this.values.reduce((a, b) => a + b, 0);
  amounts = this.values.map((v) => euro(v));
  totalText = euro(this.total);
  overBudget = this.total > Limit;

  constructor() {
    this.indexes.forEach((i) =>
      this.form.get('line' + i)!.valueChanges.subscribe((value) => {
        const cents = Number(value) || 0;
        this.total += cents - this.values[i]!;
        summedValues += 2;
        this.values[i] = cents;
        this.amounts[i] = euro(cents);
        this.totalText = euro(this.total);
        this.overBudget = this.total > Limit;
      }),
    );
  }
}

// The clerk fills in the invoice: 60 edits, one field at a time. A few of them push it over the limit.
export async function workload(): Promise<number> {
  formatCalls = 0;
  summedValues = 0;
  validatorRuns = 0;
  const next = createRng(42);
  return withApp(InvoiceForm, 'app-invoice', (app, doc) => {
    const page = app.components[0]!.instance as InvoiceForm;
    app.tick();
    let checksum = 0;
    for (let edit = 0; edit < 60; edit++) {
      const line = next(Lines);
      page.form.get('line' + line)!.setValue(edit % 7 === 6 ? 3_000_000 : next(60_000));
      app.tick();
      checksum =
        (checksum * 31 +
          hash32(doc.querySelector('.total')?.textContent ?? '') +
          (doc.querySelector('.error') ? 1 : 0)) %
        1_000_000_007;
    }
    return checksum;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { formatCalls, summedValues, validatorRuns };
}

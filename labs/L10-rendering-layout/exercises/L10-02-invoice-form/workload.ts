// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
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

/** The invoice may not exceed the limit: a rule about the whole form. */
function withinLimit(group: AbstractControl): ValidationErrors | null {
  validatorRuns++;
  let total = 0;
  for (const control of Object.values((group as FormGroup).controls)) {
    total += Number(control.value) || 0;
    summedValues++;
  }
  return total > Limit ? { overBudget: total } : null;
}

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
          <span class="amount">{{ amountText(i) }}</span>
        </label>
      }
    </form>
    <p class="total">Total: {{ totalText() }}</p>
    @if (form.errors?.['overBudget']) { <p class="error">Over the limit of {{ limitText }}</p> }
  `,
})
class InvoiceForm {
  readonly indexes = Array.from({ length: Lines }, (_, i) => i);
  readonly limitText = euro(Limit);
  readonly form = new FormGroup(
    Object.fromEntries(this.indexes.map((i) => ['line' + i, new FormControl(10_000 + i * 100, [Validators.min(0)])])),
    { validators: [withinLimit] },
  );
  amountText(i: number): string {
    return euro(Number(this.form.get('line' + i)!.value) || 0);
  }
  totalText(): string {
    let total = 0;
    for (const control of Object.values(this.form.controls)) {
      total += Number(control.value) || 0;
      summedValues++;
    }
    return euro(total);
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

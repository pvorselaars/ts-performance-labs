// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

interface Address {
  street: string;
  city: string;
}

let validatorCalls = 0;
let autosaves = 0;
let recalculations = 0;
let backendRequests = 0;
let staleResponses = 0;

const server = fakeServer((req) => {
  backendRequests++;
  const code = decodeURIComponent(req.url.split('/').pop()!);
  if (!/^\d{4}[A-Z]{2}$/.test(code)) return { status: 404 };
  return { body: { street: `Laan ${(hash32(code) % 90) + 1}`, city: `City ${hash32(code + 'c') % 40}` } };
}, 2);

/** A validator that does a little real work: normalise, then test against a pattern. */
function pattern(name: string, re: RegExp, minLength = 1): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    validatorCalls++;
    const v = String(c.value ?? '')
      .trim()
      .normalize('NFKC');
    return v.length >= minLength && re.test(v) ? null : { [name]: true };
  };
}
const confirmMatches: ValidatorFn = (c) => {
  validatorCalls++;
  return c.value === c.parent?.get('password')?.value ? null : { mismatch: true };
};

const pricePerSeat = (plan: number): number => [0, 900, 1_400, 2_100][plan]!; // cents per seat per month
const Fields = ['name', 'email', 'password', 'confirm', 'postcode'] as const;

@Component({
  selector: 'app-onboarding',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <form [formGroup]="form">
      @for (f of fields; track f) { <label>{{ f }} <input [formControlName]="f" /> <span class="err">{{ errorOf(f) }}</span></label> }
      <input formControlName="plan" /> <input formControlName="seats" />
      <input formControlName="monthly" readonly /> <input formControlName="annual" readonly /> <input formControlName="discount" readonly />
      <button [disabled]="form.invalid">Start</button>
    </form>
    <p class="state">{{ form.valid ? 'ready' : 'incomplete' }}</p>
    <p class="price">{{ form.value.seats }} seats: {{ (form.value.monthly ?? 0) / 100 }} a month, {{ (form.value.annual ?? 0) / 100 }} a year, discount {{ (form.value.discount ?? 0) / 100 }}</p>
    <p class="address">{{ address ? address.street + ', ' + address.city : 'no address' }}</p>
  `,
})
class Onboarding {
  private http = inject(HttpClient);
  readonly fields = Fields;
  address: Address | null = null;
  saved = '';
  readonly form = new FormGroup({
    name: new FormControl('', [pattern('name', /^[\p{L} .'-]+$/u, 2)]),
    email: new FormControl('', [pattern('email', /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i)]),
    password: new FormControl('', [pattern('password', /^(?=.*\d)(?=.*[a-z]).{8,}$/i)]),
    confirm: new FormControl('', [confirmMatches]),
    postcode: new FormControl('', [pattern('postcode', /^\d{4} ?[A-Z]{2}$/)]),
    plan: new FormControl(1),
    seats: new FormControl(5),
    monthly: new FormControl(5 * pricePerSeat(1)),
    annual: new FormControl(5 * pricePerSeat(1) * 12),
    discount: new FormControl(0),
  });

  constructor() {
    const c = this.form.controls;
    // Keep the Start button honest: whenever anything changes, make sure every field is validated again.
    this.form.valueChanges.subscribe(() => {
      for (const control of Object.values(this.form.controls)) control.updateValueAndValidity({ emitEvent: false });
    });
    // Each derived price follows the fields it depends on.
    c.plan.valueChanges.subscribe(() => {
      recalculations++;
      c.monthly.setValue(c.seats.value! * pricePerSeat(c.plan.value!));
    });
    c.seats.valueChanges.subscribe(() => {
      recalculations++;
      c.monthly.setValue(c.seats.value! * pricePerSeat(c.plan.value!));
    });
    c.monthly.valueChanges.subscribe(() => {
      recalculations++;
      c.annual.setValue(c.monthly.value! * 12);
    });
    c.annual.valueChanges.subscribe(() => {
      recalculations++;
      c.discount.setValue(Math.round(c.annual.value! * (c.seats.value! >= 10 ? 0.1 : 0)));
    });
    // The draft is saved whenever the form changes.
    this.form.valueChanges.subscribe((v) => {
      autosaves++;
      this.saved = JSON.stringify(v);
    });
    // When the postcode changes, look the address up.
    c.postcode.valueChanges.subscribe((code) => {
      this.http.get<Address>(`/api/address/${encodeURIComponent(code!)}`).subscribe({
        next: (a) => {
          if (c.postcode.value === code) this.address = a;
          else staleResponses++;
        },
        error: () => {
          if (c.postcode.value === code) this.address = null;
          else staleResponses++;
        },
      });
    });
  }

  errorOf(f: string): string {
    return Object.keys(this.form.get(f)!.errors ?? {}).join(',');
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const values: Record<string, string[]> = {
  name: ['Ada', 'Ada Lovelace'],
  email: ['ada@', 'ada@example.org'],
  password: ['abc', 'secret123'],
  confirm: ['secret', 'secret123'],
};
const Postcodes = ['1011AB', '2511CV', '3511LX', '5611EM'];

// A new customer signs up: 60 edits to the details and the plan, then types four postcodes a character at a time.
export async function workload(): Promise<number> {
  validatorCalls = 0;
  autosaves = 0;
  recalculations = 0;
  backendRequests = 0;
  staleResponses = 0;
  const next = createRng(42);
  return withApp(
    Onboarding,
    'app-onboarding',
    async (app, doc) => {
      const page = app.components[0]!.instance as Onboarding;
      app.tick();
      let checksum = 0;
      const record = () => {
        checksum =
          (checksum * 31 +
            (hash32(
              (doc.querySelector('.state')?.textContent ?? '') +
                (doc.querySelector('.price')?.textContent ?? '') +
                Array.from(doc.getElementsByClassName('err'))
                  .map((e) => e.textContent)
                  .join('|') +
                page.saved,
            ) >>>
              0)) %
          1_000_000_007;
      };
      for (let edit = 0; edit < 60; edit++) {
        const which = next(8);
        if (which < 4) {
          const f = Fields[which]!;
          const o = values[f]!;
          page.form.get(f)!.setValue(o[next(o.length)]!);
        } else if (which < 6) page.form.controls.plan.setValue(1 + next(3));
        else page.form.controls.seats.setValue(1 + next(20));
        app.tick();
        record();
      }
      for (const code of Postcodes) {
        for (let n = 1; n <= code.length; n++) {
          page.form.controls.postcode.setValue(code.slice(0, n));
          await sleep(1);
        }
        await sleep(40);
        app.tick();
        checksum = (checksum * 31 + (hash32(doc.querySelector('.address')?.textContent ?? '') >>> 0)) % 1_000_000_007;
      }
      record();
      return checksum;
    },
    [provideHttpClient(), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { validatorCalls, autosaves, recalculations, backendRequests, staleResponses };
}

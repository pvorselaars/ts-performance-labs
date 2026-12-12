// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

let validatorCalls = 0;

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
  const password = c.parent?.get('password')?.value;
  return c.value === password ? null : { mismatch: true };
};

const termsRule: ValidatorFn = (group) => {
  validatorCalls++;
  return (group as FormGroup).get('company')!.value || (group as FormGroup).get('name')!.value
    ? null
    : { anonymous: true };
};

const Fields = ['name', 'email', 'phone', 'password', 'confirm', 'company', 'vat', 'postcode'] as const;

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      @for (f of fields; track f) { <label>{{ f }} <input [formControlName]="f" /> <span class="err">{{ errorOf(f) }}</span></label> }
      <button [disabled]="form.invalid">Sign up</button>
    </form>
    <p class="state">{{ form.valid ? 'ready' : 'incomplete' }}</p>
  `,
})
class Signup {
  readonly fields = Fields;
  readonly form = new FormGroup(
    {
      name: new FormControl('', [pattern('name', /^[\p{L} .'-]+$/u, 2)]),
      email: new FormControl('', [pattern('email', /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i)]),
      phone: new FormControl('', [pattern('phone', /^\+?[0-9 ()-]{8,}$/)]),
      password: new FormControl('', [pattern('password', /^(?=.*\d)(?=.*[a-z]).{8,}$/i)]),
      confirm: new FormControl('', [confirmMatches]),
      company: new FormControl('', [pattern('company', /^.{2,}$/)]),
      vat: new FormControl('', [pattern('vat', /^NL\d{9}B\d{2}$/)]),
      postcode: new FormControl('', [pattern('postcode', /^\d{4} ?[A-Z]{2}$/)]),
    },
    { validators: [termsRule] },
  );

  constructor() {
    // Keep the Sign up button honest: whenever anything changes, make sure every field is validated again.
    this.form.valueChanges.subscribe(() => {
      for (const control of Object.values(this.form.controls)) control.updateValueAndValidity({ emitEvent: false });
    });
  }

  errorOf(f: string): string {
    return Object.keys(this.form.get(f)!.errors ?? {}).join(',');
  }
}

const values: Record<string, string[]> = {
  name: ['Ada', 'Ada Lovelace'],
  email: ['ada@', 'ada@example.org'],
  phone: ['06 123', '+31 6 1234 5678'],
  password: ['abc', 'secret123'],
  confirm: ['secret', 'secret123'],
  company: ['An', 'Analytical Engines'],
  vat: ['NL12', 'NL123456789B01'],
  postcode: ['1011', '1011 AB'],
};

// A visitor fills in the signup form: 60 edits, a field at a time, with the occasional correction.
export async function workload(): Promise<number> {
  validatorCalls = 0;
  const next = createRng(42);
  return withApp(Signup, 'app-signup', (app, doc) => {
    const page = app.components[0]!.instance as Signup;
    app.tick();
    let checksum = 0;
    for (let edit = 0; edit < 60; edit++) {
      const field = Fields[next(Fields.length)]!;
      const options = values[field]!;
      page.form.get(field)!.setValue(options[next(options.length)]!);
      app.tick();
      checksum =
        (checksum * 31 +
          hash32(
            (doc.querySelector('.state')?.textContent ?? '') +
              Array.from(doc.getElementsByClassName('err'))
                .map((e) => e.textContent)
                .join('|'),
          )) %
        1_000_000_007;
    }
    return checksum;
  });
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { validatorCalls };
}

// boot.ts must come first: it loads the JIT compiler, which @angular/common and @angular/forms need when imported.
import { withApp } from '../../../../labs-angular/src/boot.ts';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { hash32 } from '../../../../src/harness-node/lab.ts';
import { fakeServer } from '../../../../labs-angular/src/fake-http.ts';

interface Address {
  street: string;
  city: string;
}

let backendRequests = 0;
let staleResponses = 0;

const server = fakeServer((req) => {
  backendRequests++;
  const code = decodeURIComponent(req.url.split('/').pop()!);
  if (!/^\d{4}[A-Z]{2}$/.test(code)) return { status: 404 };
  return { body: { street: `Laan ${(hash32(code) % 90) + 1}`, city: `City ${hash32(code + 'c') % 40}` } };
}, 2);

@Component({
  selector: 'app-address',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<input [formControl]="postcode" /> <p class="address">{{ address ? address.street + ', ' + address.city : 'no address' }}</p>`,
})
class AddressForm {
  private http = inject(HttpClient);
  readonly postcode = new FormControl('', { nonNullable: true });
  address: Address | null = null;

  constructor() {
    // When the postcode changes, look the address up.
    this.postcode.valueChanges.subscribe((code) => {
      this.http.get<Address>(`/api/address/${encodeURIComponent(code)}`).subscribe({
        next: (a) => {
          if (this.postcode.value === code) this.address = a;
          else staleResponses++;
        },
        error: () => {
          if (this.postcode.value === code) this.address = null;
          else staleResponses++;
        },
      });
    });
  }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const Postcodes = ['1011AB', '2511CV', '3511LX', '5611EM', '6811BP', '8011PA', '9711LM', '1017BS'];

// A clerk types eight postcodes, one character at a time, and waits for each address to show.
export async function workload(): Promise<number> {
  backendRequests = 0;
  staleResponses = 0;
  return withApp(
    AddressForm,
    'app-address',
    async (app, doc) => {
      const page = app.components[0]!.instance as AddressForm;
      app.tick();
      let checksum = 0;
      for (const code of Postcodes) {
        for (let n = 1; n <= code.length; n++) {
          page.postcode.setValue(code.slice(0, n));
          await sleep(1);
        }
        await sleep(40);
        app.tick();
        checksum = (checksum * 31 + (hash32(doc.querySelector('.address')?.textContent ?? '') >>> 0)) % 1_000_000_007;
      }
      return checksum;
    },
    [provideHttpClient(), server],
  );
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { backendRequests, staleResponses };
}

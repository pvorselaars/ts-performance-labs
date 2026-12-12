// The entry point of the app. The build measures what it takes to ship this file; `run()` is what the app does.
import { invoiceLine } from './features/invoices.ts';
import { reportLine } from './features/reports.ts';

/** One invoice and one report line per amount; the checksum covers every character of the text. */
export function run(): number {
  let checksum = 0;
  const codes = ['EUR', 'USD'];
  for (let i = 0; i < 40; i++) {
    const text =
      i % 2 === 0
        ? invoiceLine(12_345 * (i + 1), codes[i % 4 === 0 ? 0 : 1]!)
        : reportLine(99_999 * (i + 1), codes[(i >> 1) % 2]!);
    for (let c = 0; c < text.length; c++) checksum = (checksum * 31 + text.charCodeAt(c)) % 1_000_000_007;
  }
  return checksum;
}

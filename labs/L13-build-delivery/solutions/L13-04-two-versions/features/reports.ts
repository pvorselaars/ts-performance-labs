// The reporting feature, added later, against the newest version of the currency library.
import { format, nameOf } from '../vendor/currency-1.9/index.ts';

export function reportLine(cents: number, code: string): string {
  return `${nameOf(code, 'en')}: ${format(cents, code)}`;
}

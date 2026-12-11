// The invoicing feature, written against the currency library at the version it was first built with.
import { format, nameOf } from '../vendor/currency-1.4/index.ts';

export function invoiceLine(cents: number, code: string): string {
  return `${nameOf(code, 'nl')}: ${format(cents, code)}`;
}

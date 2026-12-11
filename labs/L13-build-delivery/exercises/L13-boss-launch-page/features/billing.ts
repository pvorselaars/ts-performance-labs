// The billing page: used by account owners, about one visitor in ten.
import { renderCard } from '../ui/index.ts';
import { groupBy, mapValues, sumBy } from 'lodash-es';

export function render(user: string): string {
  const lines = Array.from({ length: 60 }, (_, i) => ({ plan: `plan-${i % 4}`, cents: 1000 + i * 17 }));
  const totals = mapValues(groupBy(lines, 'plan'), (rows) => sumBy(rows, 'cents'));
  return renderCard(`Billing for ${user}: ${Object.keys(totals).length} plans, ${sumBy(lines, 'cents')}`);
}

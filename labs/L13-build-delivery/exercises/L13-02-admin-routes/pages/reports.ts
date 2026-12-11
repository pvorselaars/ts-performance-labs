// Reports: opened by some users every day, but not by everyone.
import { chunk, flatten, orderBy, sumBy, uniqBy } from 'lodash-es';

export function render(user: string): string {
  const rows = Array.from({ length: 90 }, (_, i) => ({ id: i % 40, amount: (i * 37) % 500 }));
  const pages = chunk(orderBy(uniqBy(rows, 'id'), ['amount'], ['desc']), 10);
  return `Reports for ${user}: ${pages.length} pages, total ${sumBy(flatten(pages), 'amount')}`;
}

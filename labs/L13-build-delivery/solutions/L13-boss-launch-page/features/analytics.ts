// The analytics page: staff only.
import { renderTabs } from '../ui/tabs.ts';
import { range, maxBy, toPairs, mapValues, groupBy, sumBy } from 'lodash-es';

export function render(user: string): string {
  const visits = range(1, 400).map((i) => ({ page: `page-${i % 23}`, ms: (i * 37) % 900 }));
  const slowest = maxBy(toPairs(mapValues(groupBy(visits, 'page'), (v) => sumBy(v, 'ms'))), 1)!;
  return renderTabs(`Analytics for ${user}: slowest ${slowest[0]}`);
}

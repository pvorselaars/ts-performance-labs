// The analytics page: staff only.
import { renderTabs } from '../ui/index.ts';
import _ from 'lodash';

export function render(user: string): string {
  const visits = _.range(1, 400).map((i) => ({ page: `page-${i % 23}`, ms: (i * 37) % 900 }));
  const slowest = _.maxBy(_.toPairs(_.mapValues(_.groupBy(visits, 'page'), (v) => _.sumBy(v, 'ms'))), 1)!;
  return renderTabs(`Analytics for ${user}: slowest ${slowest[0]}`);
}

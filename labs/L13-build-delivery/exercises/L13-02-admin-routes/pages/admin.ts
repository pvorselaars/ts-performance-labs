// The admin area: rarely opened, and it brings its own heavy dependency.
import _ from 'lodash';

export function render(user: string): string {
  const audit = _.range(1, 200).map((i) => ({
    actor: `user-${i % 17}`,
    action: ['login', 'edit', 'delete'][i % 3]!,
    weight: i,
  }));
  const byActor = _.mapValues(_.groupBy(audit, 'actor'), (rows) => _.sumBy(rows, 'weight'));
  return `Admin for ${user}: ${_.size(byActor)} actors, busiest ${_.maxBy(_.toPairs(byActor), 1)![0]}`;
}

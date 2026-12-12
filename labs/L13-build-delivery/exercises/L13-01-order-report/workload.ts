// The entry point of the app. The build measures what it takes to ship this file; `run()` is what the app does.
import _ from 'lodash';

interface Order {
  customer: string;
  cents: number;
  day: number;
}

function createOrders(count: number): Order[] {
  let seed = 42;
  const next = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % n;
  };
  return Array.from({ length: count }, () => ({
    customer: `customer-${next(60)}`,
    cents: 500 + next(50_000),
    day: next(30),
  }));
}

/** The report the dashboard shows: the five best customers by revenue, and the busiest day. */
export function run(): number {
  const orders = createOrders(5_000);
  const revenue = _.mapValues(_.groupBy(orders, 'customer'), (list) => _.sumBy(list, 'cents'));
  const top = _.take(_.orderBy(_.toPairs(revenue), [1], ['desc']), 5);
  const busiest = _.maxBy(_.toPairs(_.countBy(orders, 'day')), 1)!;
  let checksum = 0;
  for (const [customer, cents] of top) checksum = (checksum * 31 + cents + customer.length) % 1_000_000_007;
  return checksum * 100 + Number(busiest[0]);
}

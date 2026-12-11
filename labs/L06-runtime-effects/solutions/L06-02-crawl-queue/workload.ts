// A crawler visits pages breadth-first: take the oldest unvisited page, record it, add the pages it links to.
// The site is generated on the fly: page n links to pages 2n+1 and 2n+2, up to the last page.
const Pages = 160_000;

function linksOf(page: number): number[] {
  const links: number[] = [];
  if (2 * page + 1 < Pages) links.push(2 * page + 1);
  if (2 * page + 2 < Pages) links.push(2 * page + 2);
  return links;
}

// Returns the pages in the order they were visited.
export function crawl(start: number): number[] {
  // The queue only ever grows at the end; a head index marks where the oldest unvisited page is.
  const queue: number[] = [start];
  const visited: number[] = [];
  for (let head = 0; head < queue.length; head++) {
    const page = queue[head];
    visited.push(page);
    for (const next of linksOf(page)) queue.push(next);
  }
  return visited;
}

export function workload(): number {
  const visited = crawl(0);
  let checksum = 0;
  for (let i = 0; i < visited.length; i += 7) checksum = (checksum * 31 + visited[i]) % 1_000_000_007;
  return checksum * 1_000_003 + visited.length;
}

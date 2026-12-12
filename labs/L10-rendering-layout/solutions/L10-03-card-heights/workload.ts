// Runs in the browser (headless Chrome), not in Node: this exercise is about layout.

const Cards = 1_200;
const PerRow = 4;

/** A product card: a heading and 1 to 6 lines, each exactly 20 px tall, so heights do not depend on which fonts are installed. */
function createCards(parent: HTMLElement): HTMLElement[] {
  const cards: HTMLElement[] = [];
  let seed = 42;
  const next = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % n;
  };
  for (let i = 0; i < Cards; i++) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.cssText = 'box-sizing:border-box;width:25%;float:left;padding:8px;border:1px solid #ccc';
    for (let line = 0; line < 1 + next(6); line++) {
      const row = document.createElement('div');
      row.style.cssText = 'height:20px;overflow:hidden';
      row.textContent = `Line ${line + 1} of card ${i}`;
      card.appendChild(row);
    }
    parent.appendChild(card);
    cards.push(card);
  }
  return cards;
}

/** Cards on one row of the grid should all be as tall as the tallest one. */
function equaliseHeights(cards: HTMLElement[]): void {
  // Read every height first, then write: the browser lays the page out once for all the reads, not once per row.
  const heights = cards.map((card) => card.offsetHeight);
  for (let first = 0; first < cards.length; first += PerRow) {
    let tallest = 0;
    for (let i = first; i < Math.min(first + PerRow, cards.length); i++) tallest = Math.max(tallest, heights[i]!);
    for (let i = first; i < Math.min(first + PerRow, cards.length); i++) cards[i]!.style.minHeight = `${tallest}px`;
  }
}

export function workload(): number {
  const grid = document.createElement('div');
  grid.style.cssText = 'width:1200px;overflow:hidden';
  document.body.appendChild(grid);
  const cards = createCards(grid);
  equaliseHeights(cards);
  let checksum = 0;
  for (let i = 0; i < cards.length; i += 7) checksum = (checksum * 31 + cards[i]!.offsetHeight) % 1_000_000_007;
  checksum = (checksum * 31 + grid.offsetHeight) % 1_000_000_007;
  grid.remove();
  return checksum;
}

// Runs in the browser (headless Chrome), not in Node: this exercise is about building and laying out a lot of DOM.

const Cards = 500;
const PerRow = 4;
let listeners = 0;
let queries = 0;

/** The app's helpers: every handler and every document-wide lookup that goes through them is counted. */
function on(el: Element, type: string, handler: (e: Event) => void): void {
  listeners++;
  el.addEventListener(type, handler);
}
function all(selector: string): NodeListOf<Element> {
  queries++;
  return document.querySelectorAll(selector);
}

function createProducts(): { id: number; name: string; lines: number; sale: boolean }[] {
  let seed = 7;
  const next = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % n;
  };
  return Array.from({ length: Cards }, (_, id) => ({
    id,
    name: `Product ${next(100_000)}`,
    lines: 1 + next(5),
    sale: next(4) === 0,
  }));
}

export function counts(): Record<string, number> {
  return { listeners, queries };
}

export function workload(): number {
  listeners = 0;
  queries = 0;
  const grid = document.createElement('div');
  grid.style.cssText = 'width:1200px;overflow:hidden';
  const status = document.createElement('p');
  document.body.append(status, grid);
  const wishlist: number[] = [];

  // The catalog: one card per product, built in one go, with one summary at the end and one handler for the whole grid.
  const products = createProducts();
  grid.innerHTML = products
    .map((p) => {
      const lines = Array.from(
        { length: p.lines },
        (_, i) => `<div style="height:20px;overflow:hidden">Line ${i + 1} of ${p.name}</div>`,
      ).join('');
      return `<div class="card" data-id="${p.id}" style="box-sizing:border-box;width:25%;float:left;padding:8px;border:1px solid #ccc"><h3>${p.name}</h3>${lines}${p.sale ? '<b class="badge">SALE</b>' : ''}<button>Wish</button></div>`;
    })
    .join('');
  status.textContent = `${all('.card').length} products, ${all('.badge').length} on sale`;
  on(grid, 'click', (e) => {
    const card = (e.target as Element).closest('button')?.closest('.card');
    if (card) wishlist.push(Number(card.getAttribute('data-id')));
  });

  const cards = Array.from(grid.children) as HTMLElement[];

  // Cards on one row of the grid should all be as tall as the tallest one: read every height first, then write.
  const heights = cards.map((card) => card.offsetHeight);
  for (let first = 0; first < cards.length; first += PerRow) {
    let tallest = 0;
    for (let i = first; i < Math.min(first + PerRow, cards.length); i++) tallest = Math.max(tallest, heights[i]!);
    for (let i = first; i < Math.min(first + PerRow, cards.length); i++) cards[i]!.style.minHeight = `${tallest}px`;
  }

  // The shopper clicks 40 wish buttons.
  const buttons = grid.querySelectorAll('button');
  for (let i = 0; i < 40; i++) (buttons[(i * 37) % buttons.length] as HTMLElement).click();

  let checksum = 0;
  const feed = [
    cards.length,
    grid.offsetHeight,
    status.textContent!.length,
    ...wishlist,
    ...cards.filter((_, i) => i % 11 === 0).map((c) => c.offsetHeight),
  ];
  for (const n of feed) checksum = (checksum * 31 + n) % 1_000_000_007;
  for (let i = 0; i < status.textContent!.length; i++)
    checksum = (checksum * 31 + status.textContent!.charCodeAt(i)) % 1_000_000_007;
  status.remove();
  grid.remove();
  return checksum;
}

// Runs in the browser (headless Chrome), not in Node: this exercise is about building a lot of DOM.

const Rows = 800;
let listeners = 0;

/** The app's event helper: every handler registered through it is counted. */
function on(el: Element, type: string, handler: (e: Event) => void): void {
  listeners++;
  el.addEventListener(type, handler);
}

function createEntries(): { id: number; account: string; memo: string; cents: number }[] {
  let seed = 42;
  const next = (n: number) => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % n;
  };
  return Array.from({ length: Rows }, (_, id) => ({
    id,
    account: `NL${10 + next(80)}BANK${next(10_000_000)}`,
    memo: `Invoice ${next(100_000)}`,
    cents: next(1_000_000),
  }));
}

export function counts(): Record<string, number> {
  return { listeners };
}

export function workload(): number {
  listeners = 0;
  const table = document.createElement('table');
  const body = document.createElement('tbody');
  table.appendChild(body);
  document.body.appendChild(table);
  const picked: number[] = [];

  // The ledger: one row per entry, built in one go; a single handler on the table body picks the entry that was clicked.
  body.innerHTML = createEntries()
    .map(
      (e) =>
        `<tr data-id="${e.id}"><td>${e.id}</td><td>${e.account}</td><td>${e.memo}</td><td>${(e.cents / 100).toFixed(2)}</td></tr>`,
    )
    .join('');
  on(body, 'click', (e) => {
    const row = (e.target as Element).closest('tr');
    if (row) picked.push(Number(row.getAttribute('data-id')));
  });

  // The clerk clicks on 60 cells.
  const cells = body.querySelectorAll('td');
  for (let i = 0; i < 60; i++) (cells[(i * 97) % cells.length] as HTMLElement).click();

  let checksum = 0;
  for (const text of [body.rows.length, body.rows[Rows - 1]!.textContent!.length, ...picked])
    checksum = (checksum * 31 + Number(text)) % 1_000_000_007;
  const last = body.rows[Rows - 1]!.cells[1]!.textContent!;
  for (let i = 0; i < last.length; i++) checksum = (checksum * 31 + last.charCodeAt(i)) % 1_000_000_007;
  table.remove();
  return checksum;
}

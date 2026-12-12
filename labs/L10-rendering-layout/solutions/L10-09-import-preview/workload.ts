import { ChangeDetectionStrategy, Component } from '@angular/core';
import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';
import { withApp } from '../../../../labs-angular/src/boot.ts';

interface Entry {
  id: number;
  name: string;
  day: string;
  cents: number;
}

/** The file the clerk picked: 40,000 lines of `id;name;yyyy-mm-dd;amount`. */
function createFile(): string {
  const next = createRng(42);
  const lines: string[] = [];
  for (let i = 0; i < 40_000; i++)
    lines.push(
      `${i};Customer ${next(5_000)};2026-${String(1 + next(12)).padStart(2, '0')}-${String(1 + next(28)).padStart(2, '0')};${(next(900_000) / 100).toFixed(2)}`,
    );
  return lines.join('\n');
}

const FILE = createFile();

const dayFormat = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeZone: 'UTC' });
function parseLine(line: string): Entry {
  const [id, name, day, amount] = line.split(';');
  return {
    id: Number(id),
    name: name!.trim(),
    day: dayFormat.format(new Date(`${day}T00:00:00Z`)),
    cents: Math.round(Number(amount) * 100),
  };
}

@Component({
  selector: 'app-import',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <p class="status">{{ status }}</p>
    <ul>@for (e of preview; track e.id) { <li>{{ e.id }} {{ e.name }} {{ e.day }} {{ e.cents }}</li> }</ul>
  `,
})
class ImportPreview {
  status = 'choose a file';
  preview: Entry[] = [];

  /** Reads the whole file, then shows the first 100 entries and the totals. */
  async load(file: string): Promise<void> {
    this.status = 'reading...';
    const entries: Entry[] = [];
    const lines = file.split('\n');
    for (let first = 0; first < lines.length; first += 2_000) {
      for (let i = first; i < Math.min(first + 2_000, lines.length); i++) entries.push(parseLine(lines[i]!));
      await new Promise<void>((resolve) => setImmediate(resolve)); // let the loop run what is waiting before the next chunk
    }
    const total = entries.reduce((sum, e) => sum + e.cents, 0);
    this.preview = entries.slice(0, 100);
    this.status = `${entries.length} entries, total ${total}`;
  }
}

// The clerk picks a file. Anything else the page has to do (a click, a timer, a repaint) waits while the file is being read.
export async function workload(): Promise<number> {
  const file = FILE;
  return withApp(ImportPreview, 'app-import', async (app, doc) => {
    const page = app.components[0]!.instance as ImportPreview;
    app.tick();
    await page.load(file);
    app.tick();
    return hash32(doc.body.textContent ?? '') >>> 0;
  });
}

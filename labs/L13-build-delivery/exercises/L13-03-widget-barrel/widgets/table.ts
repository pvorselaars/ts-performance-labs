import { registry } from './registry.ts';

const help: Record<string, string> = {
  'table-0': 'Help text for the table widget, entry number 0, shown in the documentation overlay.',
  'table-1': 'Help text for the table widget, entry number 1, shown in the documentation overlay.',
  'table-2': 'Help text for the table widget, entry number 2, shown in the documentation overlay.',
  'table-3': 'Help text for the table widget, entry number 3, shown in the documentation overlay.',
  'table-4': 'Help text for the table widget, entry number 4, shown in the documentation overlay.',
  'table-5': 'Help text for the table widget, entry number 5, shown in the documentation overlay.',
  'table-6': 'Help text for the table widget, entry number 6, shown in the documentation overlay.',
  'table-7': 'Help text for the table widget, entry number 7, shown in the documentation overlay.',
  'table-8': 'Help text for the table widget, entry number 8, shown in the documentation overlay.',
  'table-9': 'Help text for the table widget, entry number 9, shown in the documentation overlay.',
  'table-10': 'Help text for the table widget, entry number 10, shown in the documentation overlay.',
  'table-11': 'Help text for the table widget, entry number 11, shown in the documentation overlay.',
  'table-12': 'Help text for the table widget, entry number 12, shown in the documentation overlay.',
  'table-13': 'Help text for the table widget, entry number 13, shown in the documentation overlay.',
  'table-14': 'Help text for the table widget, entry number 14, shown in the documentation overlay.',
  'table-15': 'Help text for the table widget, entry number 15, shown in the documentation overlay.',
  'table-16': 'Help text for the table widget, entry number 16, shown in the documentation overlay.',
  'table-17': 'Help text for the table widget, entry number 17, shown in the documentation overlay.',
  'table-18': 'Help text for the table widget, entry number 18, shown in the documentation overlay.',
  'table-19': 'Help text for the table widget, entry number 19, shown in the documentation overlay.',
  'table-20': 'Help text for the table widget, entry number 20, shown in the documentation overlay.',
  'table-21': 'Help text for the table widget, entry number 21, shown in the documentation overlay.',
  'table-22': 'Help text for the table widget, entry number 22, shown in the documentation overlay.',
  'table-23': 'Help text for the table widget, entry number 23, shown in the documentation overlay.',
  'table-24': 'Help text for the table widget, entry number 24, shown in the documentation overlay.',
  'table-25': 'Help text for the table widget, entry number 25, shown in the documentation overlay.',
};

export function renderTable(label: string): string {
  return `<div class="table">${label} (${Object.keys(help).length} help topics)</div>`;
}

// Every widget announces itself to the registry when its file is loaded.
registry.set('table', renderTable);

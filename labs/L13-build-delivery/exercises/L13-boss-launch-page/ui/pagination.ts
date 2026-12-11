import { registry } from './registry.ts';

const help: Record<string, string> = {
  'pagination-0': 'Help text for the pagination component, entry number 0, shown in the documentation overlay.',
  'pagination-1': 'Help text for the pagination component, entry number 1, shown in the documentation overlay.',
  'pagination-2': 'Help text for the pagination component, entry number 2, shown in the documentation overlay.',
  'pagination-3': 'Help text for the pagination component, entry number 3, shown in the documentation overlay.',
  'pagination-4': 'Help text for the pagination component, entry number 4, shown in the documentation overlay.',
  'pagination-5': 'Help text for the pagination component, entry number 5, shown in the documentation overlay.',
  'pagination-6': 'Help text for the pagination component, entry number 6, shown in the documentation overlay.',
  'pagination-7': 'Help text for the pagination component, entry number 7, shown in the documentation overlay.',
  'pagination-8': 'Help text for the pagination component, entry number 8, shown in the documentation overlay.',
  'pagination-9': 'Help text for the pagination component, entry number 9, shown in the documentation overlay.',
  'pagination-10': 'Help text for the pagination component, entry number 10, shown in the documentation overlay.',
  'pagination-11': 'Help text for the pagination component, entry number 11, shown in the documentation overlay.',
  'pagination-12': 'Help text for the pagination component, entry number 12, shown in the documentation overlay.',
  'pagination-13': 'Help text for the pagination component, entry number 13, shown in the documentation overlay.',
  'pagination-14': 'Help text for the pagination component, entry number 14, shown in the documentation overlay.',
  'pagination-15': 'Help text for the pagination component, entry number 15, shown in the documentation overlay.',
  'pagination-16': 'Help text for the pagination component, entry number 16, shown in the documentation overlay.',
  'pagination-17': 'Help text for the pagination component, entry number 17, shown in the documentation overlay.',
  'pagination-18': 'Help text for the pagination component, entry number 18, shown in the documentation overlay.',
  'pagination-19': 'Help text for the pagination component, entry number 19, shown in the documentation overlay.',
  'pagination-20': 'Help text for the pagination component, entry number 20, shown in the documentation overlay.',
  'pagination-21': 'Help text for the pagination component, entry number 21, shown in the documentation overlay.',
  'pagination-22': 'Help text for the pagination component, entry number 22, shown in the documentation overlay.',
  'pagination-23': 'Help text for the pagination component, entry number 23, shown in the documentation overlay.',
  'pagination-24': 'Help text for the pagination component, entry number 24, shown in the documentation overlay.',
  'pagination-25': 'Help text for the pagination component, entry number 25, shown in the documentation overlay.',
};

export function renderPagination(label: string): string {
  return `<div class="pagination">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('pagination', renderPagination);

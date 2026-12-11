import { registry } from './registry.ts';

const help: Record<string, string> = {
  'badge-0': 'Help text for the badge component, entry number 0, shown in the documentation overlay.',
  'badge-1': 'Help text for the badge component, entry number 1, shown in the documentation overlay.',
  'badge-2': 'Help text for the badge component, entry number 2, shown in the documentation overlay.',
  'badge-3': 'Help text for the badge component, entry number 3, shown in the documentation overlay.',
  'badge-4': 'Help text for the badge component, entry number 4, shown in the documentation overlay.',
  'badge-5': 'Help text for the badge component, entry number 5, shown in the documentation overlay.',
  'badge-6': 'Help text for the badge component, entry number 6, shown in the documentation overlay.',
  'badge-7': 'Help text for the badge component, entry number 7, shown in the documentation overlay.',
  'badge-8': 'Help text for the badge component, entry number 8, shown in the documentation overlay.',
  'badge-9': 'Help text for the badge component, entry number 9, shown in the documentation overlay.',
  'badge-10': 'Help text for the badge component, entry number 10, shown in the documentation overlay.',
  'badge-11': 'Help text for the badge component, entry number 11, shown in the documentation overlay.',
  'badge-12': 'Help text for the badge component, entry number 12, shown in the documentation overlay.',
  'badge-13': 'Help text for the badge component, entry number 13, shown in the documentation overlay.',
  'badge-14': 'Help text for the badge component, entry number 14, shown in the documentation overlay.',
  'badge-15': 'Help text for the badge component, entry number 15, shown in the documentation overlay.',
  'badge-16': 'Help text for the badge component, entry number 16, shown in the documentation overlay.',
  'badge-17': 'Help text for the badge component, entry number 17, shown in the documentation overlay.',
  'badge-18': 'Help text for the badge component, entry number 18, shown in the documentation overlay.',
  'badge-19': 'Help text for the badge component, entry number 19, shown in the documentation overlay.',
  'badge-20': 'Help text for the badge component, entry number 20, shown in the documentation overlay.',
  'badge-21': 'Help text for the badge component, entry number 21, shown in the documentation overlay.',
  'badge-22': 'Help text for the badge component, entry number 22, shown in the documentation overlay.',
  'badge-23': 'Help text for the badge component, entry number 23, shown in the documentation overlay.',
  'badge-24': 'Help text for the badge component, entry number 24, shown in the documentation overlay.',
  'badge-25': 'Help text for the badge component, entry number 25, shown in the documentation overlay.',
};

export function renderBadge(label: string): string {
  return `<div class="badge">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('badge', renderBadge);

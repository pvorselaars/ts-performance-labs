import { registry } from './registry.ts';

const help: Record<string, string> = {
  'card-0': 'Help text for the card component, entry number 0, shown in the documentation overlay.',
  'card-1': 'Help text for the card component, entry number 1, shown in the documentation overlay.',
  'card-2': 'Help text for the card component, entry number 2, shown in the documentation overlay.',
  'card-3': 'Help text for the card component, entry number 3, shown in the documentation overlay.',
  'card-4': 'Help text for the card component, entry number 4, shown in the documentation overlay.',
  'card-5': 'Help text for the card component, entry number 5, shown in the documentation overlay.',
  'card-6': 'Help text for the card component, entry number 6, shown in the documentation overlay.',
  'card-7': 'Help text for the card component, entry number 7, shown in the documentation overlay.',
  'card-8': 'Help text for the card component, entry number 8, shown in the documentation overlay.',
  'card-9': 'Help text for the card component, entry number 9, shown in the documentation overlay.',
  'card-10': 'Help text for the card component, entry number 10, shown in the documentation overlay.',
  'card-11': 'Help text for the card component, entry number 11, shown in the documentation overlay.',
  'card-12': 'Help text for the card component, entry number 12, shown in the documentation overlay.',
  'card-13': 'Help text for the card component, entry number 13, shown in the documentation overlay.',
  'card-14': 'Help text for the card component, entry number 14, shown in the documentation overlay.',
  'card-15': 'Help text for the card component, entry number 15, shown in the documentation overlay.',
  'card-16': 'Help text for the card component, entry number 16, shown in the documentation overlay.',
  'card-17': 'Help text for the card component, entry number 17, shown in the documentation overlay.',
  'card-18': 'Help text for the card component, entry number 18, shown in the documentation overlay.',
  'card-19': 'Help text for the card component, entry number 19, shown in the documentation overlay.',
  'card-20': 'Help text for the card component, entry number 20, shown in the documentation overlay.',
  'card-21': 'Help text for the card component, entry number 21, shown in the documentation overlay.',
  'card-22': 'Help text for the card component, entry number 22, shown in the documentation overlay.',
  'card-23': 'Help text for the card component, entry number 23, shown in the documentation overlay.',
  'card-24': 'Help text for the card component, entry number 24, shown in the documentation overlay.',
  'card-25': 'Help text for the card component, entry number 25, shown in the documentation overlay.',
};

export function renderCard(label: string): string {
  return `<div class="card">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('card', renderCard);

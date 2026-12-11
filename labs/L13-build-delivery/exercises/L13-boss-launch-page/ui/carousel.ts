import { registry } from './registry.ts';

const help: Record<string, string> = {
  'carousel-0': 'Help text for the carousel component, entry number 0, shown in the documentation overlay.',
  'carousel-1': 'Help text for the carousel component, entry number 1, shown in the documentation overlay.',
  'carousel-2': 'Help text for the carousel component, entry number 2, shown in the documentation overlay.',
  'carousel-3': 'Help text for the carousel component, entry number 3, shown in the documentation overlay.',
  'carousel-4': 'Help text for the carousel component, entry number 4, shown in the documentation overlay.',
  'carousel-5': 'Help text for the carousel component, entry number 5, shown in the documentation overlay.',
  'carousel-6': 'Help text for the carousel component, entry number 6, shown in the documentation overlay.',
  'carousel-7': 'Help text for the carousel component, entry number 7, shown in the documentation overlay.',
  'carousel-8': 'Help text for the carousel component, entry number 8, shown in the documentation overlay.',
  'carousel-9': 'Help text for the carousel component, entry number 9, shown in the documentation overlay.',
  'carousel-10': 'Help text for the carousel component, entry number 10, shown in the documentation overlay.',
  'carousel-11': 'Help text for the carousel component, entry number 11, shown in the documentation overlay.',
  'carousel-12': 'Help text for the carousel component, entry number 12, shown in the documentation overlay.',
  'carousel-13': 'Help text for the carousel component, entry number 13, shown in the documentation overlay.',
  'carousel-14': 'Help text for the carousel component, entry number 14, shown in the documentation overlay.',
  'carousel-15': 'Help text for the carousel component, entry number 15, shown in the documentation overlay.',
  'carousel-16': 'Help text for the carousel component, entry number 16, shown in the documentation overlay.',
  'carousel-17': 'Help text for the carousel component, entry number 17, shown in the documentation overlay.',
  'carousel-18': 'Help text for the carousel component, entry number 18, shown in the documentation overlay.',
  'carousel-19': 'Help text for the carousel component, entry number 19, shown in the documentation overlay.',
  'carousel-20': 'Help text for the carousel component, entry number 20, shown in the documentation overlay.',
  'carousel-21': 'Help text for the carousel component, entry number 21, shown in the documentation overlay.',
  'carousel-22': 'Help text for the carousel component, entry number 22, shown in the documentation overlay.',
  'carousel-23': 'Help text for the carousel component, entry number 23, shown in the documentation overlay.',
  'carousel-24': 'Help text for the carousel component, entry number 24, shown in the documentation overlay.',
  'carousel-25': 'Help text for the carousel component, entry number 25, shown in the documentation overlay.',
};

export function renderCarousel(label: string): string {
  return `<div class="carousel">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('carousel', renderCarousel);

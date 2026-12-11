import { registry } from './registry.ts';

const help: Record<string, string> = {
  'spinner-0': 'Help text for the spinner widget, entry number 0, shown in the documentation overlay.',
  'spinner-1': 'Help text for the spinner widget, entry number 1, shown in the documentation overlay.',
  'spinner-2': 'Help text for the spinner widget, entry number 2, shown in the documentation overlay.',
  'spinner-3': 'Help text for the spinner widget, entry number 3, shown in the documentation overlay.',
  'spinner-4': 'Help text for the spinner widget, entry number 4, shown in the documentation overlay.',
  'spinner-5': 'Help text for the spinner widget, entry number 5, shown in the documentation overlay.',
  'spinner-6': 'Help text for the spinner widget, entry number 6, shown in the documentation overlay.',
  'spinner-7': 'Help text for the spinner widget, entry number 7, shown in the documentation overlay.',
  'spinner-8': 'Help text for the spinner widget, entry number 8, shown in the documentation overlay.',
  'spinner-9': 'Help text for the spinner widget, entry number 9, shown in the documentation overlay.',
  'spinner-10': 'Help text for the spinner widget, entry number 10, shown in the documentation overlay.',
  'spinner-11': 'Help text for the spinner widget, entry number 11, shown in the documentation overlay.',
  'spinner-12': 'Help text for the spinner widget, entry number 12, shown in the documentation overlay.',
  'spinner-13': 'Help text for the spinner widget, entry number 13, shown in the documentation overlay.',
  'spinner-14': 'Help text for the spinner widget, entry number 14, shown in the documentation overlay.',
  'spinner-15': 'Help text for the spinner widget, entry number 15, shown in the documentation overlay.',
  'spinner-16': 'Help text for the spinner widget, entry number 16, shown in the documentation overlay.',
  'spinner-17': 'Help text for the spinner widget, entry number 17, shown in the documentation overlay.',
  'spinner-18': 'Help text for the spinner widget, entry number 18, shown in the documentation overlay.',
  'spinner-19': 'Help text for the spinner widget, entry number 19, shown in the documentation overlay.',
  'spinner-20': 'Help text for the spinner widget, entry number 20, shown in the documentation overlay.',
  'spinner-21': 'Help text for the spinner widget, entry number 21, shown in the documentation overlay.',
  'spinner-22': 'Help text for the spinner widget, entry number 22, shown in the documentation overlay.',
  'spinner-23': 'Help text for the spinner widget, entry number 23, shown in the documentation overlay.',
  'spinner-24': 'Help text for the spinner widget, entry number 24, shown in the documentation overlay.',
  'spinner-25': 'Help text for the spinner widget, entry number 25, shown in the documentation overlay.',
};

export function renderSpinner(label: string): string {
  return `<div class="spinner">${label} (${Object.keys(help).length} help topics)</div>`;
}

// Every widget announces itself to the registry when its file is loaded.
registry.set('spinner', renderSpinner);

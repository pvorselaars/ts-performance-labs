import { registry } from './registry.ts';

const help: Record<string, string> = {
  'dropdown-0': 'Help text for the dropdown component, entry number 0, shown in the documentation overlay.',
  'dropdown-1': 'Help text for the dropdown component, entry number 1, shown in the documentation overlay.',
  'dropdown-2': 'Help text for the dropdown component, entry number 2, shown in the documentation overlay.',
  'dropdown-3': 'Help text for the dropdown component, entry number 3, shown in the documentation overlay.',
  'dropdown-4': 'Help text for the dropdown component, entry number 4, shown in the documentation overlay.',
  'dropdown-5': 'Help text for the dropdown component, entry number 5, shown in the documentation overlay.',
  'dropdown-6': 'Help text for the dropdown component, entry number 6, shown in the documentation overlay.',
  'dropdown-7': 'Help text for the dropdown component, entry number 7, shown in the documentation overlay.',
  'dropdown-8': 'Help text for the dropdown component, entry number 8, shown in the documentation overlay.',
  'dropdown-9': 'Help text for the dropdown component, entry number 9, shown in the documentation overlay.',
  'dropdown-10': 'Help text for the dropdown component, entry number 10, shown in the documentation overlay.',
  'dropdown-11': 'Help text for the dropdown component, entry number 11, shown in the documentation overlay.',
  'dropdown-12': 'Help text for the dropdown component, entry number 12, shown in the documentation overlay.',
  'dropdown-13': 'Help text for the dropdown component, entry number 13, shown in the documentation overlay.',
  'dropdown-14': 'Help text for the dropdown component, entry number 14, shown in the documentation overlay.',
  'dropdown-15': 'Help text for the dropdown component, entry number 15, shown in the documentation overlay.',
  'dropdown-16': 'Help text for the dropdown component, entry number 16, shown in the documentation overlay.',
  'dropdown-17': 'Help text for the dropdown component, entry number 17, shown in the documentation overlay.',
  'dropdown-18': 'Help text for the dropdown component, entry number 18, shown in the documentation overlay.',
  'dropdown-19': 'Help text for the dropdown component, entry number 19, shown in the documentation overlay.',
  'dropdown-20': 'Help text for the dropdown component, entry number 20, shown in the documentation overlay.',
  'dropdown-21': 'Help text for the dropdown component, entry number 21, shown in the documentation overlay.',
  'dropdown-22': 'Help text for the dropdown component, entry number 22, shown in the documentation overlay.',
  'dropdown-23': 'Help text for the dropdown component, entry number 23, shown in the documentation overlay.',
  'dropdown-24': 'Help text for the dropdown component, entry number 24, shown in the documentation overlay.',
  'dropdown-25': 'Help text for the dropdown component, entry number 25, shown in the documentation overlay.',
};

export function renderDropdown(label: string): string {
  return `<div class="dropdown">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('dropdown', renderDropdown);

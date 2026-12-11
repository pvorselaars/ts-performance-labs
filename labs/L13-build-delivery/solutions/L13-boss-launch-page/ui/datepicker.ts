import { registry } from './registry.ts';

const help: Record<string, string> = {
  'datepicker-0': 'Help text for the datepicker component, entry number 0, shown in the documentation overlay.',
  'datepicker-1': 'Help text for the datepicker component, entry number 1, shown in the documentation overlay.',
  'datepicker-2': 'Help text for the datepicker component, entry number 2, shown in the documentation overlay.',
  'datepicker-3': 'Help text for the datepicker component, entry number 3, shown in the documentation overlay.',
  'datepicker-4': 'Help text for the datepicker component, entry number 4, shown in the documentation overlay.',
  'datepicker-5': 'Help text for the datepicker component, entry number 5, shown in the documentation overlay.',
  'datepicker-6': 'Help text for the datepicker component, entry number 6, shown in the documentation overlay.',
  'datepicker-7': 'Help text for the datepicker component, entry number 7, shown in the documentation overlay.',
  'datepicker-8': 'Help text for the datepicker component, entry number 8, shown in the documentation overlay.',
  'datepicker-9': 'Help text for the datepicker component, entry number 9, shown in the documentation overlay.',
  'datepicker-10': 'Help text for the datepicker component, entry number 10, shown in the documentation overlay.',
  'datepicker-11': 'Help text for the datepicker component, entry number 11, shown in the documentation overlay.',
  'datepicker-12': 'Help text for the datepicker component, entry number 12, shown in the documentation overlay.',
  'datepicker-13': 'Help text for the datepicker component, entry number 13, shown in the documentation overlay.',
  'datepicker-14': 'Help text for the datepicker component, entry number 14, shown in the documentation overlay.',
  'datepicker-15': 'Help text for the datepicker component, entry number 15, shown in the documentation overlay.',
  'datepicker-16': 'Help text for the datepicker component, entry number 16, shown in the documentation overlay.',
  'datepicker-17': 'Help text for the datepicker component, entry number 17, shown in the documentation overlay.',
  'datepicker-18': 'Help text for the datepicker component, entry number 18, shown in the documentation overlay.',
  'datepicker-19': 'Help text for the datepicker component, entry number 19, shown in the documentation overlay.',
  'datepicker-20': 'Help text for the datepicker component, entry number 20, shown in the documentation overlay.',
  'datepicker-21': 'Help text for the datepicker component, entry number 21, shown in the documentation overlay.',
  'datepicker-22': 'Help text for the datepicker component, entry number 22, shown in the documentation overlay.',
  'datepicker-23': 'Help text for the datepicker component, entry number 23, shown in the documentation overlay.',
  'datepicker-24': 'Help text for the datepicker component, entry number 24, shown in the documentation overlay.',
  'datepicker-25': 'Help text for the datepicker component, entry number 25, shown in the documentation overlay.',
};

export function renderDatepicker(label: string): string {
  return `<div class="datepicker">${label} (${Object.keys(help).length} help topics)</div>`;
}

registry.set('datepicker', renderDatepicker);

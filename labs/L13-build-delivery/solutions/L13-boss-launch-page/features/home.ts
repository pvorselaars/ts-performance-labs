import { renderBadge } from '../ui/badge.ts';
import { renderButton } from '../ui/button.ts';
import { capitalize, trim } from 'lodash-es';

export function render(user: string): string {
  return [renderButton(`Hello, ${capitalize(trim(user))}`), renderBadge('new')].join('');
}

import { renderBadge, renderButton } from '../ui/index.ts';
import _ from 'lodash';

export function render(user: string): string {
  return [renderButton(`Hello, ${_.capitalize(_.trim(user))}`), renderBadge('new')].join('');
}

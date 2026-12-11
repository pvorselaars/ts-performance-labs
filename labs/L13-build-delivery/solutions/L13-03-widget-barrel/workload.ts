// The entry point of the app: a login page that uses two of the twenty widgets in the shared widget library.
import { renderBadge } from './widgets/badge.ts';
import { renderButton } from './widgets/button.ts';

export function run(): number {
  const html = [renderButton('Sign in'), renderBadge('beta'), renderButton('Forgot password?')].join('\n');
  let checksum = 0;
  for (let i = 0; i < html.length; i++) checksum = (checksum * 31 + html.charCodeAt(i)) % 1_000_000_007;
  return checksum;
}

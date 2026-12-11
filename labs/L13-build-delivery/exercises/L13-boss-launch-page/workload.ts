// The entry point of the launch page app: a small router with three pages. The build measures what has to be downloaded
// before the app can start, and the app must still render the same three pages.
import * as analytics from './features/analytics.ts';
import * as billing from './features/billing.ts';
import * as home from './features/home.ts';

type Page = { render(user: string): string };
const routes: Record<string, () => Page | Promise<Page>> = {
  '/': () => home,
  '/billing': () => billing,
  '/analytics': () => analytics,
};

export async function navigate(path: string, user: string): Promise<string> {
  const page = await routes[path]!();
  return page.render(user);
}

export async function run(): Promise<number> {
  let checksum = 0;
  for (const path of ['/', '/billing', '/analytics']) {
    const html = await navigate(path, '  ada ');
    for (let i = 0; i < html.length; i++) checksum = (checksum * 31 + html.charCodeAt(i)) % 1_000_000_007;
  }
  return checksum;
}

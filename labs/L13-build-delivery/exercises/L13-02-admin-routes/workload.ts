// The entry point of the app: a tiny router. The build measures what has to be downloaded before it can start.
import * as admin from './pages/admin.ts';
import * as home from './pages/home.ts';
import * as reports from './pages/reports.ts';
import * as settings from './pages/settings.ts';

type Page = { render(user: string): string };
const routes: Record<string, () => Page | Promise<Page>> = {
  '/': () => home,
  '/admin': () => admin,
  '/reports': () => reports,
  '/settings': () => settings,
};

export async function navigate(path: string, user: string): Promise<string> {
  const page = await routes[path]!();
  return page.render(user);
}

/** The user visits all four pages. */
export async function run(): Promise<number> {
  let checksum = 0;
  for (const path of ['/', '/admin', '/reports', '/settings']) {
    const html = await navigate(path, 'ada');
    for (let i = 0; i < html.length; i++) checksum = (checksum * 31 + html.charCodeAt(i)) % 1_000_000_007;
  }
  return checksum;
}

import { setTimeout as sleep } from 'node:timers/promises';

export interface User {
  id: number;
  name: string;
  teamId: number;
  widgetIds: number[];
}
export interface Widget {
  id: number;
  title: string;
  value: number;
}
export interface Dashboard {
  user: User;
  permissions: string[];
  unread: number;
  team: string;
  widgets: Widget[];
}

// ---- A stand-in network. Every request costs one round trip, and (like HTTP/1.1 in a browser) at most 6 can be in flight at once.
const RoundTripMs = 10;
const MaxConnections = 6;
let active = 0;
const waiting: Array<() => void> = [];

async function request<T>(produce: () => T): Promise<T> {
  if (active >= MaxConnections) await new Promise<void>((resolve) => waiting.push(resolve));
  active++;
  try {
    await sleep(RoundTripMs);
    return produce();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

// ---- The API. You may call any of these. Do not change them.
export const api = {
  getUser: (id: number) =>
    request<User>(() => ({
      id,
      name: `user-${id}`,
      teamId: id % 7,
      widgetIds: Array.from({ length: 12 }, (_, i) => id * 100 + i),
    })),
  getPermissions: (userId: number) => request(() => ['read', ...(userId % 2 === 0 ? ['write'] : [])]),
  getUnread: (userId: number) => request(() => (userId * 13) % 40),
  getTeam: (teamId: number) => request(() => `team-${teamId}`),
  getWidget: (id: number) => request<Widget>(() => ({ id, title: `w${id}`, value: (id * 7919) % 1_000 })),
  /** One request for many widgets. */
  getWidgets: (ids: number[]) =>
    request<Widget[]>(() => ids.map((id) => ({ id, title: `w${id}`, value: (id * 7919) % 1_000 }))),
};

// Only the user lookup is needed before the rest can start; everything after it is independent, so it goes out together.
export async function loadDashboard(userId: number): Promise<Dashboard> {
  const user = await api.getUser(userId);
  const [permissions, unread, team, widgets] = await Promise.all([
    api.getPermissions(user.id),
    api.getUnread(user.id),
    api.getTeam(user.teamId),
    api.getWidgets(user.widgetIds),
  ]);
  return { user, permissions, unread, team, widgets };
}

export async function workload(): Promise<number> {
  let checksum = 0;
  for (const userId of [3, 8, 21, 34]) {
    const d = await loadDashboard(userId);
    const sum = d.widgets.reduce((s, w) => s + w.value, 0);
    checksum =
      (checksum * 31 + sum + d.unread + d.permissions.length + d.team.length + d.widgets.length) % 1_000_000_007;
  }
  return checksum;
}

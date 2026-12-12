import { setTimeout as sleep } from 'node:timers/promises';
import { createRng } from '../../../../src/harness-node/lab.ts';

export interface User {
  id: number;
  name: string;
  email: string;
}
export interface Pref {
  userId: number;
  digest: boolean;
  locale: string;
}
export interface Block {
  id: number;
  text: string;
  style: { bold: boolean; color: string; size: number };
}
export interface Message {
  to: string;
  subject: string;
  blocks: Block[];
}

// ---- Preference service (a stand-in; not yours to change). About 4 ms per call; it turns callers away once 10 are in flight.
const LatencyMs = 4;
const MaxInFlight = 10;
let inFlight = 0;
export async function fetchPref(userId: number): Promise<Pref> {
  if (inFlight >= MaxInFlight) throw new Error(`503 overloaded (${inFlight} in flight)`);
  inFlight++;
  try {
    await sleep(LatencyMs);
    return { userId, digest: userId % 3 === 0, locale: ['en', 'nl', 'de'][userId % 3] };
  } finally {
    inFlight--;
  }
}

// ---- The mail template: a long document that every message starts from.
function createTemplate(): Message {
  const next = createRng(7);
  const blocks: Block[] = [];
  for (let i = 0; i < 400; i++) {
    blocks.push({
      id: i,
      text: `Paragraph ${i}: ` + 'lorem ipsum dolor sit amet '.repeat(10 + next(10)),
      style: { bold: next(2) === 0, color: `#${next(0xffffff).toString(16)}`, size: 10 + next(6) },
    });
  }
  return { to: '', subject: 'Your weekly summary', blocks };
}
const TEMPLATE = createTemplate();

export async function loadPrefs(users: User[]): Promise<Pref[]> {
  const prefs: Pref[] = [];
  for (const u of users) prefs.push(await fetchPref(u.id));
  return prefs;
}

export function buildMessage(user: User, pref: Pref): Message {
  const m: Message = JSON.parse(JSON.stringify(TEMPLATE));
  m.to = user.email;
  m.blocks[0].text = `Hi ${user.name}, here is your summary (${pref.locale})`;
  if (pref.digest) m.blocks.length = 40;
  return m;
}

// A fingerprint of what will be sent, used to detect duplicates downstream.
export function fingerprint(m: Message): number {
  let h = 0x811c9dc5;
  for (const b of m.blocks) {
    for (let i = 0; i < b.text.length; i++) h = Math.imul(h ^ b.text.charCodeAt(i), 0x01000193);
    h = Math.imul(h ^ b.style.size, 0x01000193);
  }
  for (let i = 0; i < m.to.length; i++) h = Math.imul(h ^ m.to.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

export async function workload(): Promise<number> {
  const users: User[] = Array.from({ length: 120 }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.test`,
  }));
  const prefs = await loadPrefs(users);
  const messages = users.map((u, i) => buildMessage(u, prefs[i]));
  let checksum = 0;
  for (const m of messages) checksum = (checksum * 31 + fingerprint(m)) % 1_000_000_007;
  return checksum;
}

import { setTimeout as sleep } from 'node:timers/promises';

export interface Avatar {
  userId: number;
  bytes: number;
}

// A stand-in for the avatar service: every call takes about 5 ms, and it turns away callers once 8 requests are already in flight.
const LatencyMs = 5;
const MaxInFlight = 8;
let inFlight = 0;

export async function fetchAvatar(userId: number): Promise<Avatar> {
  if (inFlight >= MaxInFlight) throw new Error(`503 overloaded (${inFlight} requests in flight)`);
  inFlight++;
  try {
    await sleep(LatencyMs);
    return { userId, bytes: (userId * 7919) % 5_000 };
  } finally {
    inFlight--;
  }
}

// Looks up the avatar for every user, in the same order as the input, with at most 8 lookups in flight at once.
export async function loadAvatars(userIds: number[]): Promise<Avatar[]> {
  const avatars: Avatar[] = new Array(userIds.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < userIds.length) {
      const i = next++;
      avatars[i] = await fetchAvatar(userIds[i]);
    }
  }
  await Promise.all(Array.from({ length: MaxInFlight }, worker));
  return avatars;
}

export async function workload(): Promise<number> {
  const userIds = Array.from({ length: 120 }, (_, i) => i * 3 + 1);
  const avatars = await loadAvatars(userIds);
  let checksum = 0;
  for (const a of avatars) checksum = (checksum * 31 + a.bytes + a.userId) % 1_000_000_007;
  return checksum * 1_000_003 + avatars.length;
}

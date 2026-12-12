import { createRng } from '../../../../src/harness-node/lab.ts';

export interface Account {
  id: number;
  password: string;
  notes: string;
  score: number;
  age: number;
  plan: number;
  password2?: string;
}
export type PublicAccount = Omit<Account, 'password' | 'notes'>;

// Builds the public view directly. Nothing is deleted, so the objects keep their fast layout.
export function toPublic(account: Account): PublicAccount {
  return { id: account.id, score: account.score, age: account.age, plan: account.plan };
}

function createAccounts(count: number): Account[] {
  const next = createRng(42);
  const accounts: Account[] = [];
  for (let i = 0; i < count; i++)
    accounts.push({
      id: i,
      password: `pw${next(1_000_000)}`,
      notes: 'n',
      score: next(100),
      age: next(80),
      plan: next(3),
    });
  return accounts;
}

// The public accounts are then scanned many times by the ranking code.
export function workload(): number {
  const accounts = createAccounts(200_000).map(toPublic);
  let total = 0;
  for (let pass = 0; pass < 20; pass++) {
    for (const a of accounts) total += a.score * 3 + a.age + a.plan;
  }
  return total;
}

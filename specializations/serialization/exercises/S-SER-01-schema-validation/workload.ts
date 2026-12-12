import { createRng, hash32 } from '../../../../src/harness-node/lab.ts';

// ---- A small schema library (the team's own, like zod or io-ts in miniature).
type Rule =
  | { type: 'int'; min: number; max: number }
  | { type: 'string'; pattern: string }
  | { type: 'array'; of: Rule; maxLength: number };
type Schema = Record<string, Rule>;
type Check = (value: unknown) => string | null;

let compilations = 0;
let throws = 0;

/** Turns a rule into a checking function: patterns are compiled to regular expressions, nested rules to nested checks. */
function compile(rule: Rule): Check {
  compilations++;
  if (rule.type === 'int')
    return (v) => (Number.isInteger(v) && (v as number) >= rule.min && (v as number) <= rule.max ? null : 'int');
  if (rule.type === 'string') {
    const re = new RegExp(rule.pattern);
    return (v) => (typeof v === 'string' && re.test(v) ? null : 'string');
  }
  const item = compile(rule.of);
  return (v) => (Array.isArray(v) && v.length <= rule.maxLength && v.every((x) => item(x) === null) ? null : 'array');
}

const OrderSchema: Schema = {
  id: { type: 'int', min: 1, max: 1_000_000 },
  email: { type: 'string', pattern: '^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$' },
  quantity: { type: 'int', min: 1, max: 99 },
  tags: { type: 'array', of: { type: 'string', pattern: '^[a-z]{2,12}$' }, maxLength: 4 },
};

class ValidationError extends Error {
  readonly field: string;
  constructor(field: string) {
    super(`invalid ${field}`);
    this.field = field;
  }
}

/** Throws on the first bad field. */
function validate(schema: Schema, record: Record<string, unknown>): void {
  for (const [field, rule] of Object.entries(schema)) {
    const check = compile(rule);
    if (check(record[field]) !== null) throw new ValidationError(field);
  }
}

// ---- The incoming batch: 20,000 JSON lines, one in five with a bad field.
const BATCH = (() => {
  const next = createRng(42);
  return Array.from({ length: 20_000 }, (_, i) => {
    const bad = next(5) === 0 ? ['id', 'email', 'quantity', 'tags'][next(4)] : undefined;
    return JSON.stringify({
      id: bad === 'id' ? -1 : i + 1,
      email: bad === 'email' ? 'nobody' : `user${next(1_000)}@example.org`,
      quantity: bad === 'quantity' ? 500 : 1 + next(99),
      tags: bad === 'tags' ? ['ok', 'NOT OK'] : ['new', 'priority'].slice(0, next(3)),
    });
  });
})();

export function workload(): number {
  compilations = 0;
  throws = 0;
  const rejected: Record<string, number> = {};
  let accepted = 0;
  for (const line of BATCH) {
    const record = JSON.parse(line) as Record<string, unknown>;
    try {
      validate(OrderSchema, record);
      accepted++;
    } catch (e) {
      throws++;
      const f = (e as ValidationError).field;
      rejected[f] = (rejected[f] ?? 0) + 1;
    }
  }
  return hash32(`${accepted}|${Object.entries(rejected).sort().join(',')}`) >>> 0;
}

/** Exact counters for `maxMetrics`. */
export function counts(): Record<string, number> {
  return { compilations, throws };
}

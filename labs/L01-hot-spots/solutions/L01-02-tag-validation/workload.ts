import { createRng } from '../../../../src/harness-node/lab.ts';

// A tag is lowercase letters and digits in groups, groups separated by single hyphens (a trailing hyphen is tolerated).
const TAG = /^[a-z0-9]+(?:-[a-z0-9]+)*-?$/;

export function isValidTag(tag: string): boolean {
  return TAG.test(tag);
}

function createTags(count: number): string[] {
  const next = createRng(42);
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const word = (len: number) => {
    let w = '';
    for (let i = 0; i < len; i++) w += alphabet[next(alphabet.length)];
    return w;
  };
  const tags: string[] = [];
  for (let i = 0; i < count; i++) {
    if (i % 150 === 149)
      tags.push(word(23) + '!'); // pasted from somewhere else, with a stray character
    else if (next(3) === 0) tags.push(`${word(next(6) + 2)}-${word(next(6) + 2)}`);
    else tags.push(word(next(12) + 4));
  }
  return tags;
}

export function workload(): number {
  const tags = createTags(3_000);
  let valid = 0;
  let checksum = 0;
  for (let i = 0; i < tags.length; i++) {
    if (isValidTag(tags[i])) {
      valid++;
      checksum = (checksum * 31 + i) % 1_000_000_007;
    }
  }
  return checksum * 1_000_003 + valid;
}

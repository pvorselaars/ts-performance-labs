# L13-01: Order report - Solution

## What the measurements show
Built with `esbuild` 0.28.2 (minified, one chunk), lodash 4.17.21 / lodash-es 4.17.21:

| Version | `initialKB` | Gzipped |
|---|---|---|
| Exercise (`import _ from 'lodash'`) | 72.6 | 26.5 |
| Solution (named imports from `lodash-es`) | 20.1 | 7.8 |

`--analyze` on the exercise shows two entries: `lodash` at about 71 KB and the app's own file at about 0.5 KB.

## Root cause
`lodash` is distributed as CommonJS: one big module that assigns every function to one object. A bundler cannot tell which of those functions `_.groupBy(...)` will touch, so it keeps all of them. The default import `import _ from 'lodash'` therefore ships the whole library, for eight calls.

## The fix
Import the functions by name from `lodash-es`, the same library published as ES modules, which a bundler can tree-shake: `import { groupBy, mapValues, ... } from 'lodash-es'`. Only the code those functions reach is kept (20 KB, because they share internal helpers).

## Other ways, which I did not all build into the exercise
- Per-method CommonJS imports (`lodash/groupBy`): a quick measurement on a two-function program gave 26 KB against 20 KB for `lodash-es` named imports and 74 KB for the default import.
- Writing the eight calls with plain JavaScript (`Map`, `reduce`, `sort`): smaller than any of these, at the cost of more code of your own to maintain.

## Take-aways
1. **How a package is published decides what a bundler can remove.** CommonJS is all-or-nothing; ES modules can be taken apart.
2. **Read the bundle before changing imports.** `--analyze` names the culprit in one line.
3. **The checksum keeps the app honest**: the same report comes out.

## Go further
- What happens to the size if you import `{ chunk }` from `lodash-es` as well? Which helpers are shared?
- Compare gzipped and raw sizes of the three versions. Which of the two matters for parse time, and which for the download?
- What would a size budget in CI have looked like for this app, and who would have been warned, and when?

## Further reading
- [[64]](../../../../docs/READING-LIST.md#ref64): the esbuild bundle analyzer.
- [[65]](../../../../docs/READING-LIST.md#ref65): tree shaking.

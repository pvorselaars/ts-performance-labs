# L13 Boss: Launch page - Solution

## What the measurements show
Built with `esbuild` 0.28.2 (minified). The middle rows are the exercise with only one fix applied, in a copy:

| Version | `initialKB` | Gzipped |
|---|---|---|
| Exercise | 123.7 | 36.4 |
| Lazy `billing` and `analytics` pages only | 105.9 | 29.4 |
| `lodash-es` named imports only | 54.8 | 11.5 |
| Direct UI imports (no barrel) only | 101.1 | 34.3 |
| All three (the solution) | 26.7 | 8.9 |

I did not measure the pairs, so I can't say which two are enough; the budget (40 KB) was set between the best single fix and the solution.

## Root causes
1. **Whole library.** Two pages use `import _ from 'lodash'`, the CommonJS build, which a bundler cannot take apart (see L13-01).
2. **Barrel with side effects.** The pages import from `ui/index.ts`; every UI component registers itself when its file loads, so all twelve components ship (see L13-03).
3. **Pages loaded up front.** Billing and analytics are static imports, so they and everything they import are in the first download (see L13-02).

## The fixes
Named imports from `lodash-es`; direct imports of the UI files each page uses; `import()` for the two minority pages.

## Take-aways
1. **A bundle problem rarely has one cause.** After each fix, run `--analyze` again: the list reorders.
2. **Single fixes look disappointing** (the lazy pages saved 18 KB of 124), but they compound with each other.
3. **Watch the raw size**, not only the gzipped size.

## Go further
- Why is the solution's initial download still 26.7 KB when the home page only needs two small components and two lodash functions? Use `--analyze` to find out.
- Which of the three changes would you enforce automatically in CI, and how?

## Further reading
[[64]](../../../../docs/READING-LIST.md#ref64), [[65]](../../../../docs/READING-LIST.md#ref65), [[66]](../../../../docs/READING-LIST.md#ref66), [[67]](../../../../docs/READING-LIST.md#ref67), [[68]](../../../../docs/READING-LIST.md#ref68).

# L13-03: Widget barrel - Solution

## What the measurements show
Built with `esbuild` 0.28.2 (minified, one chunk):

| Version | `initialKB` | Gzipped |
|---|---|---|
| Exercise (import from the barrel) | 53.4 | 4.3 |
| Solution (import the two widget files directly) | 5.4 | 0.7 |

The gzipped numbers are small because the widgets' text is repetitive and compresses very well, which is exactly why a gzipped-only dashboard missed this. Parse and execution cost follow the *raw* size.

## Root cause
Each widget file calls `registry.set(...)` at its top level, "announcing" itself when its file is loaded. That is a **side effect**, so a bundler must keep the file even if nothing imports anything from it. `index.ts` does `export * from` for all twenty, so importing two names from the barrel loads all twenty files, and all twenty registrations run.

## The fix
The login page imports `renderButton` and `renderBadge` from their own files, not from the barrel. Only those two files (and the registry they share) reach the bundle.

## Other fixes I measured
Both with the barrel kept, on a copy of the exercise:
| Change | `initialKB` |
|---|---|
| `"sideEffects": false` in the nearest `package.json` | 5.4 |
| Remove the `registry.set(...)` line from every widget | 5.3 |

Both work, with a catch for the first: `sideEffects: false` tells the bundler no file has side effects, which makes the registration silently disappear for widgets that *are* imported but only used through the registry. That is a promise about the library, not a switch to try.

## Take-aways
1. **A barrel file is a convenient import and an expensive one**, unless every module behind it is free of side effects.
2. **Top-level side effects pin code into the bundle.** Registration is better done explicitly, by the app, at a place you can see.
3. **Check raw size, not only gzipped.** Compression hides repetition; the parser does not get that discount.

## Go further
- Which of the three fixes would you choose for a library used by many teams, and why?
- What would break if some code looked up widgets through the registry, in the fixed versions?
- How does `import()` of a single widget change the picture?

## Further reading
- [[65]](../../../../docs/READING-LIST.md#ref65): tree shaking and side effects in esbuild.
- [[67]](../../../../docs/READING-LIST.md#ref67): the `sideEffects` field.

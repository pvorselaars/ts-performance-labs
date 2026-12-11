# L13-02: Admin routes - Solution

## What the measurements show
Built with `esbuild` 0.28.2 with code splitting (minified):

| Version | `initialKB` | All chunks | Files |
|---|---|---|---|
| Exercise | 93.5 | 93.5 | 1 |
| Solution | 1.2 | 93.3 | 4 |

The total barely changes: the code is the same, only *when* it is downloaded moves.

## Root cause
All four pages are imported statically at the top of the router, so everything they import (the full `lodash` for admin, parts of `lodash-es` for reports) is in the one file the browser needs before it can show the home page.

## The fix
The routes for admin and reports load their page with `import('./pages/...')`. The bundler puts each in its own chunk, and the router's existing `await` waits for the download the first time someone goes there. Home and settings stay in the entry chunk because they are small and almost everyone needs them.

## Each page alone
| Lazy pages | `initialKB` |
|---|---|
| none (the exercise) | 93.5 |
| admin only | 21.4 |
| reports only | 73.1 |
| both (the solution) | 1.2 |

Moving the bigger page does most of the work, but it takes both to meet the budget.

## Trade-off to think about
A lazy page costs the first visitor a network round trip when they navigate. Preloading the chunk when the browser is idle, or when the user hovers the link, hides that.

## Take-aways
1. **Initial download = everything reachable by a static import from the entry.**
2. **A dynamic `import()` is a chunk boundary.** Use it where "some users, some of the time" is true.
3. **The total size does not change.** Lazy loading is about when and for whom, not about how much code you have.

## Go further
- Angular's router does this with `loadComponent`/`loadChildren`; see the reading list. What would the routes above look like?
- Which pages would you preload, and when?
- What is the cost of making *too many* things lazy?

## Further reading
- [[66]](../../../../docs/READING-LIST.md#ref66): code splitting in esbuild.
- [[68]](../../../../docs/READING-LIST.md#ref68): payloads and code splitting.
- [[69]](../../../../docs/READING-LIST.md#ref69): Angular route loading strategies.

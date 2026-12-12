# labs-angular

Workspace for the Angular levels (9 to 14). It has its own `package.json` and `node_modules`, so the Node-only labs in the repository root stay free of Angular, RxJS and a bundler.

```
cd labs-angular
npm ci
```

## What is installed
Angular 22.3.3 (`core`, `common`, `compiler`, `forms`, `platform-browser`, `platform-server`), `zone.js`, `rxjs` 7.8.2, and dev tools `esbuild`, `typescript` 5.9, `@types/node`, and `lighthouse` with `chrome-launcher` (only the Lighthouse specialization uses those two). Versions are pinned exactly.

## How exercises will run (verified by a smoke test)
Components are written in TypeScript with decorators, bundled with `esbuild` (`experimentalDecorators: true`, `useDefineForClassFields: false`, `@angular/compiler` imported so JIT works), and rendered in Node through `renderApplication` and `provideServerRendering()`, which supplies a DOM. No browser is needed for counters such as template function calls per change-detection tick.

Things the smoke test showed:
- `provideZoneChangeDetection()` needs `import 'zone.js'` first, or bootstrapping fails with NG0908.
- A zoneless app needs a DOM at bootstrap; use `renderApplication` (a bare `createApplication` fails).
- Call `ApplicationRef.tick()` **inside** the bootstrap callback: after `renderApplication` returns, the app is destroyed.
- In development mode a binding was evaluated twice per tick (1,000 calls for 500 rows): Angular also runs its check-no-changes pass. The harness builds with `ngDevMode` off, which counts each binding once (L09-01 measured 1,200 calls for 400 rows x 3 bindings on one pass).

## What is wired in
- `labs-angular/src/boot.ts`: `withApp(Root, selector, fn)` boots a component and gives `fn` the `ApplicationRef` and the DOM `document`.
- `labs-angular/src/angular-lab.ts`: `runAngularFromDir`, the Angular version of `runFromDir`. It bundles `workload.ts` with `esbuild` (into `.lab/angular/`, git-ignored) with `ngDevMode` off, then runs the normal harness, including exact counters (named in `maxMetrics`).
- `labs-angular/src/browser-lab.ts`: `runBrowserFromDir`, for layout exercises. It bundles a plain-DOM `workload.ts` for the browser and runs it in headless Chrome; the only measurements are `time` (plain ms in the page) and counters. Needs Chrome or Chromium.
- `labs-angular/src/build-lab.ts`: `runBuildFromDir`, for Level 13. It bundles the exercise like a production build and budgets the output size (`initialKB`; `--analyze` lists what is in it).
- `labs-angular/src/lighthouse-lab.ts`: `runLighthouseFromDir`, for the Lighthouse specialization. It serves the exercise's `site/` folder, audits it with Lighthouse in headless Chrome and budgets values from the audits, not the score.
- `npm run typecheck` and `npm run gate` type-check `labs-angular/tsconfig.json` too (skipped with a note if this workspace is not installed). The root `tsconfig` files exclude `labs/L09-*` to `labs/L14-*`, `specializations/angular-*` and `specializations/lighthouse`.

## What this setup cannot show
- **Angular 22 makes `OnPush` the default**: a plain `@Component` is not re-checked on every tick. Exercises that need the older behaviour say `ChangeDetectionStrategy.Eager`.
- **Signal inputs (`input()`) do not work in this bundle**, because Angular's JIT compiler needs a build-time transform that `esbuild` does not apply (the first version of L09-02 failed with NG0950). Use `@Input()`.
- Import `./boot.ts` **before** `@angular/common` or `@angular/forms`: they need the JIT compiler to be loaded already (symptom: "JIT compiler unavailable").
- Builds are **JIT**, not AOT: template and component behaviour match, but not the compiled output or bundle size (that is for the build exercises of Level 13).
- Counts and times here come from server-side rendering under Node: there is no browser, no layout and no paint. The layout exercises run in headless Chrome instead (`browser-lab.ts` above).
- CPU profiles of these workloads point into the bundle, not into your `.ts` lines. I have not checked how readable they are, so the exercises are built around counters.

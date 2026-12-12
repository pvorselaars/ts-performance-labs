// Entry point for the Lighthouse track: serve the exercise's `site/` folder from a local server, audit it with Lighthouse in
// headless Chrome, and compare numbers read out of the audit against the budgets in spec.ts.
//
//   npm run lab -- run S-LH-01            audit the page, PASS/FAIL like any other exercise
//   npm run lab -- run S-LH-01 --page     also keep the server up so you can open the page in Chrome and run Lighthouse yourself
//
// What is measured: Lighthouse's performance *score* moves from run to run, so it is never a budget. The budgets are values the
// audits report that don't depend on timing: how many bytes the page downloads, how many requests block rendering, how many bytes
// of JavaScript are downloaded but never run, and the layout shift. Throttling is switched off ("provided"), the window is a
// fixed 1280x800, and every request is served by this process, so the same page gives the same numbers.
//
// Besides the files in site/, the server makes two kinds of assets on demand so no binaries live in the repository:
//   /gen/img/<name>-<W>x<H>.png   a valid PNG of that size made of noise (so it does not compress); bigger sizes cost more bytes.
//                                 Served after a fixed 150 ms delay, as a real image over a real network would be.
//   /gen/lib/<name>-<KB>.js       a JavaScript library of about that many KB: it defines window.<name> with a few functions
//                                 and a lot of code the page never calls.
import { execFile } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, normalize, sep } from 'node:path';
import { deflateSync } from 'node:zlib';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { hash32, type LabSpec } from '../../src/harness-node/lab.ts';

const IMAGE_DELAY_MS = 150;
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain' };

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(b: Buffer): number { let c = ~0; for (const v of b) c = crcTable[(c ^ v) & 255]! ^ (c >>> 8); return ~c >>> 0; }
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
/** A valid RGB PNG of noise: the noise is seeded by the name, so the same URL always returns the same bytes. */
export function noisePng(w: number, h: number, seed: number): Buffer {
  const row = w * 3 + 1, raw = Buffer.alloc(row * h);
  let x = seed >>> 0 || 1;
  for (let i = 0; i < raw.length; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; raw[i] = i % row === 0 ? 0 : x >>> 24; }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 1 })), chunk('IEND', Buffer.alloc(0))]);
}
/** A library of about `kb` KB with 3 small functions the page can call (a, b, c) and many it never does. */
export function filler(name: string, kb: number): string {
  let s = `window.${name}={a:function(x){return x+1},b:function(x){return x*2},c:function(x){return String(x)}};\n`;
  for (let i = 0; s.length < kb * 1000; i++) s += `window.${name}.f${i}=function(v){var t=0;for(var i=0;i<v;i++){t+=i*${i}%7}return t+${i}};\n`;
  return s;
}

function serve(siteDir: string): Promise<{ server: Server; origin: string }> {
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0]!);
    const send = (type: string, body: Buffer | string, delay = 0) => setTimeout(() => { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); }, delay);
    let m = /^\/gen\/img\/([\w-]+?)-(\d+)x(\d+)\.png$/.exec(path);
    if (m) return send('image/png', noisePng(Number(m[2]), Number(m[3]), hash32(m[1]!)), IMAGE_DELAY_MS);
    m = /^\/gen\/lib\/(\w+)-(\d+)\.js$/.exec(path);
    if (m) return send('text/javascript', filler(m[1]!, Number(m[2])));
    if (path === '/favicon.ico') { res.writeHead(204); return void res.end(); }
    const file = normalize(join(siteDir, path === '/' ? 'index.html' : path));
    if (!file.startsWith(siteDir + sep) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); return void res.end('not found'); }
    send(TYPES[extname(file)] ?? 'application/octet-stream', readFileSync(file));
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => ok({ server, origin: `http://127.0.0.1:${(server.address() as { port: number }).port}` })));
}

export interface Measured { kilobytes: number; requests: number; renderBlocking: number; unusedJsKB: number; layoutShift: number; checksum: number }

type Audit = { numericValue?: number; details?: { items?: Array<Record<string, unknown>> } };

async function audit(origin: string, port: number): Promise<Omit<Measured, 'checksum'>> {
  const result = await lighthouse(origin + '/', { port, output: 'json', logLevel: 'error' }, {
    extends: 'lighthouse:default',
    settings: { onlyCategories: ['performance'], throttlingMethod: 'provided', formFactor: 'desktop', screenEmulation: { mobile: false, width: 1280, height: 800, deviceScaleFactor: 1, disabled: false }, disableStorageReset: false, pauseAfterFcpMs: 250, pauseAfterLoadMs: 250, networkQuietThresholdMs: 250, cpuQuietThresholdMs: 250 },
  });
  const a = result!.lhr.audits as Record<string, Audit>;
  const items = (id: string) => a[id]?.details?.items ?? [];
  const reqs = items('network-requests').filter(r => String(r.url).startsWith(origin));
  const sum = (rows: Array<Record<string, unknown>>, key: string) => rows.reduce((n, r) => n + (Number(r[key]) || 0), 0);
  const blocking = items('render-blocking-insight').length || items('render-blocking-resources').length;
  return {
    kilobytes: sum(reqs, 'transferSize') / 1000,
    requests: reqs.length,
    renderBlocking: blocking,
    unusedJsKB: (items('unused-javascript').length ? sum(items('unused-javascript'), 'wastedBytes') : sum(items('legacy-javascript-insight'), 'wastedBytes')) / 1000,
    layoutShift: a['cumulative-layout-shift']?.numericValue ?? 0,
  };
}

/** What a visitor reads: the DOM after the scripts ran, without tags, scripts and styles, whitespace collapsed. */
async function visibleText(chrome: string, url: string): Promise<string> {
  const profile = mkdtempSync(join(tmpdir(), 'perflab-lh-text-'));
  // Asynchronous on purpose: the site is served by this process, which a blocking call would freeze.
  const stdout = await new Promise<string>(ok => execFile(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', `--user-data-dir=${profile}`, '--virtual-time-budget=2000', '--dump-dom', url], { encoding: 'utf8', timeout: 60_000, maxBuffer: 16 * 1024 * 1024 }, (_e, out) => ok(out ?? '')));
  rmSync(profile, { recursive: true, force: true });
  const body = /<body[\s\S]*<\/body>/i.exec(stdout)?.[0] ?? '';
  return body.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function runLighthouseFromDir(dir: string, args: string[]): Promise<number> {
  const isSolution = dir.split(sep).includes('solutions');
  const specDir = isSolution ? join(dir, '..', '..', 'exercises', basename(dir)) : dir;
  const { spec } = await import(new URL(`file://${join(specDir, 'spec.ts')}`).href) as { spec: LabSpec };
  console.log(`== ${spec.name} ==`);
  const siteDir = join(dir, 'site');
  if (!existsSync(join(siteDir, 'index.html'))) { console.log(`!! ${siteDir}/index.html not found.`); return 2; }

  const { server, origin } = await serve(siteDir);
  let chrome: Awaited<ReturnType<typeof launch>> | undefined;
  try {
    chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
    const bin = chrome.process.spawnfile;
    const text = await visibleText(bin, origin + '/');
    const checksum = hash32(text) >>> 0;
    if (checksum !== spec.expectedChecksum) { console.log(`WRONG RESULT: checksum ${checksum}, expected ${spec.expectedChecksum}. The page has to say the same thing; a 'fast' page that lost its content doesn't count.`); return 2; }
    // Counts are exact, so one audit does; the layout shift can wobble, so budgets that include it are checked on the worst of 3.
    const runs: Array<Omit<Measured, 'checksum'>> = [];
    for (let i = 0; i < (spec.measuredRuns ?? ('layoutShift' in (spec.maxMetrics ?? {}) ? 3 : 1)); i++) runs.push(await audit(origin, chrome.port));
    const value: Record<string, number> = {};
    for (const k of Object.keys(runs[0]!) as Array<keyof typeof runs[0]>) value[k] = Math.max(...runs.map(r => r[k]));
    console.log(`Lighthouse ${(await import('lighthouse/package.json', { with: { type: 'json' } })).default.version} on ${origin}, ${runs.length} audits, throttling off, 1280x800.`);
    console.log(`The performance score is not a budget: it varies from run to run. These are the numbers behind it.\n`);
    console.log(`${'metric'.padEnd(16)} ${'value'.padStart(10)} ${'budget'.padStart(10)}  result`);
    let ok = true;
    for (const [name, budget] of Object.entries(spec.maxMetrics ?? {})) {
      const v = value[name];
      if (v === undefined) { console.log(`!! "${name}" is not something this runner measures (${Object.keys(value).join(', ')}).`); return 2; }
      const pass = v <= budget; ok &&= pass;
      const digits = name === 'layoutShift' ? 3 : name === 'kilobytes' || name === 'unusedJsKB' ? 1 : 0;
      console.log(`${name.padEnd(16)} ${v.toFixed(digits).padStart(10)} ${budget.toFixed(digits).padStart(10)}  ${pass ? 'PASS' : 'FAIL'}`);
    }
    if (args.includes('--all')) console.log('\nall values:', JSON.stringify(value));
    console.log(ok ? '\nRESULT: PASS' : '\nRESULT: over budget - open the page and read the report.');
    if (args.includes('--page')) {
      console.log(`\nServing ${origin}/ - open it in Chrome and run Lighthouse from DevTools. Ctrl+C to stop.`);
      await new Promise(() => {});
    }
    return ok ? 0 : 1;
  } finally {
    await chrome?.kill();
    server.close();
  }
}

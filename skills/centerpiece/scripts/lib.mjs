import { realpathSync } from 'node:fs';
import http from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Where a path really leads. Installers often link the skill into the folder of each agent, and Node reports the place behind the link. */
export const real = (p) => { const f = path.resolve(p), up = path.dirname(f); try { return realpathSync(f); } catch { return up === f ? f : path.join(real(up), path.basename(f)); } };
/** Is this the script that was started, and not one that another script imports? */
export const started = (url) => !!process.argv[1] && real(process.argv[1]) === real(fileURLToPath(url));
export const SCREENS = {
  wide: [1600, 900], phone: [390, 844], laptop: [1366, 680], 'phone-short': [375, 600], tablet: [820, 1180], 'tablet-wide': [1180, 820], ultrawide: [2100, 900],
};
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };

/** Serve the engine at /engine and the page at /page. Modules and fonts do not load from file://. With `alone`, only this folder exists, as on a real host. */
export async function serve(pageDir, { alone = false } = {}) {
  const mounts = { ...(!alone && { engine: path.join(ROOT, 'engine') }), page: path.resolve(pageDir) };
  const server = http.createServer(async (req, res) => {
    const [, mount, ...rest] = decodeURIComponent(new URL(req.url, 'http://x').pathname).split('/');
    const base = mounts[mount], file = base && path.join(base, rest.join('/') || 'index.html');
    if (!base || !file.startsWith(base + path.sep)) { res.writeHead(404).end(); return; }
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** Playwright's own Chromium, then an installed Chrome or Edge. CHROME_PATH goes before all of them. Null when there is none. */
export async function launch() {
  const { chromium } = await import('playwright').catch(() => ({})), args = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  if (chromium) for (const t of [process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }, {}, { channel: 'chrome' }, { channel: 'msedge' }, { channel: 'chromium' }].filter(Boolean)) try { return await chromium.launch({ args, ...t }); } catch { /* the next one */ }
  return null;
}
export const browser = async () => await launch() || die(`This skill is not set up yet, so nothing can be drawn. Run this and wait until it says "Ready". It works from any folder:\n  ${command('setup')}\nIf it is still downloading in another terminal, wait for that one. Do not build the page in another way meanwhile`);

export function options(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) o._.push(a); else { const [k, v] = a.slice(2).split('='); o[k] = v ?? (argv[i + 1] && !argv[i + 1].startsWith('--') && ['only', 'view', 'out', 'weight', 'axes', 'crop', 'name', 'scene', 'layout', 'light', 'from', 'font', 'body', 'headline', 'line', 'action', 'lang', 'because', 'shape', 'feel', 'take', 'colour', 'color', 'of', 'moment', 'text', 'add'].includes(k) ? argv[++i] : true); } }
  if (o.color && !o.colour) o.colour = o.color;
  return o;
}
/** A text file with plain line ends, whatever git or an editor on Windows made of them. */
export const text = async (f) => (await readFile(f, 'utf8')).replace(/\r\n/g, '\n');
export async function files(dir) { const out = []; for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) { const p = path.join(dir, e.name); if (e.isDirectory()) out.push(...await files(p)); else out.push(p); } return out; }
export const kb = async (f) => Math.round((await stat(f)).size / 1024);
/** A command that works wherever it is pasted: people and agents copy what a script prints. */
export const command = (name, ...args) => `node "${path.join(ROOT, 'scripts', `${name}.mjs`)}"${args.map((a) => ` ${/^[\w./:\\#-]+$/.test(a) ? a : `"${a}"`}`).join('')}`;
export const die = (m) => { console.error(m); process.exit(1); };

export async function open(b, url, [width, height], scale = 1) {
  const page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale }), errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('requestfailed', (r) => errors.push('failed: ' + r.url()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()}: ${new URL(r.url()).pathname}`));
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  // Pictures further down load late. Fetch them now, or a page is judged before it is there. A broken one still counts as broken.
  await page.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]); })));
  return { page, errors };
}

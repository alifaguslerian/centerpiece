// What belongs to a page, and whether its pictures still show the drawing. check.mjs, export.mjs and render.mjs ask this.
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const isFile = (f) => stat(f).then((s) => s.isFile(), () => false), isFolder = (f) => stat(f).then((s) => s.isDirectory(), () => false);
const urls = (css) => [...css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/g)].map((m) => m[1] ?? m[2] ?? m[3]);

/** Everything a piece of HTML points to. */
export function linksIn(html) {
  const bare = html.replace(/<!--[\s\S]*?-->/g, ''), styles = [...bare.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]), out = styles.flatMap(urls);
  for (const [tag] of bare.replace(/(<(style|script)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1').matchAll(/<[a-z](?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    for (const [, name, a, b, c] of tag.matchAll(/\s(href|src|srcset|poster|style)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      const value = (a ?? b ?? c).replace(/&amp;/g, '&').trim(), kind = name.toLowerCase();
      if (kind === 'style') out.push(...urls(value.replace(/&quot;/g, '"')));
      else if (kind === 'srcset') out.push(...value.split(/,\s+|,(?=[^,\s]+\s+[\d.]+[wx])/).map((s) => s.trim().split(/\s+/)[0]));
      else out.push(value);
    }
  }
  return [...new Set(out)];
}

const isEngine = (l) => /(^|\/)engine\/page\.css$/.test(l);

/**
 * Follow the links of a page, starting at index.html.
 * pages: Map of path to HTML. files: everything else that is used. missing and outside: links that lead nowhere, or out of the folder.
 */
export async function follow(dir) {
  const pages = new Map(), files = new Set(), missing = new Set(), outside = new Set(), todo = ['index.html'];
  while (todo.length) {
    const from = todo.pop(), text = await readFile(path.join(dir, from), 'utf8'), css = /\.css$/i.test(from); if (!css) pages.set(from, text);
    for (const raw of css ? urls(text) : linksIn(text)) {
      const link = raw.replace(/[?#].*$/, ''); if (!link || /^([a-z][a-z0-9+.-]*:|\/)/i.test(link) || isEngine(link)) continue;
      let name; try { name = decodeURIComponent(link); } catch { name = link; }
      let to = path.posix.normalize(path.posix.join(path.posix.dirname(from), name.replaceAll('\\', '/')));
      if (to === '..' || to.startsWith('../') || path.isAbsolute(to)) { outside.add(raw); continue; }
      if (await isFolder(path.join(dir, to))) to = path.posix.join(to, 'index.html');
      if (!await isFile(path.join(dir, to))) { missing.add(raw); continue; }
      if (pages.has(to) || files.has(to) || todo.includes(to)) continue;
      if (/\.html?$/i.test(to)) todo.push(to); else { files.add(to); if (/\.css$/i.test(to)) todo.push(to); }
    }
  }
  return { pages, files, missing: [...missing], outside: [...outside] };
}

export const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 16);

/** The drawing without its comments and spacing, so that a new remark does not make a picture old. */
export const drawing = async (dir) => hash((await readFile(path.join(dir, 'scene.js'), 'utf8')).replace(/\/\*(?!\s*glsl)[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/\s+/g, ''));

/** render.mjs writes down which drawing each picture shows. Pages from before 0.7.0 have no such list, and nothing is said about them. */
export async function pictures(dir) {
  const list = JSON.parse(await readFile(path.join(dir, 'drawn.json'), 'utf8').catch(() => '{}')), now = await drawing(dir).catch(() => null), names = [];
  for (const n of Object.keys(list)) if (await isFile(path.join(dir, 'art', `${n}.webp`))) names.push(n);
  return { list, now, old: now ? names.filter((n) => list[n].scene !== now) : [], drafts: names.filter((n) => list[n].draft) };
}

// ----------------------------------------------------------------------------------------------------------- letters and fonts
/** Letters and digits. Nobody minds an arrow from another font. */
export const lettersIn = (text) => [...new Set(text.match(/[\p{L}\p{N}]/gu) || [])];
const RANGES = new Map();
/** Does this unicode-range hold this sign? */
export function covers(range, sign) {
  if (!range) return false; if (!RANGES.has(range)) RANGES.set(range, range.split(',').map((r) => { const [a, b] = r.trim().replace(/^U\+/i, '').split('-'); return a.includes('?') ? [parseInt(a.replaceAll('?', '0'), 16), parseInt(a.replaceAll('?', 'F'), 16)] : [parseInt(a, 16), parseInt(b || a, 16)]; }));
  const n = sign.codePointAt(0); return RANGES.get(range).some(([a, b]) => n >= a && n <= b);
}

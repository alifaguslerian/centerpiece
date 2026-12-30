#!/usr/bin/env node
// Measure the object that is really in scene.js, and compose the page around its outline: how large, where, and where the words go.
//   node scripts/fit.mjs <page>                          after the outline is right, and again whenever it changes
//   node scripts/fit.mjs <page> --all                    try every layout with this object and these words, and list them. Changes nothing
//   node scripts/fit.mjs <page> --layout giant/left      use another layout
//   node scripts/fit.mjs <page> --take 2                 another arrangement of the same layout. The business name picks the first one
//   node scripts/fit.mjs <page> --headline "New words"   change the headline
// It rewrites the headline, the positions in index.html between the two "layout" comments, and `object: [x, y, r]` in scene.js. Nothing else.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LAYOUTS } from './choices.mjs';
import { compose, PAGE, variantsOf } from './compose.mjs';
import { browser, command, die, open, options, SCREENS, serve, text as plainText } from './lib.mjs';
import { between, DENSE_SOURCE, join, words } from './languages.mjs';
import { misread, signature, silhouette } from './silhouette.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), one = (n) => Math.round(n * 10) / 10, px = (n) => `calc(${one(n)}*var(--u))`;

/** Break a one-part headline at the space nearest the middle; in "letter", between two letters. */
/** Inside, the letter that the object replaces is written as _. */
const holed = (headline) => headline.replace(/\[.\]/u, '_'), plain = (headline) => headline.replace(/[[\]]/g, '');
export const letterOf = (headline) => headline.match(/\[(.)\]/u)?.[1];
export function halves(layout, headline, variant) {
  const parts = holed(headline).split('|').map((s) => s.trim()).filter(Boolean); if (parts.length > 1) return parts;
  if (layout === 'column') { const w = words(parts[0]); while (w.length > 4 || w.some((q, i) => i && w.length > 2 && q.length + w[i - 1].length < 6)) { let k = 0; for (let i = 1; i < w.length - 1; i++) if (w[i].length + w[i + 1].length < w[k].length + w[k + 1].length) k = i; w.splice(k, 2, join([w[k], w[k + 1]])); } return w; }   // one word on each line, very short ones together
  const t = parts[0], list = t.includes(' ') ? [] : words(t), marks = list.map((_, i) => list.slice(0, i).join('').length).slice(1), cuts = marks.length ? marks : [...t].map((_, i) => i).filter((i) => (t.includes(' ') ? t[i] === ' ' : i > 0)); if (!cuts.length || (!t.includes(' ') && !marks.length && layout !== 'letter')) return [t];
  if (variant === 'storeys') return [t.slice(0, cuts[0]).trim(), t.slice(cuts[0]).trim()];   // a short first line, so there is room beside it
  const cut = cuts.sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]; return [t.slice(0, cut).trim(), t.slice(cut).trim()];
}
/** The headline as spans: cut wherever either screen starts a new row. */
export const pieces = (layout, headline, variant) => { const a = halves(layout, headline, variant), b = halves(layout, headline); if (layout === 'letter' || a.length < 2 || b.length < 2 || a[0] === b[0]) return a; const [s, l] = a[0].length < b[0].length ? [a, b] : [b, a]; return [s[0], l[0].slice(s[0].length).trim(), l[1]]; };
export const wrong = (layout, headline) => { const parts = headline.split('|').filter((s) => s.trim()).length, L = LAYOUTS[layout];
  if (parts !== L.parts) return `"${layout}" needs a headline in ${L.parts} part${L.parts > 1 ? 's, split with |, such as "Warm|by seven"' : ', without |'}`;
  if (layout === 'letter' && (headline.match(/\[.\]/gu) || []).length !== 1) return 'In "letter" one letter of the headline is the object. Put that letter in brackets, such as "GL[O]BE"'; };

// ------------------------------------------------------------------------------------------------ measuring, in the browser
const letters = async ([family, list, whole, bits, rtl, dense]) => { await document.fonts.load(`400 100px "${family}"`, whole || 'a'); const near = (a, b) => (new RegExp(`${dense}$`, 'u').test(a) && new RegExp(`^${dense}`, 'u').test(b) ? '' : ' '), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), Z = 200, wide = (t) => { k.font = `400 1000px "${family}"`; return k.measureText(t).width / 1000; };
  const rows = list.map((t) => { k.font = `400 ${Z}px "${family}"`; const m = k.measureText(t.replace('_', '')); c.width = Math.ceil(m.width) + 8; c.height = Z * 3; k.font = `400 ${Z}px "${family}"`; k.fillText(t.replace('_', ''), 0, Z * 2); const d = k.getImageData(0, 0, c.width, c.height).data, tops = [];
    for (let q = 0; q < (m.width / Z) * 100; q++) { let y = 0; const x0 = Math.floor(q * Z / 100), x1 = Math.max(x0 + 1, Math.floor((q + 1) * Z / 100)); find: for (; y < c.height; y++) for (let x = x0; x < x1; x++) if (d[(y * c.width + x) * 4 + 3] > 120) break find; tops.push(y >= c.height ? 0 : (Z * 2 - y) / Z); }
    return { count: [...t].length, w: wide(t.replace('_', '')), before: t.includes('_') ? wide(t.slice(0, t.indexOf('_'))) : null, up: m.actualBoundingBoxAscent / Z, down: Math.max(0, m.actualBoundingBoxDescent / Z), asc: m.fontBoundingBoxAscent / Z, desc: m.fontBoundingBoxDescent / Z, tops }; });
  // Where each piece of the headline starts in its row, in parts of the font size.
  let row = 0, done = ''; const at = bits.map((t) => { const all = done ? done + near(done, t) + t : t, q = { row, dx: done ? wide(all) - wide(t) : 0 }; if (rtl) q.dx = wide(list[row]) - q.dx - wide(t); done = all; if (done === list[row]) { row++; done = ''; } return q; });
  return { at, rows, space: list.length > 1 ? Math.max(0, wide(whole.replace('_', '')) - sumOf(rows)) : 0 }; function sumOf(r) { return r.reduce((s, m) => s + m.w, 0); } };
const surroundings = (widths) => { const s = document.querySelector('.cp-stage').getBoundingClientRect(), u = s.width / (innerWidth > innerHeight ? 1600 : 390), box = (e) => { const r = e.getBoundingClientRect(); return { x: (r.left - s.left) / u, y: (r.top - s.top) / u, w: r.width / u, h: r.height / u }; };
  const top = document.querySelector('.cp-top'), seen = () => ['.cp-brand', '.cp-nav', '.cp-menu'].map((q) => top.querySelector(q)).filter((e) => e && e.getBoundingClientRect().width).map(box), plain = seen(), w = document.querySelector('.words'), copy = w.cloneNode(true); top.style.flexDirection = 'row-reverse'; const flipped = seen(); top.removeAttribute('style');
  copy.style.cssText = 'left:0;top:0;visibility:hidden;text-align:left'; w.after(copy); const line = widths.map((width) => { copy.style.width = `${width * u}px`; const range = document.createRange(); range.selectNodeContents(copy); return { width, w: Math.max(...[...range.getClientRects()].map((r) => r.right - copy.getBoundingClientRect().left)) / u, h: copy.getBoundingClientRect().height / u }; }); copy.remove(); return { plain, flipped, line }; };
const union = (sets) => sets[0].map((_, i) => { const l = sets.map((s) => s[i]).filter(Boolean), x = Math.min(...l.map((b) => b.x)), y = Math.min(...l.map((b) => b.y)); return { x, y, w: Math.max(...l.map((b) => b.x + b.w)) - x, h: Math.max(...l.map((b) => b.y + b.h)) - y }; });

export async function measure(b, dir, L) {
  const site = await serve(dir), out = {}, parts = holed(L.headline).split('|').map((s) => s.trim()).filter(Boolean), split = { wide: halves(L.layout, L.headline, L.variant), tall: halves(L.layout, L.headline) }, SETS = { wide: ['wide', 'laptop', 'tablet-wide'], tall: ['phone', 'phone-short', 'tablet'] }, WIDE = { wide: [300, 360, 430, 520, 760], tall: [342, 270, 210] };
  try { for (const view of ['wide', 'tall']) { out[view] = { S: await silhouette(b, site.url, view) }; const got = [];
    for (const n of SETS[view]) { const { page } = await open(b, `${site.url}/page/index.html`, SCREENS[n]); got.push(await page.evaluate(surroundings, WIDE[view])); if (n === SETS[view][0]) out[view].type = await page.evaluate(letters, [L.font, split[view], join(parts), pieces(L.layout, L.headline, L.variant), !!L.rtl, DENSE_SOURCE]); await page.close(); }
    out[view].line = WIDE[view].map((width, i) => ({ width, w: Math.min(width, Math.max(...got.map((g) => g.line[i].w))), h: Math.max(...got.map((g) => g.line[i].h)) })); out[view].header = { plain: union(got.map((g) => g.plain)), flipped: union(got.map((g) => g.flipped)) }; }
    if (L.layout === 'letter') out.misread = await misread(b, site.url, L.font, letterOf(L.headline));
    out.rtl = !!L.rtl;
  } finally { site.close(); }
  return out;
}

/** Letters as a layout sees them. In "letter" the object takes room in its row. */
const typed = (layout, variant, text, { rows, space }, S) => { if (layout !== 'letter') return { rows, space };
  const i = text.findIndex((t) => t.includes('_')), up = Math.max(...rows.map((m) => m.up)), grow = variant === 'low' ? (S.shape === 'tall' ? 2.1 : 1.8) : variant === 'grown' ? 1.6 : S.shape === 'tall' ? 1.12 : 1.04, w = (S.w / S.h) * up * grow + up * 0.10;
  return { rows: rows.map((m, k) => (k === i ? { ...m, w: m.w + w } : m)), space, hole: { row: i, before: rows[i].before, w, grow, up, sink: variant === 'low' ? 0 : ((grow - 1) * up) / 2 } }; };
const seed = (t) => { let h = 2166136261; for (const c of t.toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
/** Arabic and Hebrew start on the right. So the page is composed in a mirror, with the outline and the letters turned around, and the answer is turned back. */
function mirrored(q) {
  const { W } = PAGE[q.view], { S, M } = q, flip = (b) => ({ ...b, x: W - b.x - b.w });
  const there = compose({ ...q, S: { ...S, x0: -S.x1, x1: -S.x0, left: S.right.map((v) => -v), right: S.left.map((v) => -v), foot: [-S.foot[1], -S.foot[0]] }, M: { ...M, rows: M.rows.map((r) => ({ ...r, tops: [...r.tops].reverse() })) }, header: { plain: q.header.plain.map(flip), flipped: q.header.flipped.map(flip) } });
  return there.map((c) => ({ ...c, o: { ...c.o, x: W - c.o.x }, rows: c.rows.map(flip), words: { ...c.words, x: W - c.words.x - c.words.width, align: c.words.align === 'left' ? 'right' : c.words.align } }));
}
/** One screen. `as` borrows the placement of another variant of the same layout. */
export function half(m, layout, variant, headline, view, as = variant, name = null, take = 0) { const { S, type, line, header } = m[view], M = typed(layout, variant, view === 'wide' ? halves(layout, headline, variant) : halves(layout, headline), type, S), all = m.rtl ? mirrored({ layout, variant: as, view, S, M, line, header }) : compose({ layout, variant: as, view, S, M, line, header }), n = take ? take - 1 : name ? seed(`${name} ${layout} ${view}`) : 0, c = all[n % Math.max(1, all.length)]; return c && { ...c, M, nth: (n % all.length) + 1, of: all.length }; }
/** The business name chooses among the arrangements, `take` overrules it. Without either it is the best one. */
export function plan(m, layout, variant, headline, name, take) { const wide = half(m, layout, variant, headline, 'wide', variant, name, take); if (!wide) return null; for (const as of [variant, ...variantsOf(layout).filter((k) => k !== variant)]) { const tall = half(m, layout, variant, headline, 'tall', as, name, take); if (tall) return { wide, tall }; } return null; }

// ------------------------------------------------------------------------------------------------------------- writing it down
function markup(L, p) {
  const text = halves(L.layout, L.headline, L.variant), said = L.layout === 'letter' ? plain(L.headline) : join(text);
  if (L.layout === 'curves') { const svg = (view, cls) => { const { W, H } = PAGE[view]; return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${p[view].arcs.sort((a, b) => a.i - b.i).map((a, i) => `<path id="${cls}${i}" d="M${a.path.map((q) => q.map(one).join(' ')).join('L')}" fill="none"/><text font-size="${one(a.size)}"><textPath href="#${cls}${i}" startOffset="50%" text-anchor="middle">${esc(a.i < 0 ? join(text) : text[a.i])}</textPath></text>`).join('')}</svg>`; }; return `<h1 class="at cp-headline" aria-label="${esc(said)}">${svg('wide', 'wide')}${svg('tall', 'tall')}</h1>`; }
  const show = (t) => esc(t).replace('_', '<span class="hole"><img src="art/letter.webp" alt=""></span>');
  const cut = pieces(L.layout, L.headline, L.variant); return `<h1 class="cp-headline"${L.layout === 'letter' ? ` aria-label="${esc(said)}"` : ''}>${cut.map((t, i) => `<span class="r r${i + 1}">${show(t)}</span>`).reduce((a, b, i, all) => a + (!i || (L.layout === 'letter' && !L.headline.includes(' ')) ? '' : between(cut[i - 1], cut[i])) + b, '')}</h1>`;
}
function styles(L, p, m) {
  const rel = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const part = (view) => { const c = p[view], q = c.words, rows = c.rows.length ? m[view].type.at.map((q, i) => { const r = c.rows[q.row], t = c.M.rows[r.i], base = (0.92 - (t.asc + t.desc)) / 2 + t.asc; return `.r${i + 1}{left:${px(r.x + q.dx * r.size)};top:${px(r.foot - base * r.size)};font-size:${px(r.size)}}`; }) : [];
    const best = c.inside ? [L.ink, L.lightest].sort((a, b) => ratio(rel(b), m[view].S.light) - ratio(rel(a), m[view].S.light))[0] : null;
    return [...rows, `.words{left:${px(q.x)};top:${px(q.y)};width:${px(q.width)};text-align:${q.align}}`, ...(L.layout === 'face' ? [`.cp-headline{color:${best}}`, `.cp-line{color:${c.wordsInside ? best : 'var(--cp-ink)'}}`] : []), ...(p.wide.flip ? [`.cp-top{flex-direction:${view === 'wide' ? 'row-reverse' : 'row'}}`] : [])].join('\n'); };
  const hole = p.wide.M.hole, base = L.layout === 'curves' ? '.cp-headline{left:0;top:0;width:100%;height:100%;pointer-events:none}.cp-headline svg{width:100%;height:100%;overflow:visible;display:block}.cp-headline text{fill:currentColor;font-family:var(--cp-display)}.cp-headline .tall{display:none}'
    : `.r{position:absolute;display:block;white-space:nowrap}${hole ? `.hole{display:inline-block;position:relative;height:0;width:${hole.w.toFixed(3)}em}.hole img{position:absolute;left:${(hole.up * (0.05 - hole.grow * AIR)).toFixed(3)}em;bottom:${(-hole.sink - hole.up * hole.grow * AIR).toFixed(3)}em;height:${(hole.grow * hole.up * (1 + 2 * AIR)).toFixed(3)}em;width:auto;max-width:none}` : ''}`;
  return `.words{position:absolute}\n${base}\n${part('wide')}\n@media (max-aspect-ratio:1/1){${L.layout === 'curves' ? '.cp-headline .tall{display:block}.cp-headline .wide{display:none}\n' : ''}${part('tall')}}`;
}
const AIR = 0.16;   // room around an object that is a letter, so that its shadow is not cut off
export const BLOCK = /(\/\* layout: [^*]*\*\/\n)([\s\S]*?)(\n\/\* end of layout \*\/)/;
const spot = (o) => `[${[o.x, o.y].map(Math.round).join(', ')}, ${one(o.r)}]`;
export const placesIn = (js) => { const v = js.match(/views:\s*\{[\s\S]*?object:\s*(\[[^\]]*\])[\s\S]*?object:\s*(\[[^\]]*\])/); return v ? v[1] + v[2] : ''; };

export async function write(dir, L, m, p, { starter = false } = {}) {
  const file = (n) => path.join(dir, n), html = await plainText(file('index.html')); let js = await plainText(file('scene.js'));
  if (!BLOCK.test(html)) die('index.html has lost its "/* layout: … */" and "/* end of layout */" comments, so there is nowhere to write the positions');
  const css = styles(L, p, m); await writeFile(file('index.html'), html.replace(BLOCK, (_, a, __, c) => a + css + c).replace(/<h1 class="[^"]*cp-headline[\s\S]*?<\/h1>/, () => markup(L, p)));
  const set = (view, value) => { const re = new RegExp(`(views:[\\s\\S]*?\\b${view}:\\s*\\{[^{}]*?object:\\s*)(\\[[^\\]]*\\]|null)(, onLetters: true)?`); if (!re.test(js)) die(`scene.js has no "views: { ${view}: { object: [x, y, radius] } }", so the object cannot be placed`); js = js.replace(re, `$1${value}`); };
  if (L.layout === 'letter') { set('wide', 'null'); set('tall', 'null'); const S = m.wide.S, k = 420 / S.h, air = 420 * AIR, layer = `letter: { size: [${Math.round(S.w * k + 2 * air)}, ${Math.round(420 + 2 * air)}], draw: (stage) => object(stage, [${one(air - S.x0 * k)}, ${one(air - S.y0 * k)}, ${one(k)}]) },`; js = /\n\s*letter: \{ size:.*\n/.test(js) ? js.replace(/\n(\s*)letter: \{ size:.*\n/, `\n$1${layer}\n`) : js.replace(/\n(\s*)kit: /, `\n$1${layer}\n$1kit: `); }
  else { for (const v of ['wide', 'tall']) set(v, spot(p[v].o) + (p[v].onto || p[v].air ? ', onLetters: true' : '')); js = js.replace(/\n\s*letter: \{ size:.*\n/, '\n'); }
  if (L.from === 'behind the object') { const o = p.wide.o, b = L.layout === 'letter' ? [0.5, 0.45] : [o.x / 1600, Math.min(0.9, o.y / 900)]; js = js.replace(/(backdrop\(stage, \{[^}]*from: )\[[^\]]*\]/, `$1[${b.map((v) => v.toFixed(2)).join(', ')}]`); }
  await writeFile(file('scene.js'), js);
  const note = { ...L, outline: signature(m.wide.S) }; if (starter) note.start = { places: placesIn(js), css }; await writeFile(file('layout.json'), JSON.stringify(note, null, 1));
}
export const describe = (p) => `${Math.round(p.wide.seen.share * 100)}% of the wide screen and ${Math.round(p.tall.seen.share * 100)}% of the phone; largest empty area ${Math.round(p.wide.empty * 100)}% and ${Math.round(p.tall.empty * 100)}%`;
/** "Two|words here, and more" leaves one word alone on a line, and the other line sets the size of both. Break such a headline where the halves are alike, best after a comma. */
export function even(headline) {
  const parts = headline.split('|').map((s) => s.trim()).filter(Boolean); if (parts.length !== 2) return headline;
  const all = words(parts.join(' ')), long = ([a, b]) => Math.max(a.length, b.length) / Math.min(a.length, b.length), off = ([a, b]) => Math.abs(a.length - b.length); if (all.length < 4 || long(parts) < 2.2) return headline;
  const best = all.slice(1).map((_, i) => [join(all.slice(0, i + 1)), join(all.slice(i + 1))]).sort((p, q) => { const cost = (c) => off(c) - (/[,.;:!?،。，、！？]$/.test(c[0]) ? 6 : 0); return cost(p) - cost(q); })[0]; return off(best) < off(parts) * 0.6 ? best.join('|') : headline;
}
/** The same words for each layout: some want two parts, some one. */
export const forms = (headline) => { const flat = join(plain(headline).split('|').map((s) => s.trim()).filter(Boolean)), two = headline.includes('|') ? even(plain(headline)) : halves('stands', flat).join('|'); return Object.fromEntries(Object.entries(LAYOUTS).map(([k, v]) => [k, k === 'letter' ? headline : v.parts > 1 ? two : flat])); };
export const rank = (m, headline, has = forms(headline)) => Object.keys(LAYOUTS).filter((k) => !(m.rtl && /letter|curves/.test(k)) && !wrong(k, has[k] ?? headline) && (k !== 'letter' || !m.misread)).flatMap((layout) => variantsOf(layout).map((variant) => ({ layout, variant, p: plan(m, layout, variant, has[layout] ?? headline) }))).filter((r) => r.p).sort((a, b) => LAYOUTS[b.layout].shapes.includes(m.wide.S.shape) - LAYOUTS[a.layout].shapes.includes(m.wide.S.shape) || b.p.wide.score + b.p.tall.score - a.p.wide.score - a.p.tall.score);

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: fit.mjs <page> [--all] [--layout stands/left] [--headline "…"]');
  const L = JSON.parse(await readFile(path.join(dir, 'layout.json'), 'utf8').catch(() => die(`${dir} has no layout.json. Pages made by new.mjs have one`)));
  if (typeof o.headline === 'string') L.headline = o.headline; if (o.take) L.take = Number(o.take) || die('--take needs a number, such as 2');
  if (typeof o.layout === 'string') { const [a, b] = o.layout.split('/'); if (!LAYOUTS[a]) die(`--layout "${a}" does not exist. Choose from: ${Object.keys(LAYOUTS).join(', ')}`); if (b && !variantsOf(a).includes(b)) die(`"${a}" has no "${b}". Choose from: ${variantsOf(a).join(', ')}`); L.layout = a; L.variant = b || variantsOf(a)[0]; if (!o.take) delete L.take; }
  const has = forms(L.headline), asked = L.headline; if (typeof o.headline !== 'string' || LAYOUTS[L.layout].parts === 2) L.headline = has[L.layout]; if (asked.includes('|') && L.headline.includes('|') && asked.split('|')[0].trim() !== L.headline.split('|')[0]) console.log(`"${asked}" leaves a short line above a long one, so the headline now breaks as "${L.headline}".`);   // moving to another layout may only need the | taken out or put in
  const bad = wrong(L.layout, L.headline); if (bad) die(bad);
  const b = await browser();
  try { const m = await measure(b, dir, L), S = m.wide.S; console.log(`The object is ${S.shape}: ${S.w.toFixed(2)} wide and ${S.h.toFixed(2)} high in units of its radius, ${S.flat > 0.45 ? 'with a flat foot' : 'with a narrow foot'}.`);
    if (o.all) { const r = rank(m, L.headline, has); console.log(`\nWhat fits, best first. Object: share of the wide screen, share of the phone. Empty: largest empty area on each.`); for (const q of r) console.log(`  ${`${q.layout}/${q.variant}`.padEnd(18)} object ${Math.round(q.p.wide.seen.share * 100)}%, ${Math.round(q.p.tall.seen.share * 100)}%   empty ${Math.round(q.p.wide.empty * 100)}%, ${Math.round(q.p.tall.empty * 100)}%${LAYOUTS[q.layout].shapes.includes(S.shape) ? '' : '   not made for this shape'}`); console.log('\nThe numbers do not know which one is beautiful. Try two: fit.mjs <page> --layout …'); }
    else { if (!LAYOUTS[L.layout].shapes.includes(S.shape)) console.log(`! "${L.layout}" suits objects that are ${LAYOUTS[L.layout].shapes.join(' or ')}. Try --all to see what fits this one`);
      if (m.misread) die(`${m.misread}. Take a word with a letter that fits, or another layout: ${rank(m, L.headline).slice(0, 4).map((r) => `${r.layout}/${r.variant}`).join(', ')}`);
      let p = plan(m, L.layout, L.variant, L.headline, L.name, L.take);
      // The layout of the placeholder may not suit the real object. Then its other variants, then the spare from the hand, then whatever fits best.
      if (!p && !o.layout) { const best = rank(m, L.headline, has).map((r) => [r.layout, r.variant]), was = `${L.layout}/${L.variant}`; for (const [k, v] of [...variantsOf(L.layout).map((v) => [L.layout, v]), ...(L.spare ? [L.spare.split('/')] : []), ...best]) { const M = k === L.layout ? m : await measure(b, dir, { ...L, layout: k, variant: v, headline: has[k] }), q = plan(M, k, v, has[k] ?? L.headline, L.name); if (!q) continue; Object.assign(L, { layout: k, variant: v, headline: has[k] ?? L.headline }); Object.assign(m, M); p = q; console.log(`${was} cannot hold this object and these words, so this is ${k}/${v}.`); break; } }
      if (!p) die(`${L.layout}/${L.variant} cannot hold this object and these words. Run with --all to see what can, or shorten the headline`);
      await write(dir, L, m, p); console.log(`${L.layout}/${L.variant}: the object covers ${describe(p)}.\nArrangement ${p.wide.nth} of ${p.wide.of} on the wide screen, ${p.tall.nth} of ${p.tall.of} on the phone. See another with --take 1, --take 2, …\nNow: ${command('render', dir, '--draft')}`); }
  } finally { await b.close(); }
}

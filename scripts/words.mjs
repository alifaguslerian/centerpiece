// Where people read and press on the first screen, in page pixels, so that a drawing can stay out of the way. render.mjs hands this to scene.js as stage.words.
import { open, SCREENS } from './lib.mjs';

/** The screens that share one composition. The same picture sits behind all of them, and the words move a little. */
export const SETS = { wide: ['wide', 'laptop', 'tablet-wide', 'ultrawide'], tall: ['phone', 'phone-short', 'tablet'] };

// Runs in the page: boxes around the letters themselves, around the button, and around a letter that is a picture.
const boxes = () => {
  const s = document.querySelector('.cp-stage')?.getBoundingClientRect(), main = document.querySelector('.cp'); if (!s || !main) return [];
  const u = s.width / (innerWidth > innerHeight ? 1600 : 390), out = [], add = (x, y, w, h) => { if (w > 1 && h > 1) out.push([(x - s.left) / u, (y - s.top) / u, w / u, h / u]); };
  const pen = document.createElement('canvas').getContext('2d'), walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    const e = n.parentElement; if (!n.data.trim() || e.closest('.cp-drawn,script,style,noscript,template')) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden') continue;
    const svg = e.closest('text');
    if (svg) { const m = svg.getScreenCTM(); if (m && svg.getClientRects().length) for (let i = 0; i < svg.getNumberOfChars(); i++) { const q = svg.getExtentOfChar(i); add(m.a * q.x + m.e, m.d * (q.y + q.height * 0.12) + m.f, m.a * q.width, m.d * q.height * 0.76); } continue; }
    pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const g = pen.measureText(c.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data), all = g.fontBoundingBoxAscent + g.fontBoundingBoxDescent, range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) { const base = r.top + (r.height * g.fontBoundingBoxAscent) / all; add(r.left, base - g.actualBoundingBoxAscent, r.width, g.actualBoundingBoxAscent + g.actualBoundingBoxDescent); }
  }
  for (const e of main.querySelectorAll('.cp-button,button,.hole img')) { const r = e.getBoundingClientRect(); add(r.x, r.y, r.width, r.height); }
  return out;
};

/** { wide: [[x, y, w, h], …], tall: […] } over every screen size of each composition. */
export async function wordBoxes(b, url) {
  const out = {};
  for (const [view, names] of Object.entries(SETS)) { const all = new Map();
    for (const n of names) { const { page } = await open(b, `${url}/page/index.html`, SCREENS[n]); for (const q of await page.evaluate(boxes)) { const r = q.map((v) => Math.round(v)); all.set(r.map((v) => Math.round(v / 3)).join(), r); } await page.close(); }
    out[view] = [...all.values()]; }
  return out;
}

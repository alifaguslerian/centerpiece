// Numbers about a picture that a person would notice: is it dark, is it dull, does the object catch any light?
import { open, SCREENS } from './lib.mjs';

const HIDE = '.cp-top,.cp-line,.cp-action{visibility:hidden!important}.cp *{color:transparent!important}.cp svg text,.cp svg textPath{fill:transparent!important}';

/** Runs in the page. Everything is 0 to 1. */
export const numbers = async ({ picture, kit }) => {
  const read = async (src, w, h) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
  const L = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255, two = (v) => Math.round(v * 100) / 100, out = {};
  { const d = await read(picture, 320, 180); let light = 0, dark = 0, colour = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = L(d, i); light += l; dark += l < 0.16; colour += (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; } Object.assign(out, { light: two(light / n), dark: two(dark / n), colour: two(colour / n) }); }
  if (kit) { const d = await read(kit, 200, 200), all = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 240) all.push(L(d, i)); all.sort((a, b) => a - b); const at = (q) => all[Math.floor((all.length - 1) * q)] ?? 0; if (all.length > 400) Object.assign(out, { range: two(at(0.98) - at(0.04)), top: two(at(0.98)) }); }
  return out;
};

export async function pictureNumbers(b, url) {
  const { page } = await open(b, `${url}/page/index.html`, SCREENS.wide);
  await page.addStyleTag({ content: HIDE });
  const picture = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  const kit = await page.evaluate(() => fetch('/page/art/kit.webp').then((r) => (r.ok ? r.blob() : null)).then((f) => f && new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(f); })).catch(() => null));
  const n = await page.evaluate(numbers, { picture, kit }); await page.close(); return n;
}

/**
 * Runs in the page. How much of the screen is picture and how much is only ground? The ground is smooth, so fit a smooth surface to the
 * colours, a few times over, each time trusting the pixels that agree with it. What sticks out is picture.
 * size: share of the screen that is picture. reach: how far its largest piece goes across the screen, in height or in width.
 * empty: the largest rectangle with neither picture nor words, as a share of the screen.
 */
const room = async ({ src, w, h, boxes }) => {
  const i = new Image(); i.src = src; await i.decode(); const k = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, w, h);
  const d = k.getImageData(0, 0, w, h).data, n = w * h, K = 10, trust = new Float32Array(n), full = new Uint8Array(n), terms = (x, y) => { const a = (x / w) * 2 - 1, b = (y / h) * 2 - 1; return [1, a, b, a * a, a * b, b * b, a * a * a, a * a * b, a * b * b, b * b * b]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) trust[y * w + x] = x < w * 0.06 || x > w * 0.94 || y < h * 0.08 || y > h * 0.92 ? 1 : 0.15;   // at the edges it is usually ground
  for (let round = 0; round < 8; round++) {
    const A = Array.from({ length: K }, () => new Float64Array(K + 3)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * w + x, q = trust[p]; if (q < 0.01) continue; const t = terms(x, y); for (let a = 0; a < K; a++) { for (let b = 0; b < K; b++) A[a][b] += q * t[a] * t[b]; for (let s = 0; s < 3; s++) A[a][K + s] += q * t[a] * d[p * 4 + s]; } }
    for (let a = 0; a < K; a++) { A[a][a] += 1e-6; let m = a; for (let r = a; r < K; r++) if (Math.abs(A[r][a]) > Math.abs(A[m][a])) m = r; [A[a], A[m]] = [A[m], A[a]]; for (let r = 0; r < K; r++) if (r !== a) { const f = A[r][a] / A[a][a]; for (let q = a; q < K + 3; q++) A[r][q] -= f * A[a][q]; } }
    const C = A.map((r, a) => [0, 1, 2].map((s) => r[K + s] / r[a])); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * w + x, t = terms(x, y); let e = 0; for (let s = 0; s < 3; s++) { let v = 0; for (let a = 0; a < K; a++) v += C[a][s] * t[a]; e = Math.max(e, Math.abs(d[p * 4 + s] - v)); } trust[p] = 1 / (1 + (e / 10) ** 4); full[p] = e > 26; }
  }
  let size = 0, reach = 0, most = 0; const seen = new Uint8Array(n), todo = new Int32Array(n);
  for (let p = 0; p < n; p++) { size += full[p]; if (!full[p] || seen[p]) continue; let at = 0, end = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; todo[end++] = p; seen[p] = 1; while (at < end) { const q = todo[at++], x = q % w, y = (q - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [z, ok] of [[q - 1, x > 0], [q + 1, x < w - 1], [q - w, y > 0], [q + w, y < h - 1]]) if (ok && full[z] && !seen[z]) { seen[z] = 1; todo[end++] = z; } } if (end > most) { most = end; reach = Math.max((x1 - x0 + 1) / w, (y1 - y0 + 1) / h); } }
  for (const [x, y, bw, bh] of boxes) for (let v = Math.max(0, Math.floor(y * h)); v < Math.min(h, (y + bh) * h); v++) for (let u = Math.max(0, Math.floor(x * w)); u < Math.min(w, (x + bw) * w); u++) full[v * w + u] = 1;
  const gx = 64, gy = Math.round((64 * h) / w), run = new Int32Array(gx); let empty = 0;
  for (let y = 0; y < gy; y++) { for (let x = 0; x < gx; x++) { let s = 0, m = 0; for (let v = Math.floor((y * h) / gy); v < ((y + 1) * h) / gy; v++) for (let u = Math.floor((x * w) / gx); u < ((x + 1) * w) / gx; u++) { s += full[v * w + u]; m++; } run[x] = s / m > 0.04 ? 0 : run[x] + 1; } for (let x = 0; x < gx; x++) { let m = 1e9; for (let z = x; z < gx && run[z]; z++) { m = Math.min(m, run[z]); empty = Math.max(empty, m * (z - x + 1)); } } }
  const two = (v) => Math.round(v * 100) / 100; return { size: two(size / n), reach: two(reach), empty: two(empty / (gx * gy)) };
};
/** Runs in the page: where the words, the button and drawn letters are, in parts of the screen. */
const words = () => { const out = [], add = (r) => r.width > 1 && out.push([r.left / innerWidth, r.top / innerHeight, r.width / innerWidth, r.height / innerHeight]), walk = document.createTreeWalker(document.querySelector('.cp') || document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = walk.nextNode())) { const e = t.parentElement; if (!t.data.trim() || getComputedStyle(e).visibility === 'hidden' || e.closest('.cp-drawn')) continue; const svg = e.closest('text'); if (!svg) { const g = document.createRange(); g.selectNodeContents(t); [...g.getClientRects()].forEach(add); continue; } const m = svg.getClientRects().length && svg.getScreenCTM(); if (m) for (let i = 0; i < svg.getNumberOfChars(); i++) { const q = svg.getExtentOfChar(i); add({ left: m.a * q.x + m.e, top: m.d * q.y + m.f, width: m.a * q.width, height: m.d * q.height }); } }
  document.querySelectorAll('.cp-action,.cp-headline img').forEach((e) => add(e.getBoundingClientRect())); return out; };
export async function roomNumbers(b, url) { const out = {}; for (const [name, w, h] of [['wide', 320, 180], ['phone', 195, 422]]) { const { page } = await open(b, `${url}/page/index.html`, SCREENS[name]), boxes = await page.evaluate(words);
    await page.addStyleTag({ content: HIDE }); out[name] = await page.evaluate(room, { src: 'data:image/png;base64,' + (await page.screenshot()).toString('base64'), w, h, boxes }); await page.close(); } return out; }

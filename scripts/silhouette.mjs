// The real outline of the object on a page. scene.js exports `object(stage, [x, y, radius], …)`; we draw it alone, on nothing, and look.

/** Runs in the page. Everything it returns is in parts of the radius, with (0, 0) at the point the object is placed by and y down. */
const look = async ({ scene, view }) => {
  const { object } = await import(scene), { Stage } = await import('/engine/stage.js');
  if (typeof object !== 'function') return { missing: true };
  const R = 100, N = 800, stage = new Stage({ safe: [400, 400], bleed: [N, N], scale: 1 });
  await object(stage, [200, 200, R], undefined, view);
  const d = stage.ctx.getImageData(0, 0, N, N).data, rows = []; let light = 0, seen = 0;
  for (let y = 0; y < N; y++) {
    let l = -1, r = -1, fill = 0; for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 140) { if (l < 0) l = x; r = x; fill++; }
    if (fill > 1) rows.push([(y - N / 2) / R, (l - N / 2) / R, (r + 1 - N / 2) / R, fill / R]);
  }
  if (rows.length < 8) return { empty: true };
  // How light is the calm middle? Words may lie there.
  const mid = Math.round((rows[0][0] + rows.at(-1)[0]) / 2 * R + N / 2), lin = (v) => (v / 255) ** 2.2;
  for (let y = mid - 30; y < mid + 30; y++) for (let x = N / 2 - 40; x < N / 2 + 40; x++) { const k = (y * N + x) * 4; if (d[k + 3] > 200) { light += 0.2126 * lin(d[k]) + 0.7152 * lin(d[k + 1]) + 0.0722 * lin(d[k + 2]); seen++; } }
  return { rows, light: seen ? light / seen : 0.5 };
};

/** Rows of [y, left, right, filled width], evenly spaced, plus what a layout asks about them. */
export function outline(rows, light = 0.5) {
  const y0 = rows[0][0], y1 = rows.at(-1)[0] + 0.01, step = 0.01, n = Math.round((y1 - y0) / step), left = [], right = [], fill = [];
  let at = 0; for (let i = 0; i < n; i++) { const y = y0 + i * step; while (at < rows.length - 1 && rows[at + 1][0] <= y + 1e-6) at++; left.push(rows[at][1]); right.push(rows[at][2]); fill.push(rows[at][3]); }
  const x0 = Math.min(...left), x1 = Math.max(...right), w = x1 - x0, h = y1 - y0, low = Math.max(0, n - Math.max(2, Math.round(n * 0.035)));
  const foot = [Math.min(...left.slice(low)), Math.max(...right.slice(low))];
  return { y0, y1, x0, x1, w, h, step, n, left, right, fill, light, area: fill.reduce((a, b) => a + b, 0) * step, foot, flat: (foot[1] - foot[0]) / w, shape: w / h < 0.74 ? 'tall' : w / h > 1.35 ? 'wide' : 'round' };
}

export async function silhouette(browser, url, view) {
  const page = await browser.newPage();
  try { await page.goto(`${url}/engine/page.css`); const r = await page.evaluate(look, { scene: '/page/scene.js', view });
    if (r.missing) throw new Error('scene.js does not export its object. Write "export const object = (stage, [x, y, r]) => …" and draw it inside that circle, so that it can be measured');
    if (r.empty) throw new Error('the object is empty: nothing was drawn when it was asked to stand alone');
    return outline(r.rows, r.light);
  } finally { await page.close(); }
}

/** Has the outline changed enough to compose again? 0 is the same shape. */
export const signature = (S) => { const at = (q) => { const i = Math.min(S.n - 1, Math.floor(q * S.n)); return [S.left[i], S.right[i]]; }; return [S.y0, S.y1, ...[0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].flatMap(at)].map((v) => Math.round(v * 100) / 100); };
export const drift = (a, b) => (!a || !b || a.length !== b.length ? 1 : a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length);

/** Runs in the page. Does the object have the shape of a letter? Both are filled in, made equally high, and laid over each other. */
const alike = async ({ font, letter }) => {
  const { object } = await import('/page/scene.js'), { Stage } = await import('/engine/stage.js'), N = 600, Q = 96;
  const shape = (d, n, over) => { const on = new Uint8Array(n * n); let x0 = n, x1 = 0, y0 = n, y1 = 0; for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > over) { on[i] = 1; const x = i % n, y = (i - x) / n; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const out = new Uint8Array(n * n), todo = [0]; out[0] = 1; while (todo.length) { const p = todo.pop(), x = p % n; for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < n - 1], [p - n, p >= n], [p + n, p < n * n - n]]) if (ok && !out[q] && !on[q]) { out[q] = 1; todo.push(q); } }   // what the outside cannot reach is inside
    const w = x1 - x0 + 1, h = y1 - y0 + 1, half = Math.round((Q * w) / h / 2), cells = new Set(); for (let v = 0; v < Q; v++) for (let u = -half; u < half; u++) { const x = Math.floor(x0 + ((u + half + 0.5) / (2 * half)) * w), y = Math.floor(y0 + ((v + 0.5) / Q) * h); if (!out[y * n + x]) cells.add(v * 1000 + u + 500); } return { cells, ratio: w / h, full: cells.size / (Q * 2 * half) }; };
  const stage = new Stage({ safe: [N, N], bleed: [N, N], scale: 1 }); await object(stage, [N / 2, N / 2, N * 0.3]); const own = shape(stage.ctx.getImageData(0, 0, N, N).data, N, 190);
  const glyph = (t) => { const k = Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d'); k.font = `400 ${N * 0.55}px "${font}"`; k.textAlign = 'center'; k.fillText(t, N / 2, N * 0.7); return shape(k.getImageData(0, 0, N, N).data, N, 120); };
  const same = (a, b) => { let both = 0; for (const c of a.cells) if (b.cells.has(c)) both++; return both / (a.cells.size + b.cells.size - both); };
  return { ratio: own.ratio, full: own.full, letter: same(own, glyph(letter)), o: same(own, glyph('O')) };
};
/** null when the object can stand for this letter, otherwise what is wrong with it. */
export async function misread(browser, url, font, letter) {
  const page = await browser.newPage(); try { await page.goto(`${url}/page/index.html`); await page.evaluate((f) => document.fonts.load(`100px "${f}"`), font); const r = await page.evaluate(alike, { font, letter }), round = r.ratio > 0.68 && r.ratio < 1.4 && r.full > 0.7 && r.full < 0.86;
    if (/[oO0]/.test(letter)) return round ? null : `the object is not round enough to be read as "${letter}"`;
    if (/[Il1i|!]/.test(letter) && r.ratio < 0.45) return null;
    if (round || r.o >= r.letter - 0.02) return `people will read "O" where the "${letter}" should be. A round object can only be an O or a 0`;
    return r.letter >= 0.7 ? null : `the object does not have the shape of "${letter}" (${Math.round(r.letter * 100)}% alike, it needs 70%)`;
  } finally { await page.close(); }
}

/** The object where it stands on one screen, alone on nothing, as a picture of that screen. */
export async function alone(browser, url, view) {
  const page = await browser.newPage(); try { await page.goto(`${url}/engine/page.css`); return await page.evaluate(async (view) => { const { layers, object } = await import('/page/scene.js'), { Stage, VIEWS } = await import('/engine/stage.js'), o = layers.art?.views?.[view]?.object; if (!object || !o) return null; const { safe } = VIEWS[view], s = new Stage({ safe, bleed: safe, scale: 1 }); await object(s, o, undefined, view); return s.canvas.toDataURL('image/png'); }, view); } finally { await page.close(); }
}

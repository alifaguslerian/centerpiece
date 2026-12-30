// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, linear } from '/engine/canvas.js';

const GOLD = 1, TEAL = 2, P = 26; // P: width of one repeat, in threads
const motif = {
  chain: { rows: 9, at: (x, y) => { const q = Math.abs((x % 8) - 3.5) + Math.abs(y - 4); return q < 1 ? TEAL : q < 3 ? GOLD : 0; } },
  star: { rows: 27, at: (x, y) => {
    const a = Math.abs((x % P) - 12.5), e = Math.abs(y - 13), k = Math.min(Math.max(a, e), (a + e) / 1.38);
    if (k < 9.4) return k >= 7.6 ? GOLD : k >= 6.2 ? 0 : k >= 4 ? (a < 1 || e < 1 || Math.abs(a - e) < 1 ? 0 : GOLD) : k < 2.6 ? TEAL : 0;
    const c = 26 - a - e; return c < 2.4 ? TEAL : c < 5 ? GOLD : 0; } },
  shoots: { rows: 45, at: (x, row) => { // tall triangles, like bamboo shoots
    const y = 44 - row, u = Math.abs((x % P) - 12.5), d = ((42 - y) / 42) * 13 - u; if (y < 2) return GOLD;
    if (d >= 0) return d < 1.5 ? GOLD : d < 3 ? 0 : d < 4.6 ? GOLD : d < 6 ? 0 : (Math.floor(u + 0.5) + y) % 4 < 2 ? GOLD : y % 6 ? 0 : TEAL;
    const q = 13 - u + Math.abs(y - 37); return q < 2 ? TEAL : q < 4.5 ? GOLD : 0; } },
};
/** Turn lettering into threads: draw it one pixel per thread, keep where there is ink. The widest line decides the size. */
function lettering(lines, cols, width) {
  const probe = document.createElement('canvas').getContext('2d'); probe.font = '900 100px bodoni-moda';
  const size = (100 * width) / Math.max(...lines.map(([t]) => probe.measureText(t).width)), leading = Math.round(size * 1.02);
  const cv = Object.assign(document.createElement('canvas'), { width: cols, height: Math.ceil(leading * lines.length + size * 0.3) }), c = cv.getContext('2d', { willReadFrequently: true });
  c.font = `900 ${size}px bodoni-moda`; c.textBaseline = 'alphabetic'; lines.forEach(([text, x], i) => c.fillText(text, x, size * 0.78 + leading * i)); c.lineWidth = size * 0.02; lines.forEach(([text, x], i) => c.strokeText(text, x, size * 0.78 + leading * i));
  const d = c.getImageData(0, 0, cv.width, cv.height).data; return { rows: cv.height, at: (x, y) => (d[(y * cols + x) * 4 + 3] > 105 ? GOLD : 0) };
}
const HUE = [null, [42, 76, 60], [176, 48, 44]];
function cloth(c, rnd, x0, y0, cell, cols, bands) {
  const rows = bands.reduce((n, b) => n + b.rows, 0); let r = 0;
  for (const band of bands) for (let y = 0; y < band.rows; y++, r++) {
    const py = y0 + r * cell, tone = (rnd() - 0.5) * 3;
    for (let x = 0; x < cols; x++) { const over = (x + r) % 2, px = x0 + x * cell; c.fillStyle = `hsl(352 66% ${(over ? 25.5 : 20.5) + tone}%)`; c.fillRect(px, py, cell + 0.3, cell + 0.3); }
    for (let x = 0; x < cols;) { const t = band.at(x, y); if (!t) { x++; continue; } let e = x; while (e < cols && band.at(e, y) === t && e - x < 7) e++; // a gold float passes over at most seven threads
      const [h, s, l0] = HUE[t], l = l0 + tone + (rnd() - 0.5) * 8, px = x0 + x * cell, w = (e - x) * cell; c.fillStyle = 'rgba(30,2,8,.5)'; c.fillRect(px, py + cell * 0.15, w, cell); c.fillStyle = `hsl(${h} ${s}% ${l}%)`; c.beginPath(); c.roundRect(px + 0.15, py, w - 0.3, cell * 0.88, cell * 0.28); c.fill(); c.fillStyle = `hsla(${h + 6},95%,${Math.min(93, l + 24)}%,.7)`; c.fillRect(px + cell * 0.2, py + cell * 0.14, Math.max(0.5, w - cell * 0.4), cell * 0.2); x = e; }
  }
  return rows * cell;
}
function shuttle(c, x, y, k) {
  c.save(); c.translate(x, y); c.rotate(-0.13); c.scale(k, k); c.shadowColor = 'rgba(10,0,2,.8)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
  c.beginPath(); c.moveTo(-96, 0); c.quadraticCurveTo(-60, -15, 0, -15); c.quadraticCurveTo(60, -15, 96, 0); c.quadraticCurveTo(60, 15, 0, 15); c.quadraticCurveTo(-60, 15, -96, 0); c.fillStyle = linear(c, 0, -15, 0, 15, [[0, '#f0c48e'], [0.45, '#c98b52'], [1, '#6e3d1c']]); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = '#32140b'; c.beginPath(); c.roundRect(-46, -8, 92, 16, 8); c.fill(); c.fillStyle = linear(c, 0, -7, 0, 7, [[0, '#ffe6a0'], [0.5, '#e0a63e'], [1, '#80521a']]); c.beginPath(); c.roundRect(-38, -6.5, 76, 13, 5); c.fill();
  c.strokeStyle = 'rgba(90,50,10,.45)'; c.lineWidth = 0.6; for (let i = -36; i < 37; i += 1.8) { c.beginPath(); c.moveTo(i, -6.5); c.lineTo(i + 1.6, 6.5); c.stroke(); } c.fillStyle = '#e8d6b4'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 97, 0); c.lineTo(s * 80, -5); c.lineTo(s * 80, 5); c.fill(); } c.restore();
}
const plain = (rows) => ({ rows, at: () => 0 });

export const layers = {
  art: { quality: 0.5, scale: 1.25,
    views: {
      wide: { cell: 4, edge: 300, lines: ['Ditenun pelan-pelan'], width: 1470, inset: 64, gaps: [10, 32], shuttle: [1210, 262, 1.3] },
      tall: { cell: 3, edge: 156, lines: ['Ditenun', 'pelan-', 'pelan'], width: 340, inset: 22, gaps: [6, 44], shuttle: [268, 138, 0.62] },
    },
    async draw(stage, v) {
      await stage.font('bodoni-moda', 'bodoni-moda-latin-wght-normal.woff2', { weight: '400 900' });
      const rnd = random(5), [ox, oy] = stage.origin, [W, B] = stage.bleed, cols = Math.ceil(W / v.cell), start = Math.round((ox + v.inset) / v.cell);
      const text = lettering(v.lines.map((l) => [l, start]), cols, v.width / v.cell);
      stage.keepInside(v.lines.join(' '), v.inset, v.inset + v.width);
      stage.fill('#2c0810');
      stage.draw((c) => {
        for (let i = 0; i < cols; i += 1.5) { const x = -ox + i * v.cell; c.strokeStyle = `hsl(${354 + rnd() * 4} 60% ${17 + rnd() * 9}%)`; c.lineWidth = v.cell * 0.42; c.beginPath(); c.moveTo(x + (x - stage.safe[0] / 2) * 0.05, -oy); c.quadraticCurveTo(x, v.edge * 0.5, x, v.edge + 2); c.stroke(); }
        c.fillStyle = linear(c, 0, v.edge - 60, 0, v.edge, [[0, 'rgba(16,0,4,0)'], [1, 'rgba(16,0,4,.5)']]); c.fillRect(-ox, v.edge - 60, W, 60);
        cloth(c, rnd, -ox, v.edge, v.cell, cols, [plain(v.gaps[0]), text, plain(v.gaps[1]), motif.chain, plain(10), motif.star, plain(10), motif.chain, plain(8), motif.shoots, plain(12), motif.star, plain(40)]);
        c.strokeStyle = '#e9b957'; c.lineWidth = v.cell * 0.5; const [sx, sy, sk] = v.shuttle; c.beginPath(); c.moveTo(-ox, v.edge); c.lineTo(sx - 420 * sk, v.edge); c.bezierCurveTo(sx - 250 * sk, v.edge - 2, sx - 160 * sk, sy + 22 * sk, sx - 94 * sk, sy + 13 * sk); c.stroke(); shuttle(c, sx, sy, sk);
        c.globalCompositeOperation = 'soft-light'; c.fillStyle = linear(c, -ox, 0, W - ox, 0, [[0, 'rgba(0,0,0,.45)'], [0.2, 'rgba(255,220,170,.22)'], [0.42, 'rgba(0,0,0,.25)'], [0.64, 'rgba(255,220,170,.26)'], [0.86, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,.4)']]); c.fillRect(-ox, v.edge, W, B);
      });
    },
  },
  kit: { size: [256, 256], draw(stage) { stage.draw((c) => { c.beginPath(); c.roundRect(12, 12, 232, 232, 26); c.clip(); cloth(c, random(5), 11, 11, 4.5, 52, [plain(12), motif.star, plain(13)]); }); } },
};

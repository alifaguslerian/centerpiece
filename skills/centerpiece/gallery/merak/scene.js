// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, radial, linear } from '/engine/canvas.js';

function feather(c, rnd, angle, L, k) {
  c.save(); c.rotate(angle); const bend = (rnd() - 0.5) * 40, X = (y) => bend * (y / L) ** 2, W = 88 * k, eye = L * 0.925, rx = 43 * k, ry = 56 * k;
  c.save(); c.translate(X(eye), -eye); c.shadowColor = 'rgba(2,8,30,.8)'; c.shadowBlur = 60; c.fillStyle = 'rgba(4,20,30,.5)'; c.beginPath(); c.ellipse(0, 8, rx * 1.1, ry * 1.1, 0, 0, 7); c.fill(); c.restore();
  for (let t = 0.3; t < 0.985; t += 2.9 / L) for (const s of [-1, 1]) { // barbs
    const y = L * t, w = W * (0.42 + 0.72 * Math.min(1, (t - 0.3) / 0.6)) * (t > 0.9 ? 1 - (t - 0.9) * 4.5 : 1) * (0.8 + rnd() * 0.4), a = 0.75 + 0.25 * rnd() + Math.max(0, t - 0.82) * 2.2;
    c.strokeStyle = `hsla(${t > 0.8 ? 168 - rnd() * 62 : 120 + rnd() * 66},${40 + rnd() * 22}%,${15 + rnd() * 21}%,${0.6 + rnd() * 0.35})`; c.lineWidth = 1.2 + rnd() * 1.4; c.beginPath(); c.moveTo(X(y), -y); c.quadraticCurveTo(X(y) + s * w * 0.62, -(y + w * 0.18), X(y) + s * w * Math.cos(a), -(y + w * Math.sin(a))); c.stroke(); }
  c.strokeStyle = linear(c, 0, -L * 0.2, 0, -L, [[0, '#e9dca8'], [1, '#8fae5a']]); c.lineWidth = 2.2 * k; c.beginPath(); for (let y = L * 0.15; y < eye; y += 20) c.lineTo(X(y), -y); c.stroke();
  c.translate(X(eye), -eye);
  for (let i = 0; i < 170; i++) { const a = rnd() * 6.2832, q = 1 + rnd() * 0.34; c.strokeStyle = `hsla(${60 + rnd() * 80},52%,${26 + rnd() * 22}%,.8)`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(Math.cos(a) * rx * 0.8, Math.sin(a) * ry * 0.8); c.lineTo(Math.cos(a) * rx * q, Math.sin(a) * ry * q - 4 * k); c.stroke(); }
  for (const [sx, sy, dy, a, b] of [[1, 1, 0, '#d9b64c', '#7a6a1a'], [0.9, 0.9, 0, '#6fae4a', '#1f6338'], [0.76, 0.77, 3, '#f0a24a', '#8a3f16'], [0.55, 0.56, 7, '#5ff0ea', '#0a83a8']]) { c.fillStyle = radial(c, 0, dy * k, ry * sy, [[0, a], [1, b]], 2, -rx * sx * 0.3, dy * k - ry * sy * 0.35); c.beginPath(); c.ellipse(0, dy * k, rx * sx, ry * sy, 0, 0, 7); c.fill(); }
  const y = 7 * k, a = rx * 0.31, b = ry * 0.34; c.fillStyle = '#160f55'; c.beginPath(); c.moveTo(0, y - b * 0.35); c.bezierCurveTo(-a * 0.5, y - b * 1.3, -a * 1.5, y - b * 0.6, -a * 1.05, y + b * 0.3); c.bezierCurveTo(-a * 0.8, y + b, a * 0.8, y + b, a * 1.05, y + b * 0.3); c.bezierCurveTo(a * 1.5, y - b * 0.6, a * 0.5, y - b * 1.3, 0, y - b * 0.35); c.fill();
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.clip(); c.globalCompositeOperation = 'overlay'; for (let i = 0; i < 110; i++) { const q = rnd() * 6.2832; c.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,220,.28)' : 'rgba(0,10,20,.32)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, ry * 0.3); c.lineTo(Math.cos(q) * rx * 1.1, Math.sin(q) * ry * 1.1); c.stroke(); }
  c.restore();
}
const RINGS = [[1215, 14, 1.12], [1100, 13, 1.06], [970, 12, 1], [860, 12, 0.93], [715, 10, 0.86], [575, 9, 0.78], [440, 8, 0.68]];

export const layers = {
  art: { quality: 0.42, scale: 1.3,
    views: { wide: { at: [1780, 1060], k: 1.1, glow: [1540, 970] }, tall: { at: [420, 960], k: 0.54, glow: [380, 900] } },
    draw(stage, { at, k, glow }) {
      const rnd = random(4); stage.fill(radial(stage.ctx, ...glow, Math.hypot(...stage.bleed) * 0.62, [[0, '#0a5f6b'], [0.42, '#143a9a'], [0.74, '#1a1a63'], [1, '#140f45']]));
      stage.draw((c) => { c.translate(...at); c.scale(k, k); RINGS.forEach(([L, n, size], r) => { const fan = Array.from({ length: n + 3 }, (_, i) => -1.62 + (i + (r % 2 ? 0.5 : 0)) * (1.72 / (n - 1))).sort(() => rnd() - 0.5); for (const a of fan) feather(c, rnd, a + (rnd() - 0.5) * 0.02, L * (1 + (rnd() - 0.5) * 0.02), size); }); });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.draw((c) => { c.translate(70, 520); c.rotate(0.12); feather(c, random(4), 0, 440, 1.25); }) },
};

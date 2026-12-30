// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, noise, fbm, radial, linear } from '/engine/canvas.js';

const A = 205, H = 178; // half width and height of the bell
function jellyfish(c, seed) {
  const rnd = random(seed), n = noise(6); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 54; i++) { // tentacles
    const th = (i / 54) * Math.PI * 2, x0 = Math.cos(th) * A * 0.95, y0 = Math.sin(th) * 24 + 8, L = 330 + rnd() * 300, f = 0.9 + rnd() * 1.1, ph = rnd() * 6, am = 16 + rnd() * 26, dim = Math.sin(th) < 0 ? 0.22 : 0.5; let px = x0, py = y0;
    for (let s = 0; s < 1; s += 0.012) { const x = x0 + Math.sin(s * 5 * f + ph) * am * s + fbm(n, s * 3 + i, 2) * 60 * s - x0 * 0.28 * s, y = y0 + L * s; c.strokeStyle = `rgba(255,${Math.round(170 + 40 * s)},${Math.round(190 + 50 * s)},${dim * (1 - s) * (1 - s * 0.3)})`; c.lineWidth = 1.9 * (1 - s * 0.7); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); px = x; py = y; } }
  for (let k = 0; k < 5; k++) { // frilled arms
    const x0 = (k - 2) * 34, L = 330 + rnd() * 90, ph = rnd() * 6; c.strokeStyle = linear(c, 0, 0, 0, L, [[0, 'rgba(255,205,190,.2)'], [0.6, 'rgba(255,150,180,.12)'], [1, 'rgba(200,130,255,0)']]); c.lineWidth = 1.3;
    for (let j = 0; j < 46; j++) { const o = j / 45 - 0.5, fr = 4 * o * o; c.beginPath(); for (let s = 0; s <= 1.001; s += 0.02) { const w = (34 * Math.sin(Math.PI * Math.min(1, s * 1.15 + 0.12)) + 4) * (1 - s * 0.45); c.lineTo(x0 + (k - 2) * 24 * s + Math.sin(s * 4.4 + ph) * 24 * s + o * w * 2 + fr * Math.sin(s * 46 + j * 0.09 + k) * 8 * (1 - s * 0.3), 6 + L * s + fr * Math.cos(s * 46 + k) * 4); } c.stroke(); } }
  const bell = () => { c.beginPath(); c.moveTo(-A, 6); c.bezierCurveTo(-A * 1.1, -H * 0.62, -A * 0.62, -H * 1.02, 0, -H * 1.02); c.bezierCurveTo(A * 0.62, -H * 1.02, A * 1.1, -H * 0.62, A, 6); for (let i = 0; i < 13; i++) { const m = (Math.PI * (i + 0.5)) / 13, e = (Math.PI * (i + 1)) / 13; c.quadraticCurveTo(Math.cos(m) * A * 1.02, Math.sin(m) * 30 + 24, Math.cos(e) * A, Math.sin(e) * 26 + 6); } c.closePath(); };
  c.globalCompositeOperation = 'source-over'; bell(); c.fillStyle = radial(c, 0, -H * 0.3, A * 1.25, [[0, 'rgba(255,205,180,.8)'], [0.42, 'rgba(246,120,124,.72)'], [0.8, 'rgba(196,60,116,.66)'], [1, 'rgba(255,170,180,.8)']], 8, -40, -H * 0.55); c.fill();
  c.save(); bell(); c.clip(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 64; i++) { const u = -1 + (2 * (i + 0.5)) / 64, x = Math.sin((u * Math.PI) / 2) * A; c.strokeStyle = `rgba(255,225,215,${0.05 + 0.17 * Math.abs(u) + (i % 4 ? 0 : 0.12)})`; c.lineWidth = i % 4 ? 1 : 2.2; c.beginPath(); c.moveTo(u * 16, -H * 0.93); c.bezierCurveTo(x * 0.72, -H * 0.92, x * 1.06, -H * 0.45, x, 34 - Math.abs(u) * 20); c.stroke(); }
  c.fillStyle = radial(c, 0, -52, 120, [[0, 'rgba(255,190,110,.42)'], [0.5, 'rgba(255,130,100,.2)'], [1, 'rgba(255,120,140,0)']]); c.fillRect(-A, -H, A * 2, H + 40);
  c.filter = 'blur(12px)'; c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-46, -H * 0.68, 92, 32, -0.22, 0, 7); c.fill(); c.filter = 'none';
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()); c.fillStyle = `rgba(255,245,230,${0.1 + rnd() * 0.4})`; c.beginPath(); c.arc(Math.cos(a) * q * A * 0.92, -H * 0.42 + Math.sin(a) * q * H * 0.5, 0.6 + rnd() * 1.5, 0, 7); c.fill(); } c.restore();
}

export const layers = {
  art: {
    views: { wide: { at: [800, 262], k: 1 }, tall: { at: [195, 268], k: 0.7 } },
    draw(stage, { at, k }) {
      const rnd = random(31), [w, h] = stage.safe, [ox, oy] = stage.origin, [W, B] = stage.bleed;
      stage.fill(linear(stage.ctx, 0, -oy, 0, h + oy, [[0, '#12868f'], [0.1, '#0a5f73'], [0.28, '#0a5577'], [0.48, '#0b4674'], [0.7, '#0a1f4c'], [1, '#050a22']]));
      stage.draw((c) => {
        c.globalCompositeOperation = 'lighter'; c.filter = 'blur(30px)';
        for (let i = 0; i < 11; i++) { const x = -ox + ((i + 0.3 + rnd() * 0.5) / 11) * W, s = (30 + rnd() * 70) * k, lean = (w / 2 - x) * 0.35; c.fillStyle = linear(c, 0, -oy, 0, h * 0.7, [[0, 'rgba(150,255,240,.09)'], [1, 'rgba(120,230,255,0)']]); c.beginPath(); c.moveTo(x, -oy); c.lineTo(x + s, -oy); c.lineTo(x + s * 2.1 - lean, h * 0.72); c.lineTo(x - s * 0.8 - lean, h * 0.72); c.fill(); }
        c.filter = 'none'; for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(190,245,255,${0.08 + rnd() * 0.4})`; c.beginPath(); c.arc(-ox + rnd() * W, -oy + rnd() * B, 0.5 + rnd() * rnd() * 2.4, 0, 7); c.fill(); }
        c.translate(...at); c.scale(k, k); c.fillStyle = radial(c, 0, -10, 520, [[0, 'rgba(255,140,150,.42)'], [0.35, 'rgba(190,90,190,.16)'], [1, 'rgba(60,80,200,0)']], 20); c.fillRect(-560, -560, 1120, 1120); jellyfish(c, 31);
      });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.draw((c) => { c.translate(128, 104); c.scale(0.42, 0.42); jellyfish(c, 31); }) },
};

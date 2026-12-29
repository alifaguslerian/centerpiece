// Helpers for objects made of many parts: petals, feathers, threads, drops, seeds.
// Everything is seeded, so the same page draws the same picture every time.
export function random(seed) { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise(seed) { const r = random(seed), v = Array.from({ length: 1024 }, r); return (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i & 1023] * (1 - s) + v[(i + 1) & 1023] * s - 0.5; }; }
export function fbm(n, x, octaves = 4) { let a = 1, s = 0, t = 0; for (let i = 0; i < octaves; i++) { s += a * n(x); t += a; a *= 0.5; x *= 2.1; } return s / t; }
/** Smooth curve through points, with no overshoot. Returns y(x). */
export function through(points) {
  const P = points, n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return (x) => { let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
}
/** Points packed the way sunflower seeds are. Calls each(x, y, q, i): q runs 0 at the centre to 1 at the rim. */
export function seeds(count, radius, each) { for (let i = count; i > 0; i--) { const q = Math.sqrt(i / count), a = i * 2.399963; each(Math.cos(a) * q * radius, Math.sin(a) * q * radius, q, i, a); } }
export function shuffle(list, rnd) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function linear(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function radial(ctx, x, y, r, stops, r0 = 0, fx = x, fy = y) { const g = ctx.createRadialGradient(fx, fy, r0, x, y, r); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
/** Soft light added on top of what is already there. */
export function glow(ctx, x, y, r, color, strength = 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = strength; ctx.fillStyle = radial(ctx, x, y, r, [[0, color], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
/** The ground of the page: light at (x, y), given as parts of the safe area, falling off to the far corner of the bleed. */
export function backdrop(stage, { stops, from = [0.5, 0.4] }) {
  const [w, h] = stage.safe, [ox, oy] = stage.origin, x = w * from[0], y = h * from[1], reach = Math.max(...[[-ox, -oy], [w + ox, -oy], [-ox, h + oy], [w + ox, h + oy]].map(([a, b]) => Math.hypot(a - x, b - y)));
  stage.fill(radial(stage.ctx, x, y, reach, stops.map((c, i) => [[0, 0.46, 1][i] ?? i / (stops.length - 1), c])));
  const n = 128, grain = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = grain.getContext('2d'), d = g.createImageData(n, n), r = random(3);   // a breath of grain hides the steps
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() < 0.5 ? 0 : 255; d.data[i + 3] = 5; } g.putImageData(d, 0, 0);
  stage.draw((c) => { c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(-ox, -oy, ...stage.bleed); });
}
/** The soft shadow under a standing object [x, y, r]: dark and tight where it touches, wide and faint around it. `y` and `width` are parts of r. */
export function contact(stage, [x, y, r], { color = '#3a1c10', y: foot = 0.95, width = 0.9, flat = 0.15 } = {}) {
  const tint = (a) => color + Math.round(a * 255).toString(16).padStart(2, '0');
  stage.draw((c) => { c.translate(x + r * 0.10, y + r * foot); c.scale(1, flat); for (const [k, a] of [[1.55, 0.34], [1, 0.62]]) { const q = r * width * k; c.fillStyle = radial(c, 0, 0, q, [[0, tint(a)], [0.55, tint(a * 0.55)], [1, tint(0)]]); c.beginPath(); c.arc(0, 0, q, 0, 7); c.fill(); } });
}

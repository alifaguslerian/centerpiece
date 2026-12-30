// Exact parts for flat drawings, as SVG path strings. A circle typed by hand as a row of numbers comes out dented; these do not.
//   new Path2D(ring(0, 0, 1, 0.4))        join parts with +, and take pieces out with cut: disc(0, 0, 1) + cut.disc(0, 0, 0.2)
// x and y are always the middle. Angles are in degrees, from the top, clockwise, as on a clock.
const f = (n) => +n.toFixed(4), at = (x, y, r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
const turned = (points, x, y, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return points.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]); };

const oval_ = (way) => (x, y, rx, ry = rx, turn = 0) => { const [[ax, ay], [bx, by]] = turned([[-rx, 0], [rx, 0]], x, y, turn), a = `A${f(rx)} ${f(ry)} ${f(turn)} 1 ${way} `; return `M${f(ax)} ${f(ay)}${a}${f(bx)} ${f(by)}${a}${f(ax)} ${f(ay)}Z`; };
/** A shape through these corners. `round` is the radius of every corner, as far as the sides allow. */
const poly_ = (way) => (points, round = 0) => {
  const area = points.reduce((s, [x, y], i) => { const [u, v] = points[(i + 1) % points.length]; return s + x * v - u * y; }, 0), list = area > 0 === (way === 1) ? points : [...points].reverse(), n = list.length;
  return list.map((p, i) => { const a = list[(i + n - 1) % n], b = list[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), u = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb], half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, t = Math.min(round / Math.tan(half), la / 2, lb / 2), r = t * Math.tan(half), go = i ? 'L' : 'M';
    if (!(r > 1e-5)) return `${go}${f(p[0])} ${f(p[1])}`; return `${go}${f(p[0] + u[0] * t)} ${f(p[1] + u[1] * t)}A${f(r)} ${f(r)} 0 0 ${u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0} ${f(p[0] + v[0] * t)} ${f(p[1] + v[1] * t)}`; }).join('') + 'Z'; };
const box_ = (way) => (x, y, w, h, round = 0, turn = 0) => poly_(way)(turned([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], x, y, turn), round);
const wedge_ = (way) => (x, y, R, r, from, to) => { const big = to - from > 180 ? 1 : 0, [a, b, c, d] = [at(x, y, R, from), at(x, y, R, to), at(x, y, r, to), at(x, y, r, from)].map((p) => p.map(f).join(' ')); return way ? `M${a}A${f(R)} ${f(R)} 0 ${big} 1 ${b}L${c}${r ? `A${f(r)} ${f(r)} 0 ${big} 0 ${d}` : ''}Z` : `M${b}A${f(R)} ${f(R)} 0 ${big} 0 ${a}L${d}${r ? `A${f(r)} ${f(r)} 0 ${big} 1 ${c}` : ''}Z`; };
const teeth = (x, y, R, r, n, tip, foot) => Array.from({ length: n }, (_, i) => { const s = 360 / n, a = i * s; return tip ? [at(x, y, r, a - (s * foot) / 2), at(x, y, R, a - (s * tip) / 2), at(x, y, R, a + (s * tip) / 2), at(x, y, r, a + (s * foot) / 2)] : [at(x, y, R, a), at(x, y, r, a + s / 2)]; }).flat();
const all = (way) => ({
  /** A circle. */ disc: (x, y, r) => oval_(way)(x, y, r),
  /** An ellipse, `turn` degrees around. */ oval: oval_(way),
  /** A rectangle with round corners. With round = half its height it is a pill. */ box: box_(way),
  poly: poly_(way),
  /** A slice of a ring from one angle to another; with r = 0 a slice of a cake. */ wedge: wedge_(way),
  /** n points, out to R and back to r. */ star: (x, y, R, r, n, round = 0) => poly_(way)(teeth(x, y, R, r, n), round),
  /** A wheel with n teeth. */ gear: (x, y, R, r, n, round = 0) => poly_(way)(teeth(x, y, R, r, n, 0.36, 0.62), round),
});
export const { disc, oval, box, poly, wedge, star, gear } = all(1);
/** The same parts as holes. */
export const cut = all(0);
/** A band between two circles. */
export const ring = (x, y, R, r) => disc(x, y, R) + cut.disc(x, y, r);
/** n copies evenly around a circle: each(x, y, degrees, i) returns a path. `from` turns them all. */
export const around = (n, radius, each, { x = 0, y = 0, from = 0 } = {}) => Array.from({ length: n }, (_, i) => { const deg = from + (i * 360) / n; return each(...at(x, y, radius, deg), deg, i); }).join('');
/** n copies evenly from one point to another. */
export const row = (n, [x0, y0], [x1, y1], each) => Array.from({ length: n }, (_, i) => { const q = n > 1 ? i / (n - 1) : 0; return each(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, i); }).join('');

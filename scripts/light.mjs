// Mixes the light of a page: the gradient, the ink and the button, from the colour of the object and the name of the business.
// Nothing here is a list of finished palettes. Agents took the same pale blue out of such a list again and again.

// ------------------------------------------------------------------------------------------------- colour that looks even (OKLCH)
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const toRgb = (L, C, h) => { const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]; };
/** The nearest colour a screen can show: chroma gives way, lightness and hue stay. */
export const colour = (L, C, h) => { let c = C, rgb = toRgb(L, c, h); while (c > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) { c -= 0.004; rgb = toRgb(L, Math.max(0, c), h); } return '#' + rgb.map((v) => Math.round(gam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join(''); };
export const read = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, q = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(a, q), h: ((Math.atan2(q, a) * 180) / Math.PI + 360) % 360 }; };
const shine = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = shine(a), y = shine(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// ------------------------------------------------------------------------------------------------------------ kinds of light
/** Three stops, light to deep: [lightness, chroma, degrees away from the hue]. */
const KINDS = {
  morning: { say: 'pale, one colour, much air', stops: [[0.975, 0.03, 8], [0.905, 0.078, 0], [0.785, 0.125, -8]] },
  noon: { say: 'full, clean colour', stops: [[0.94, 0.085, 8], [0.865, 0.145, 0], [0.755, 0.165, -12]] },
  dusk: { say: 'one colour turning into its neighbour', stops: [[0.945, 0.055, 0], [0.85, 0.105, 32], [0.72, 0.14, 66]] },
  clay: { say: 'dry and earthy', stops: [[0.92, 0.04, 6], [0.82, 0.075, 0], [0.70, 0.092, -8]] },
  poster: { say: 'strong enough for light words', stops: [[0.60, 0.185, 8], [0.51, 0.195, 0], [0.40, 0.165, -8]], deep: true },
  velvet: { say: 'dark and full of colour, never black', stops: [[0.48, 0.135, 10], [0.365, 0.12, 0], [0.255, 0.085, -12]], deep: true },
};
const HUES = [[8, 'rose'], [32, 'coral'], [58, 'apricot'], [82, 'honey'], [104, 'lemon'], [124, 'lime'], [146, 'leaf'], [168, 'mint'], [192, 'lagoon'], [228, 'sky'], [262, 'cobalt'], [292, 'violet'], [322, 'orchid'], [350, 'berry']];
const hueName = (h) => HUES.reduce((a, b) => (turn(b[0], h) < turn(a[0], h) ? b : a))[1], blue = (h) => h > 196 && h < 280;

/** Everything a page needs from one light. `object` is the main colour of the object, and the button takes its hue when it can. */
function make(kind, hue, object) {
  // Greens turn towards yellow at dusk, not towards blue. A deep ground gets darker until light words are easy to read on its lightest part.
  const K = KINDS[kind], way = kind === 'dusk' && hue > 100 && hue < 290 ? -1 : 1, O = object ? read(object) : { L: 0.6, C: 0, h: 0 }; let sink = 0, stops;
  do { stops = K.stops.map(([L, C, d]) => colour(L - sink, C * (hue > 118 && hue < 200 && kind === 'noon' ? 0.72 : 1), hue + d * way)); sink += 0.01; } while (K.deep && contrast(stops[0], '#fffaf2') < 5.4);
  const far = K.deep ? stops[0] : stops[2];
  let ink; for (let L = K.deep ? 0.96 : 0.27; ; L += K.deep ? 0.005 : -0.01) { ink = colour(Math.max(0.12, Math.min(0.995, L)), K.deep ? 0.028 : 0.075, hue + (K.deep ? 40 : -20)); if (contrast(ink, far) >= (K.deep ? 4.6 : 7) || L < 0.13 || L > 0.99) break; }
  // The button: the hue of the object, unless that is the hue of the ground. Then the one across from it. Dark yellow is mud, so a yellow object lends its colour to the words on the button instead.
  const h = O.C > 0.045 && turn(O.h, hue) > 38 ? O.h : hue + 165; let accent, on;
  if (K.deep) { for (let L = 0.84; L < 0.97; L += 0.01) { accent = colour(L, 0.15, h); if (contrast(accent, stops[0]) >= 3.2) break; } on = colour(0.22, 0.06, hue); }
  else if (h > 42 && h < 132) { accent = colour(0.31, 0.105, hue - 20); on = colour(0.90, 0.13, h); }
  else { for (let L = 0.50; L > 0.2; L -= 0.01) { accent = colour(L, 0.17, h); if (contrast(accent, far) >= 3.4 && contrast(accent, '#ffffff') >= 5) break; } on = '#ffffff'; }
  return { id: `${hueName(hue)}-${kind}`, say: `${hueName(hue)}, ${K.say}`, stops, ink, accent, on, dark: !!K.deep, hue: Math.round(hue) };
}

/** How well the object stands out from this ground, 0 to 1. */
function apart(light, object) { if (!object) return 1; const o = read(object), g = read(light.stops[1]), dL = Math.abs(o.L - g.L), a = (o.h - g.h) * Math.PI / 180, dC = Math.hypot(o.C - g.C * Math.cos(a), g.C * Math.sin(a)); return Math.min(1, dL * 1.6 + dC * 3.2); }

/** Four lights for this business: far apart from each other, all clear of the object, at most one deep. Blue comes to one business in five. */
export function mix(next, { feel, object } = {}) {
  const pick = (list) => list[Math.floor(next() * list.length)], mood = { calm: ['morning', 'clay', 'dusk', 'morning'], precise: ['morning', 'noon', 'clay', 'dusk'], warm: ['clay', 'dusk', 'noon', 'morning'], playful: ['noon', 'dusk', 'noon', 'morning'], loud: ['noon', 'noon', 'dusk', 'clay'] }[feel] || ['morning', 'noon', 'dusk', 'clay'];
  const sky = next() < 0.2 ? Math.floor(next() * 4) : -1, first = next() * 276, out = [], deepAt = next() < 0.75 ? 1 + Math.floor(next() * 3) : -1;
  for (let i = 0; i < 4; i++) { let best = null;
    for (let t = 0; t < 26; t++) { const hue = i === sky ? 200 + next() * 78 : (280 + ((first + i * 69 + (next() - 0.5) * (30 + t * 6)) % 276 + 276) % 276) % 360, kind = i === deepAt ? pick(['poster', 'velvet']) : mood[i];
      if (blue(hue) && i !== sky) continue; const l = make(kind, hue, object), score = Math.min(0.42, apart(l, object)) + 0.0012 * Math.min(60, ...out.map((q) => turn(q.hue, hue))) - (kind === 'velvet' && hue > 70 && hue < 125 ? 0.1 : 0); if (!best || score > best.score + 0.01) best = { ...l, score }; }
    if (!out.some((q) => q.id === best.id)) out.push(best); }
  return out;
}
/** A light that was not dealt, written as `230-morning`: a hue in degrees and a kind. */
export const own = (id, object) => { const m = /^(\d{1,3})-(\w+)$/.exec(id); return m && KINDS[m[2]] ? make(m[2], +m[1] % 360, object) : null; };
export const KIND_NAMES = Object.keys(KINDS);

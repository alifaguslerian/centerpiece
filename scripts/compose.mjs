// Places one object and a few words so that they need each other, from the real outline of the object and the real shape of the letters.
// No browser in here: fit.mjs measures, this file decides. Each variant proposes many placements; the best one that breaks nothing wins.
// All numbers are page pixels, 1600 x 900 for `wide` and 390 x 844 for `tall`, with y down.

export const PAGE = { wide: { W: 1600, H: 900, E: 64, G: 30, cap: 200, least: 62 }, tall: { W: 390, H: 844, E: 24, G: 13, cap: 96, least: 27 } };

const steps = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));
const sum = (list) => list.reduce((a, b) => a + b, 0);
const apart = (a, b, g = 0) => a.x + a.w + g <= b.x || b.x + b.w + g <= a.x || a.y + a.h + g <= b.y || b.y + b.h + g <= a.y;

/** Tools that know this outline, these words and this screen. */
function tools({ view, S, M, line, header }) {
  const P = PAGE[view], { W, H, E, G } = P;
  const T = { ...P, view, S, M, line, header, wide: view === 'wide',
    // The object with the middle of its box at cx and its top at `top`, h pixels high.
    put(cx, top, h) { const r = h / S.h; return { r, x: cx - (r * (S.x0 + S.x1)) / 2, y: top - r * S.y0 }; },
    box: (o) => ({ x: o.x + o.r * S.x0, y: o.y + o.r * S.y0, w: o.r * S.w, h: o.r * S.h }),
    // Its outer edges between two heights, or null where there is no object.
    span(o, ya, yb) { let a = Math.floor(((ya - o.y) / o.r - S.y0) / S.step), b = Math.ceil(((yb - o.y) / o.r - S.y0) / S.step); if (b < 0 || a >= S.n) return null; a = Math.max(0, a); b = Math.min(S.n - 1, b); let l = 1e9, r = -1e9, il = -1e9, ir = 1e9; for (let i = a; i <= b; i++) { if (S.left[i] < l) l = S.left[i]; if (S.right[i] > r) r = S.right[i]; if (S.left[i] > il) il = S.left[i]; if (S.right[i] < ir) ir = S.right[i]; } return { l: o.x + o.r * l, r: o.x + o.r * r, il: o.x + o.r * il, ir: o.x + o.r * ir }; },
    clear(o, b, g = G) { const s = T.span(o, b.y - g, b.y + b.h + g); return !s || s.r + g <= b.x || s.l - g >= b.x + b.w; },
    within(o, b, g = G) { const box = T.box(o); if (b.y - g < box.y || b.y + b.h + g > box.y + box.h) return false; const s = T.span(o, b.y - g, b.y + b.h + g); return !!s && s.il + g <= b.x && s.ir - g >= b.x + b.w; },
    // How much of it is on the screen, and what share of the screen that is.
    seen(o) { let all = 0, on = 0; for (let i = 0; i < S.n; i += 3) { const y = o.y + o.r * (S.y0 + i * S.step), f = S.fill[i] * o.r, l = o.x + o.r * S.left[i], r = o.x + o.r * S.right[i]; all += f; if (y >= 0 && y < H) on += f * Math.max(0, Math.min(W, r) - Math.max(0, l)) / Math.max(1, r - l); } return { part: on / all, share: (on * 3 * S.step * o.r) / (W * H) }; },
    row: (i, x, foot, size) => ({ i, x, foot, size, w: M.rows[i].w * size }),
    ink: (r) => ({ x: r.x, y: r.foot - M.rows[r.i].up * r.size, w: r.w, h: (M.rows[r.i].up + M.rows[r.i].down) * r.size }),
    // Both parts on one line, or one under the other.
    joined: (x, foot, size) => (M.rows.length < 2 ? [T.row(0, x, foot, size)] : [T.row(0, x, foot, size), T.row(1, x + (M.rows[0].w + M.space) * size, foot, size)]),
    long: M.rows.length < 2 ? M.rows[0].w : M.rows[0].w + M.space + M.rows[1].w, up: Math.max(...M.rows.map((m) => m.up)), down: Math.max(...M.rows.map((m) => m.down)),
    each: Math.max(...M.rows.map((m) => m.w / Math.max(1, m.count || 1))),
    lead: M.rows.length < 2 ? 0 : M.rows[1].up + Math.max(0.1, Math.min(M.rows[0].down, 0.24)) + 0.05,
    // The sentence and the button as one block; `line` holds its measured size for several widths.
    words: (x, y, k, align = 'left') => ({ x: align === 'center' ? x - k.width / 2 : align === 'right' ? x - k.w : x, y, w: align === 'center' ? k.width : k.w, h: k.h, width: k.width, align: align === 'center' ? 'center' : 'left' }),
    after: (r) => r.foot + Math.max(M.rows[r.i].down * r.size, 0.1 * r.size) + (view === 'wide' ? 30 : 17),
    // The highest ink of a line of letters above the stretch from xa to xb, and how much of that stretch really carries weight.
    top(rows, xa, xb) { let best = 1e9; const at = []; for (let x = xa; x <= xb; x += Math.min(4, Math.max(1, (xb - xa) / 40))) { let y = 1e9; for (const r of rows) { const p = M.rows[r.i].tops, k = Math.floor(((x - r.x) / r.size) * 100); if (k >= 0 && k < p.length && p[k] > 0) y = Math.min(y, r.foot - p[k] * r.size); } at.push(y); if (y < best) best = y; } return { y: best, held: at.filter((y) => y < best + rows[0].size * 0.05).length / at.length }; },
  };
  return T;
}

/** People read the headline, then the sentence, then the button. So the words come under the last line, or beside its end, and close to it. */
export function follows(headline, words, near, slack = 0) {
  const foot = Math.max(...headline.map((b) => b.y + b.h)), end = headline.reduce((a, b) => (b.y + b.h > a.y + a.h + 2 || (b.y + b.h > a.y + a.h - 2 && b.x > a.x) ? b : a));
  const under = words.y >= end.y + end.h * 0.6 - slack && words.y >= foot - end.h * 0.4 - slack, beside = words.x >= Math.max(...headline.map((b) => b.x + b.w)) - 2 && words.y + words.h >= end.y + end.h * 0.5 && words.y >= end.y - words.h * 0.4;
  const gap = Math.min(...headline.map((b) => Math.hypot(Math.max(0, b.x - words.x - words.w, words.x - b.x - b.w), Math.max(0, b.y - words.y - words.h, words.y - b.y - b.h))));
  return (under || beside) && gap <= near;
}

/** The largest empty rectangle on the screen, as a share of it. */
export function emptiest(T, c) {
  const nx = T.wide ? 40 : 20, ny = T.wide ? 23 : 43, cw = T.W / nx, ch = T.H / ny, run = new Int32Array(nx); let best = 0;
  const boxes = [...c.rows.map(T.ink), ...(c.arcs || []).flatMap((a) => a.boxes), c.words, ...T.header[c.flip ? 'flipped' : 'plain']];
  for (let y = 0; y < ny; y++) { const s = T.span(c.o, y * ch, (y + 1) * ch), full = new Uint8Array(nx);
    if (s) for (let x = Math.max(0, Math.floor(s.l / cw)); x < Math.min(nx, s.r / cw); x++) full[x] = 1;
    for (const b of boxes) if (b.y < (y + 1) * ch && b.y + b.h > y * ch) for (let x = Math.max(0, Math.floor(b.x / cw)); x < Math.min(nx, (b.x + b.w) / cw); x++) full[x] = 1;
    for (let x = 0; x < nx; x++) run[x] = full[x] ? 0 : run[x] + 1;
    for (let x = 0; x < nx; x++) { let m = 1e9; for (let z = x; z < nx && run[z]; z++) { m = Math.min(m, run[z]); best = Math.max(best, m * (z - x + 1)); } } }
  return best / (nx * ny);
}

// ---------------------------------------------------------------------------------------------------------------- splits
/** Both parts set against the edge of the object, as large as the room beside it allows. */
function beside(T, o, f1, f2) {
  const { M, E, G, W } = T; let size = (T.cap * 1.05) / T.up, a, b;
  for (let k = 0; k < 5; k++) { const s1 = T.span(o, f1 - M.rows[0].up * size - 6, f1 + M.rows[0].down * size + 6), s2 = T.span(o, f2 - M.rows[1].up * size - 6, f2 + M.rows[1].down * size + 6); if (!s1 || !s2) return null; a = s1.l - G; b = s2.r + G; size = Math.min(size, (a - E) / M.rows[0].w, (W - E - b) / M.rows[1].w); if (size * T.up < T.least) return null; }
  return [T.row(0, a - M.rows[0].w * size, f1, size), T.row(1, b, f2, size)];
}
function* splits(T, v) {
  const { W, H, E, S, line } = T, whole = v === 'down' || v === 'up';
  if (T.wide) {
    for (const h of whole ? steps(H * 1.16, H * 0.7, 10) : steps(H * 1.35, H * 0.7, 9)) { if ((h / S.h) * S.w > W * 0.6) continue;
      for (const cx of (v === 'aside' ? [0.33, 0.38, 0.62, 0.67] : [0.4, 0.45, 0.5, 0.55, 0.6])) for (const top of whole ? (h > H - 50 ? [24, 60] : [24, (H - h) / 2, H - h - 30]) : [36, 84, 120, H * 1.08 - h, H * 1.2 - h, H * 1.32 - h]) {
        if (whole ? top < 20 : top < 30 || top + h < H * 1.04) continue; const o = T.put(cx * W, top, h), feet = steps(H * 0.27, H * 0.84, 11);
        for (const f1 of feet) for (const f2 of feet) {
          if (v === 'down' && f2 - f1 < 110) continue; if (v === 'up' && f1 - f2 < 110) continue; if (v === 'aside' && Math.abs(f1 - f2) > 200) continue;
          const rows = beside(T, o, f1, f2); if (!rows) continue;
          const low = f1 > f2 ? rows[0] : rows[1]; for (const k of line) yield { o, rows, words: T.words(low.x, T.after(low), k) };
        } } }
    return;
  }
  // On a phone one part goes above and the other below, tucked in as close as the outline allows.
  const [a1, a2, side] = { down: ['left', 'right', 0], up: ['right', 'right', -1], aside: ['left', 'left', 1] }[v];
  yield* above(T, { a1, a2, side, over: 1 });
}

/** One part (or both) over the object, the rest under it. Used by the phone versions. */
function* above(T, { a1, a2, side = 0, over = 1, last = false, big = 1 }) {
  const { W, H, E, G, S, M, line } = T, n = M.rows.length, put = (a, w) => (a === 'left' ? E : a === 'right' ? W - E - w : (W - w) / 2), head = Math.max(...T.header.plain.map((b) => b.y + b.h));
  const fits = Math.min(...M.rows.map((m) => (W - 2 * E) / m.w));
  for (const size of steps(Math.min(fits, T.cap / T.up), Math.min(fits, T.cap / T.up) * 0.72, 4)) { if (size * T.up < T.least) continue;
    const first = []; let foot = head + 10 + M.rows[0].up * size; for (let i = 0; i < Math.min(over, n); i++) { first.push(T.row(i, put(i ? a2 : a1, M.rows[i].w * size), foot, size)); foot += T.lead * size; }
    for (const part of steps(1, 0.36, 12)) for (const cut of side ? [0.14, 0.24, 0.34] : [0]) {
      const h = part * Math.min(((side ? 1.5 * W : big * (W - 2 * G)) / S.w) * S.h, H * 0.86), w = (h / S.h) * S.w, cx = side ? (side > 0 ? W + w * cut - w / 2 : w / 2 - w * cut) : W / 2;
      let o = null; for (let top = head - 4; top < H * 0.7; top += 5) { const t = T.put(cx, top, h); if (first.every((r) => T.clear(t, T.ink(r))) && T.header.plain.every((b) => T.clear(t, b, 4))) { o = t; break; } } if (!o) continue;
      const rest = []; let f = Math.max(...first.map((r) => r.foot), o.y) + 20; for (let i = first.length; i < n; i++) { const x = put(a2, M.rows[i].w * size); let r = null; for (; f < H; f += 5) { const t = T.row(i, x, f, size); if (T.clear(o, T.ink(t)) && first.every((q) => apart(T.ink(q), T.ink(t), 6))) { r = t; break; } } if (!r) break; rest.push(r); f += T.lead * size; }
      if (first.length + rest.length < n) continue;
      const rows = [...first, ...rest];
      for (const k of line) { let y = rest.length ? T.after(rest.at(-1)) : Math.max(...first.map((r) => T.after(r))), q = null; const al = a2 === 'center' ? 'center' : 'left', x = al === 'center' ? W / 2 : a2 === 'right' && !last ? Math.max(E, Math.min(W - E - k.w, rest.length ? rest.at(-1).x : W)) : E;
        for (; y + k.h <= H - 26; y += 6) { q = T.words(x, y, k, al); if (T.clear(o, q)) break; q = null; } if (!q) continue;
        const slack = Math.max(0, H - 34 - (q.y + q.h)), d = Math.min(slack * 0.5, 34); yield { o: { ...o, y: o.y + d }, rows: rows.map((r) => ({ ...r, foot: r.foot + d })), words: { ...q, y: q.y + Math.min(slack, d + 10) } }; }
    } }
}

// ---------------------------------------------------------------------------------------------------------------- stands
/** The object with its foot on the letters, over the stretch around x. It rests on the tallest letter anywhere beneath it, and that letter must be under its foot. */
function onto(T, rows, cx, h) { const { S } = T, r = h / S.h, x = cx - (r * (S.foot[0] + S.foot[1])) / 2, foot = T.top(rows, x + r * S.foot[0], x + r * S.foot[1]), all = T.top(rows, x + r * S.x0, x + r * S.x1);
  return foot.y > 1e8 || foot.y > all.y + rows[0].size * 0.04 ? null : { o: { r, x, y: all.y - r * S.y1 - (T.wide ? 1 : 0.5) }, held: foot.held }; }
function* stands(T, v) {
  const { W, H, E, G, S, M, line } = T, two = M.rows.length > 1, inner = W - 2 * E, storeys = v === 'storeys' && two, mid = v === 'middle', turn = v === 'left';
  const least = Math.min(...line.map((k) => k.h));
  if (T.wide) {
    const most = storeys ? Math.min(inner / M.rows[1].w, (T.cap * 1.1) / T.up, inner / (M.rows[0].w + 0.2)) : Math.min((turn ? inner - 380 : inner) / T.long, (T.cap * 1.15) / T.up);
    for (const size of [1, 0.86, 0.74, 0.62, 0.52, 0.44].map((q) => most * q)) for (const F of turn ? steps(H - 56 - T.down * size, H * 0.72, 4) : steps(H - 40 - least - T.after({ i: 0, foot: 0, size }), H * 0.6, 4)) {
      const x0 = mid ? (W - T.long * size) / 2 : E, rows = storeys ? [T.row(0, E, F - T.lead * size, size), T.row(1, E, F, size)] : T.joined(x0, F, size);
      if (T.ink(rows[0]).y < 150) continue; const on = storeys ? [rows[1]] : rows, from = on[0].x, end = on.at(-1), to = end.x + end.w;
      for (const h of steps(F * 0.98, F * 0.42, 11)) { const w = (h / S.h) * S.w; if (w > W * 0.92) continue;
        const room = mid ? steps(W * 0.44, W * 0.56, 7) : turn ? steps(from + Math.min(w * 0.3, (to - from) * 0.3), from + (to - from) * 0.55, 8) : steps(from + (to - from) * 0.58, Math.min(to, W - E - w * 0.3), 9);
        for (const cx of room) { const p = onto(T, on, cx, h); if (!p || p.held < 0.12) continue; const { o } = p; if (T.box(o).y < 18) continue; if (storeys && !T.clear(o, T.ink(rows[0]))) continue;
          for (const k of line) yield { o, rows, onto: true, bonus: p.held * 0.10, words: turn ? T.words(to + G * 1.6, F - k.h + 6, k) : T.words(mid ? W / 2 : from, T.after(end), k, mid ? 'center' : 'left') }; }
      } }
    return;
  }
  const fits = Math.min(...M.rows.map((m) => inner / m.w), T.cap / T.up), head = Math.max(...T.header.plain.map((b) => b.y + b.h));
  for (const size of [fits, fits * 0.85]) for (const k of line) {
    const tail = H - 30 - k.h - T.after({ i: M.rows.length - 1, foot: 0, size }), f1 = two ? tail - T.lead * size : tail, put = (i) => (mid ? (W - M.rows[i].w * size) / 2 : turn ? W - E - M.rows[i].w * size : E), rows = M.rows.map((m, i) => T.row(i, put(i), i ? tail : f1, size)), from = rows[0].x, to = from + rows[0].w;
    for (const h of steps(f1 * 0.95, f1 * 0.35, 14)) { const w = (h / S.h) * S.w; if (w > W * 1.45) continue;
      for (const cx of steps(from + 14, to - 8, 13)) { const b0 = cx - w / 2, b1 = cx + w / 2; if (v === 'right' && (cx < W * 0.5 || b1 > W + w * 0.1)) continue; if (turn && (cx > W * 0.5 || b0 < -w * 0.1)) continue; if (mid && Math.abs(cx - W / 2) > 30) continue; if (v === 'storeys' && b1 < W + w * 0.16) continue;
        const p = onto(T, [rows[0]], cx, h); if (!p || p.held < 0.12) continue; if (T.box(p.o).y < head - 30) continue; const end = rows.at(-1);
        yield { o: p.o, rows, onto: true, bonus: p.held * 0.10, words: T.words(mid ? W / 2 : turn ? Math.max(E, Math.min(end.x, W - E - k.w)) : E, T.after(end), k, mid ? 'center' : 'left') }; } } }
}

// ----------------------------------------------------------------------------------------------------------------- giant
function* giant(T, v) {
  const { W, H, E, G, S, M, line } = T, two = M.rows.length > 1;
  if (T.wide && v === 'below') {   // One line across the top, the sentence under its beginning, and the object rises beside and beneath
    const most = Math.min((W - 2 * E) / T.long, (T.cap * 1.05) / T.up); for (const size of [most, most * 0.88, most * 0.76]) for (const top of [150, 180, 215]) { const foot = top + T.up * size, rows = T.joined(E, foot, size);
      for (const k of line) for (const h of steps(H * 1.3, H * 0.42, 12)) { const w = (h / S.h) * S.w; if (w > W * 1.1 || w < W * 0.2) continue;
        for (const px of [0.5, 0.56, 0.62, 0.68, 0.74, 0.8]) for (const hid of [0.06, 0.16, 0.28, 0.4]) { const o = T.put(px * W, H + h * hid - h, h); if (T.seen(o).part < 0.55) continue; yield { o, rows, words: T.words(E, T.after(rows[0]), k) }; const m = T.put((1 - px) * W, H + h * hid - h, h), end = rows.at(-1); yield { o: m, rows, words: T.words(Math.min(W - E - k.w, end.x), T.after(end), k) }; } } }
    return;
  }
  if (T.wide) {
    const [sx, sy] = { right: [1, 1], left: [-1, 1], above: [-1, -1] }[v], flip = v === 'above', hug = sx < 0; if (flip && S.shape === 'tall') return;   // the top of a tall object is what people know it by
    for (const h of steps(H * 1.75, H * 0.85, 10)) { const w = (h / S.h) * S.w; if (w < W * 0.24 || w > W * 1.2) continue;
      for (const cutX of [0, 0.1, 0.22, 0.34]) for (const cutY of sy ? [0.06, 0.16, 0.28, 0.38] : [0, 0.08, 0.16]) {
        const cx = sx > 0 ? W + w * cutX - w / 2 - (cutX ? 0 : E * 0.6) : w / 2 - w * cutX + (cutX ? 0 : E * 0.6), top = sy > 0 ? H + h * cutY - h : sy < 0 ? -h * cutY : Math.max((H - h) / 2 + h * cutY, 12), o = T.put(cx, top, h), s = T.seen(o); if (s.part < 0.55 || s.part > 0.97 || (sy >= 0 && top < 8)) continue;
        for (const f1 of steps(H * 0.3, H * 0.78, 9)) { let size = (T.cap * 1.05) / T.up, rows = null;
          for (let k = 0; k < 5; k++) { const spans = M.rows.map((m, i) => T.span(o, f1 + i * T.lead * size - m.up * size - 4, f1 + i * T.lead * size + m.down * size + 4)), room = spans.map((q) => (!q ? W - 2 * E : sx > 0 ? Math.min(W - E, q.l - G) - E : W - E - Math.max(E, q.r + G)));
            size = Math.min(size, ...room.map((q, i) => q / M.rows[i].w)); if (size * T.up < T.least) { rows = null; break; }
            rows = M.rows.map((m, i) => T.row(i, sx > 0 ? (hug ? E + room[i] - m.w * size : E) : W - E - room[i], f1 + i * T.lead * size, size)); }
          if (!rows) continue; const end = rows.at(-1);
          for (const k of line) { const y = T.after(end), q = T.span(o, y, y + k.h), x = sx > 0 ? E : Math.max(q ? q.r + G : E, Math.min(...rows.map((r) => r.x))); yield { o, rows, flip, words: T.words(x, y, k) }; } }
      } }
    return;
  }
  if (v === 'right' || v === 'left') yield* above(T, { a1: 'left', a2: v === 'right' ? 'left' : 'right', side: v === 'right' ? 1 : -1, over: 0 });
  else if (v === 'above') yield* above(T, { a1: 'left', a2: 'left', over: 0, big: 1.45, last: true });
  else { // The words first, and the object rises from the bottom edge.
    const fits = Math.min(...M.rows.map((m) => (W - 2 * E) / m.w), T.cap / T.up), head = Math.max(...T.header.plain.map((b) => b.y + b.h));
    for (const size of [fits, fits * 0.85]) for (const k of line) { let foot = head + 14 + M.rows[0].up * size; const rows = M.rows.map((m, i) => T.row(i, E, foot + i * T.lead * size, size)), words = T.words(E, T.after(rows.at(-1)), k);
      for (const wide of steps(1.7, 0.8, 10)) for (const cx of [0.5, 0.62, 0.74]) for (const cut of [0.05, 0.15, 0.25, 0.35]) { const h = ((wide * W) / S.w) * S.h, o = T.put(cx * W, H + h * cut - h, h), s = T.seen(o); if (s.part > 0.5 && s.part < 0.98) yield { o, rows, words }; } } }
}

// ------------------------------------------------------------------------------------------------------------------ face
function* face(T, v) {
  const { W, H, E, G, S, M, line } = T, pad = T.wide ? 34 : 16;
  const inside = (o, f1) => { let size = (T.cap * (T.wide ? 0.95 : 0.85)) / T.up, rows = null; for (let k = 0; k < 5; k++) { const spans = M.rows.map((m, i) => T.span(o, f1 + i * T.lead * size - m.up * size - pad / 2, f1 + i * T.lead * size + m.down * size + pad / 2)); if (spans.some((q) => !q)) return null; const free = spans.map((q) => [Math.max(q.il + pad, E), Math.min(q.ir - pad, W - E)]); size = Math.min(size, ...free.map(([a, b], i) => (b - a) / M.rows[i].w)); if (size * T.up < T.least * 0.9) return null; const mid = sum(free.map(([a, b]) => (a + b) / 2)) / free.length; rows = M.rows.map((m, i) => { const w = m.w * size, x = Math.min(Math.max(mid - w / 2, free[i][0]), free[i][1] - w); return T.row(i, x, f1 + i * T.lead * size, size); }); } return rows; };
  const spots = T.wide ? { middle: [[0.5, 0], [0.5, 0.08], [0.5, -0.06]], rising: [[0.5, 0.22], [0.5, 0.32], [0.58, 0.28]] }[v] : { middle: [[0.5, 0], [0.5, -0.06]], rising: [[0.5, 0.18], [0.5, 0.28]] }[v];
  const tall = T.wide ? steps(H * 1.35, H * 0.8, 8) : steps(H * 1.05, H * 0.36, 12);
  for (const h of tall) { const w = (h / S.h) * S.w; if (w > W * (T.wide ? 0.98 : 1.7)) continue;
    for (const [px, dy] of spots) { const o = T.put(px * W, (H - h) / 2 + dy * H, h), b = T.box(o);
      for (const f1 of steps(Math.max(b.y + h * 0.2, H * 0.14), Math.min(b.y + h * 0.75, H * 0.8), 9)) { const rows = inside(o, f1); if (!rows) continue;
        for (const k of line) { { const y = T.after(rows.at(-1)), q = T.words(sum(rows.map((r) => r.x + r.w / 2)) / rows.length, y, k, 'center'); if (T.within(o, q, 8)) yield { o, rows, words: q, inside: true, wordsInside: true }; }
        } } } }
}

// ---------------------------------------------------------------------------------------------------------------- letter
/** M carries a hole: the object is a letter as wide as its outline. `grow` lets it outgrow the capitals. */
function* letter(T, v) {
  const { W, H, E, S, M, line } = T, inner = W - 2 * E, two = M.rows.length > 1, stacked = two && (T.wide ? v === 'stack' : T.long > 2.1);   // a word of three letters stays whole on a phone
  const big = (T.wide ? 470 : v === 'line' ? 210 : 190) / T.up, rise = v === 'low', over = Math.max(0, (M.hole.grow - 1) * T.up) / (rise ? 1 : 2);
  const most = stacked ? Math.min(...M.rows.map((m) => inner / m.w), T.wide ? 330 / T.up : big) : Math.min(inner / T.long, big);
  for (const size of [1, 0.9, 0.78, 0.66, 0.56].map((q) => most * q)) { const lead = Math.max(T.lead, T.up + 0.1) + (rise && M.hole.row === 0 ? 0 : over), high = (stacked ? lead : 0) * size + T.up * size;
    for (const foot of steps(T.up * size + over * size + (T.wide ? 110 : 92), H - (stacked ? lead * size : 0) - (T.wide ? 50 : 30), 14)) {
      const right = false, rows = stacked ? M.rows.map((m, i) => T.row(i, right || (v === 'grown' && i) ? W - E - m.w * size : T.wide && i ? Math.min(W - E - m.w * size, E + (M.rows[0].w + 0.08) * size) : E, foot + i * lead * size, size)) : T.joined(v === 'line' ? (W - T.long * size) / 2 : E, foot, size);
      const h = rows[M.hole.row], cap = T.up * size * M.hole.grow, cx = h.x + (M.hole.before + M.hole.w / 2) * size, o = T.put(cx, rise ? h.foot - cap : h.foot - (T.up * size) / 2 - cap / 2, cap), end = rows.at(-1);
      for (const k of line) { const under = T.box(o).y + T.box(o).h + 20, own = o.x + o.r * S.x0 < end.x + k.w && under > T.after(end), y = own ? Math.max(T.after(end), under) : T.after(end);
        for (const x of [end.x, E]) yield { o, rows, words: T.words(x, x === E ? Math.max(y, T.after(rows.reduce((a, b) => (b.foot > a.foot ? b : a)))) : y, k), isLetter: true, bonus: -Math.abs(foot - high / 2 - H * (rise ? 0.56 : 0.45)) / H * 0.25 }; } } }
}

// ---------------------------------------------------------------------------------------------------------------- curves
/** The smallest calm ellipse around the part of the object above (or below) its middle. */
function hull(T, o, down) {
  const { S } = T, b = T.box(o), cx = b.x + b.w / 2, dots = []; for (let i = 0; i < S.n; i += 3) { const y = o.y + o.r * (S.y0 + i * S.step); dots.push([o.x + o.r * S.left[i] - cx, y], [o.x + o.r * S.right[i] - cx, y]); }
  let best = null; for (const q of steps(0.35, 0.95, 7)) { const cy = down ? b.y + b.h * (1 - q) : b.y + b.h * q, part = dots.filter((p) => (down ? p[1] >= cy : p[1] <= cy)); if (part.length < 12) continue;
    for (const ratio of steps(0.7, 1.45, 9)) { const k = Math.max(...part.map(([x, y]) => Math.hypot(x / ratio, y - cy))), gap = sum(part.map(([x, y]) => k - Math.hypot(x / ratio, y - cy))) / part.length / k, bend = Math.abs(Math.log(ratio)) * 0.12; if (!best || gap + bend < best.cost) best = { cost: gap + bend, cx, cy, a: k * ratio, b: k }; } }
  return best;
}
/** Text of a given length along an ellipse, centred on `mid` (degrees from straight up, clockwise). */
function along(e, grow, length, mid, down, letter) {
  const a = e.a + grow, b = e.b + grow, at = (t) => (down ? [e.cx + a * Math.sin(t), e.cy + b * Math.cos(t)] : [e.cx + a * Math.sin(t), e.cy - b * Math.cos(t)]), m = (mid * Math.PI) / 180;
  const walk = (dir, len) => { let t = m, p = at(t), go = 0; while (go < len) { t += dir * 0.01; const q = at(t); go += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (Math.abs(t - m) > 2.6) return null; } return t; };
  const t0 = walk(-1, length / 2), t1 = walk(1, length / 2); if (t0 === null || t1 === null) return null;
  const n = Math.max(6, Math.round(length / letter)), half = (t1 - t0) / n / 2, boxes = steps(t0 + half, t1 - half, n).map((t) => { const [x, y] = at(t), nx = Math.sin(t) * (down ? -1 : 1), ny = down ? -Math.cos(t) : -Math.cos(t), X = x + (down ? nx * letter * 0.45 : Math.sin(t) * letter * 0.45), Y = y + ny * letter * 0.45; return { x: X - letter * 0.5, y: Y - letter * 0.5, w: letter, h: letter }; });
  const [w0, w1] = [0.62, 0.56, 0.52, 0.5].map((q) => [walk(-1, length * q), walk(1, length * q)]).find(([p, q]) => p !== null && q !== null), path = steps(w0, w1, 25).map(at);
  return { t0, t1, boxes, path, steep: Math.max(Math.abs(t0), Math.abs(t1)) };
}
function* curves(T, v) {
  const { W, H, E, S, M, line } = T, two = !T.wide && M.rows.length > 1, round = two && v === 'rising', under = !T.wide || v === 'smile';   // on a phone the words go round the object, or hang under it
  const spots = T.wide ? { rising: { x: [0.5, 0.44, 0.38, 0.56], mid: [0, -8, 8], cut: [0.3, 0.42, 0.5, 0.12] }, right: { x: [0.66, 0.72, 0.78, 0.84], mid: [-28, -36, -20], cut: [0.12, 0.24, 0.36, 0.46] }, left: { x: [0.34, 0.28, 0.22, 0.16], mid: [28, 36, 20], cut: [0.12, 0.24, 0.36, 0.46] }, smile: { x: [0.5], mid: [0] } }[v]
    : { rising: { x: [0.5], mid: [0] }, right: { x: [0.7, 0.78, 0.86], mid: [-14, -22, -32] }, left: { x: [0.3, 0.22, 0.14], mid: [14, 22, 32] }, smile: { x: [0.5], mid: [0] } }[v];
  const head = Math.max(...T.header.plain.map((b) => b.y + b.h)), tall = T.wide ? (under ? steps(H * 0.68, H * 0.36, 8) : steps(H * 1.6, H * 0.62, 10)) : steps(H * 0.62, H * 0.2, 12);
  for (const h of tall) { const w = (h / S.h) * S.w; if (w > W * (T.wide ? 0.86 : 1.3)) continue;
    for (const px of spots.x) for (const top of T.wide ? (under ? [24, 50] : spots.cut.map((q) => H + h * q - h)) : round ? [head + 60, head + 85, head + 110] : [head + 2, head + 30]) {
      const o = T.put(px * W, top, h), low = under ? hull(T, o, true) : null, high = under && !round ? null : hull(T, o, false); if ((under && !low) || (!under && !high)) continue; const part = T.seen(o).part; if (part < 0.5 || (!T.wide && (v === 'left' || v === 'right') && part > 0.92)) continue;   // on a phone it leaves the side, or it looks like "smile"
      for (const mid of spots.mid) for (const cap of steps(T.cap * (T.wide ? 0.8 : 0.72), T.wide ? 74 : 34, 7)) { const size = cap / T.up, letter = size * Math.max(0.72, T.up * 0.9, T.each), air = T.wide ? 24 : 10, over = air + T.down * size * 0.6, hang = air + T.up * size, arcs = [];
        const list = round ? [{ i: 0, e: high, grow: over }, { i: 1, e: low, grow: hang, down: true }] : two ? [{ i: 0, e: low, grow: hang, down: true }, { i: 1, e: low, grow: hang + size * (T.up + T.down + 0.36), down: true }] : [under ? { i: -1, e: low, grow: hang, down: true } : { i: -1, e: high, grow: over }];
        for (const q of list) { const a = along(q.e, q.grow, (q.i < 0 ? T.long : M.rows[q.i].w) * size, mid, q.down, letter); if (!a || a.steep > (T.wide ? 1.35 : 1.2)) break; arcs.push({ ...a, i: q.i, size }); } if (arcs.length < list.length) continue;
        const all = arcs.flatMap((a) => a.boxes), first = all[0], last = all.at(-1), foot = Math.max(...all.map((b) => b.y + b.h)), near = T.wide ? 44 : 16;
        for (const k of line) { const places = under ? [[v === 'right' ? E : v === 'left' ? W - E - k.w : W / 2, foot + near, under && v !== 'right' && v !== 'left' ? 'center' : 'left']] : [[Math.max(E, Math.min(first.x, W - E - k.w)), foot + near], [E, foot + near], [Math.min(W - E - k.w, last.x), foot + near], [W - E - k.w, foot + near]];
          for (const [x, y, al] of places) yield { o, rows: [], arcs, words: T.words(x, y, k, al) }; } } } }
}

// ----------------------------------------------------------------------------------------------------------------- hangs
/** The object enters through the top edge. The headline lies under it, as large as the screen is wide. */
function* hangs(T, v) {
  const { W, H, E, G, S, M, line } = T, two = M.rows.length > 1, inner = W - 2 * E;
  if (T.wide) {
    const at = { middle: [0.5, 0.46, 0.54], left: [0.3, 0.36, 0.25], right: [0.7, 0.64, 0.75] }[v];
    for (const size of [1, 0.88, 0.76, 0.64, 0.54].map((q) => Math.min(inner / T.long, (T.cap * 1.3) / T.up) * q)) for (const k of line) for (const mid of v === 'middle' ? [true, false] : [false]) {
      const foot = H - 34 - k.h - T.after({ i: 0, foot: 0, size }), x0 = mid ? (W - T.long * size) / 2 : v === 'left' ? W - E - T.long * size : E, rows = T.joined(x0, foot, size), roof = Math.min(...rows.map((r) => T.ink(r).y)); if (roof < H * 0.34) continue;
      const words = T.words(mid ? W / 2 : x0, T.after(rows.at(-1)), k, mid ? 'center' : 'left');
      for (const cut of steps(0.03, 0.42, 9)) { const h = (roof - G * 0.7) / (1 - cut); if ((h / S.h) * S.w > W * 0.7) continue; for (const px of at) yield { o: T.put(px * W, -h * cut, h), rows, words, air: true, bonus: -0.7 * cut }; }
      // Or it reaches down beside a short headline.
      if (!mid && T.long * size < W * 0.56) for (const h of steps(H * 1.2, H * 0.9, 5)) for (const cut of [0.05, 0.12, 0.2, 0.28]) for (const px of v === 'left' ? [0.2, 0.26] : [0.8, 0.74]) { const o = T.put(px * W, -h * cut, h); if (T.box(o).y + T.box(o).h < H - 20) yield { o, rows, words, air: true, bonus: -0.7 * cut }; }
    }
    // Or the headline takes two lines, and the object hangs down beside it, nearly to the floor.
    if (v !== 'middle' && two) { const widest = Math.max(...M.rows.map((m) => m.w)); for (const share of [0.62, 0.54, 0.46]) for (const k of line) { const size = Math.min((W * share - E) / widest, (T.cap * 1.25) / T.up); if (size * T.up < T.least) continue; const foot = H - 40 - k.h - T.after({ i: 1, foot: 0, size }), x0 = v === 'left' ? W - E - Math.max(widest * size, k.w) : E, rows = [T.row(0, x0, foot - T.lead * size, size), T.row(1, x0, foot, size)]; if (T.ink(rows[0]).y < 130) continue; const words = T.words(x0, T.after(rows[1]), k);
      for (const low of [0.97, 0.9, 0.82, 1.04]) for (const cut of steps(0.02, 0.34, 8)) { const h = (H * low) / (1 - cut); if ((h / S.h) * S.w > W * 0.62) continue; for (const px of [0.66, 0.7, 0.74, 0.78, 0.82]) yield { o: T.put((v === 'left' ? 1 - px : px) * W, -h * cut, h), rows, words, air: true, bonus: 0.10 - 0.7 * cut }; } } }
    return;
  }
  const fits = Math.min(...M.rows.map((m) => inner / m.w), T.cap / T.up);
  for (const size of [fits, fits * 0.86]) for (const k of line) { const last = H - 30 - k.h - T.after({ i: M.rows.length - 1, foot: 0, size }), put = (i) => (v === 'middle' ? (W - M.rows[i].w * size) / 2 : v === 'left' ? W - E - M.rows[i].w * size : E), rows = M.rows.map((m, i) => T.row(i, put(i), last - (M.rows.length - 1 - i) * T.lead * size, size)), roof = T.ink(rows[0]).y, words = T.words(v === 'middle' ? W / 2 : v === 'left' ? Math.max(E, Math.min(W - E - k.w, rows.at(-1).x)) : E, T.after(rows.at(-1)), k, v === 'middle' ? 'center' : 'left');
    for (const cut of steps(0.03, 0.4, 9)) { const h = (roof - G * 0.8) / (1 - cut); if ((h / S.h) * S.w > W * 1.5) continue; for (const px of v === 'middle' ? [0.5, 0.54, 0.47] : [0.5, 0.56, 0.44]) yield { o: T.put(px * W, -h * cut, h), rows, words, air: true, bonus: 0.12 - 0.7 * cut }; } }
  for (const c of above(T, { a1: 'left', a2: v === 'middle' ? 'center' : 'left', over: 0, big: 1.3 })) yield { ...c, air: true };   // too wide to pass between the brand and the menu
}

// ---------------------------------------------------------------------------------------------------------------- column
/** One word on each line. The object fills the other side and may leave through any edge there. */
function* column(T, v) {
  const { W, H, E, G, S, M, line } = T, n = M.rows.length, lead = Math.max(...M.rows.map((m) => m.up)) + Math.max(0.09, Math.min(0.2, T.down)) + 0.02, widest = Math.max(...M.rows.map((m) => m.w));
  if (T.wide) {
    for (const k of line) for (const share of [0.62, 0.54, 0.46, 0.38]) for (const start of [118, 150, 190, 235]) {
      const size = Math.min((W * share - E) / widest, (H - start - 44 - k.h - 30) / (T.up + (n - 1) * lead + T.down), (T.cap * 1.75) / T.up); if (size * T.up < 74) continue;
      const x = v === 'left' ? E : W - E - Math.max(widest * size, k.w), rows = M.rows.map((m, i) => T.row(i, x, start + (T.up + i * lead) * size, size)), words = T.words(x, T.after(rows.at(-1)), k);
      for (const h of steps(H * 1.6, H * 0.84, 9)) { const w = (h / S.h) * S.w; if (w > W * 0.95) continue;
        for (const cut of [-0.04, 0, 0.1, 0.2, 0.32, 0.44]) for (const dy of [0, 0.08, 0.18, 0.28, -0.08]) { const cx = v === 'left' ? W + w * cut - w / 2 : w / 2 - w * cut, o = T.put(cx, (H - h) / 2 + dy * H, h), s = T.seen(o); if (s.part < 0.5 || (cut > 0 && s.part > 0.98)) continue; yield { o, rows, words }; } } }
    return;
  }
  const head = Math.max(...T.header.plain.map((b) => b.y + b.h));
  for (const size of [1, 0.88, 0.76].map((q) => q * Math.min((W - 2 * E) / widest, (T.cap * 1.35) / T.up, (H * 0.40) / (T.up + (n - 1) * lead)))) for (const k of line) { const rows = M.rows.map((m, i) => T.row(i, v === 'left' ? E : W - E - m.w * size, head + 18 + (T.up + i * lead) * size, size)), words = T.words(v === 'left' ? E : Math.max(E, Math.min(W - E - k.w, rows.at(-1).x)), T.after(rows.at(-1)), k);
    for (const wide of steps(1.8, 0.7, 12)) for (const px of v === 'left' ? [0.6, 0.72, 0.84, 0.5] : [0.4, 0.28, 0.16, 0.5]) for (const cut of [0, 0.08, 0.18, 0.28, 0.38]) { const h = ((wide * W) / S.w) * S.h; if (h > H * 1.1) continue; const o = T.put(px * W, H + h * cut - h, h), s = T.seen(o); if (s.part > 0.5) yield { o, rows, words }; } }
}

export const VARIANTS = {
  splits: { make: splits, down: 'the first part high, the second part low', up: 'the first part low, the second part high', aside: 'the object stands off centre and leaves through the bottom, so one part gets more room' },
  letter: { make: letter, line: 'the word fills one line', low: 'the word lies low, and the object grows up out of it', grown: 'the object outgrows the other letters', stack: 'the word goes down a step in the middle, larger than ever' },
  giant: { make: giant, right: 'leaves through the lower right corner', left: 'leaves through the lower left corner', below: 'the headline runs across the top, and the object rises from the bottom beneath it', above: 'comes in from the upper left, and the brand moves to the right' },
  stands: { make: stands, right: 'on the right end of the headline, the sentence under it', left: 'on the left end, and the sentence follows the headline on the right', middle: 'in the middle, all words centred', storeys: 'on the second line, beside the first' },
  face: { make: face, middle: 'object in the middle', rising: 'the object rises from the bottom edge' },
  curves: { make: curves, rising: 'the object rises from the bottom, the words go over it', right: 'the object leaves on the right, the words climb its shoulder', left: 'the object leaves on the left, the words run down its shoulder', smile: 'the object is whole, and all words hang under it' },
  hangs: { make: hangs, middle: 'from the middle of the top edge', left: 'on the left, the headline on the right', right: 'on the right, the headline on the left' },
  column: { make: column, left: 'the words on the left, the object on the right', right: 'the words on the right, the object on the left' },
};
export const variantsOf = (layout) => Object.keys(VARIANTS[layout]).filter((k) => k !== 'make');

/** Returns up to four arrangements for one screen, the best first. None when this object and these words cannot be put together this way. */
export function compose({ layout, variant, view, S, M, line, header }) {
  const T = tools({ view, S, M, line, header }), { W, H, E, G } = T, good = [];
  for (const c of VARIANTS[layout].make(T, variant)) {
    const boxes = [...c.rows.map(T.ink), ...(c.arcs || []).flatMap((a) => a.boxes)], heads = T.header[c.flip ? 'flipped' : 'plain'], q = c.words;
    if (!T.wide && (c.rows[0] || c.arcs[0]).size < 23) continue;   // 16 pixels on the smallest phone
    if (boxes.some((b) => b.x < E * 0.8 || b.x + b.w > W - E * 0.8 || b.y < (c.arcs && T.wide ? 34 : 14) || b.y + b.h > H - (c.arcs && T.wide ? 30 : 14)) || q.x < E - 1 || q.x + q.w > W - E * 0.7 || q.y < 60 || q.y + q.h > H - 22) continue;
    if (boxes.some((b) => !apart(b, q, G * 0.7) || heads.some((k) => !apart(b, k, T.wide ? (c.arcs ? 56 : 46) : 12))) || heads.some((k) => !apart(q, k, 14))) continue;
    if (!c.isLetter && heads.some((k) => !T.clear(c.o, k, T.wide ? 18 : 8))) continue;
    if (c.isLetter ? heads.some((k) => !T.clear(c.o, k, 4)) : !c.inside && !c.onto && !c.arcs && boxes.some((b) => !T.clear(c.o, b, G * 0.6))) continue;
    if (c.wordsInside ? false : !T.clear(c.o, q, G * 0.8)) continue;
    if (!follows(boxes, q, T.wide ? 78 : 42, c.arcs ? c.arcs[0].size * 0.3 : 0)) continue;
    // Too small to be the reason for the page? The same limits as check.mjs.
    const seen = T.seen(c.o), box = T.box(c.o), reach = Math.max((Math.min(W, box.x + box.w) - Math.max(0, box.x)) / W, (Math.min(H, box.y + box.h) - Math.max(0, box.y)) / H); if (!c.isLetter && (T.wide ? seen.share < 0.16 && reach < 0.8 : seen.share < 0.13 && reach < 0.54)) continue;
    const cap = T.up * (c.rows[0] || c.arcs[0]).size, text = c.rows.length ? sum(boxes.map((b) => b.w * b.h)) : c.arcs[0].size ** 2 * T.long * 0.8;
    good.push({ ...c, seen, reach, cheap: 1.3 * Math.sqrt(seen.share) + 0.8 * Math.sqrt(text / (W * H)) + (c.bonus || 0) - (c.isLetter ? 0 : 3 * Math.max(0, 0.16 - seen.share)) - 0.3 * Math.max(0, 1 - cap / (T.wide ? 104 : 44)) });
  }
  // Placements that look alike share a drawer, and only the best of each drawer counts.
  const drawers = new Map(), look = (c) => { const t = c.rows[0] ? { x: c.rows[0].x, y: c.rows[0].foot, s: c.rows[0].size } : { x: c.arcs[0].boxes[0].x, y: c.arcs[0].boxes[0].y, s: c.arcs[0].size }, b = T.box(c.o); return [(b.x + b.w / 2) / W, (b.y + b.h / 2) / H, b.h / H, t.x / W, t.y / H, (t.s * T.up * 3) / H, c.words.x / W, c.words.y / H]; };
  for (const c of good) { c.look = look(c); const k = c.look.map((v) => Math.round(v * 14)).join(); if (!drawers.has(k) || drawers.get(k).cheap < c.cheap) drawers.set(k, c); }
  const list = [...drawers.values()].sort((a, b) => b.cheap - a.cheap).slice(0, 700); for (const c of list) { c.empty = emptiest(T, c); c.score = c.cheap - 1.6 * Math.max(0, c.empty - 0.07); }
  const fine = list.filter((c) => c.empty <= 0.27).sort((a, b) => b.score - a.score), picks = fine.slice(0, 1), far = (a, b) => Math.hypot(...a.look.map((v, i) => v - b.look[i]));
  // The best one, and up to three that are nearly as good and look clearly different.
  while (picks.length && picks.length < 4) { let next = null, most = 0.2; for (const c of fine) { if (c.score < fine[0].score - 0.13) break; const d = Math.min(...picks.map((q) => far(c, q))); if (d > most) { most = d; next = c; } } if (!next) break; picks.push(next); }
  return picks;
}

// Shared ink-wash drawing helpers for the explainroo videos in video/.
// explainroo only serves files inside a project folder, so tools/video/sync_shared.mjs copies
// this file into each project's lib/ before a render; edit it here, never in a lib/ copy.
export const TAU = Math.PI * 2;
export const INK = '#1c1a17';
export const CINNABAR = '#a8322a';

/** A repeatable wobble in about -1..1, so strokes look hand-made but render identically. */
export const wob = (i, k = 1) => Math.sin(i * 12.9898 * k) * 0.5 + Math.sin(i * 3.17 + k * 1.3) * 0.5;

/** Points along a polyline, spaced about `step` pixels apart. */
export function resample(pts, step = 2) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 0; k < n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Ink a brush stroke along `pts`, revealed up to `p` (0 to 1). The stroke swells from a
 * fine start, and its last `dry` share breaks up like a brush running out of ink.
 */
export function brush(ctx, pts, { p = 1, w = 18, color = INK, alpha = 0.92, dry = 0.22, seed = 1 } = {}) {
  const path = resample(pts);
  const upto = Math.floor(path.length * Math.min(1, Math.max(0, p)));
  ctx.save();
  ctx.fillStyle = color;
  for (let k = 0; k < upto; k++) {
    const t = k / (path.length - 1);
    const swell = Math.sin(Math.PI * Math.min(1, 0.08 + t)) ** 0.55;
    const r = w * 0.5 * (0.3 + 0.7 * swell) * (1 + 0.14 * wob(k, seed));
    const dryness = t > 1 - dry ? (t - (1 - dry)) / dry : 0;
    ctx.globalAlpha = alpha * (1 - dryness * (0.55 + 0.45 * Math.abs(wob(k * 7, seed + 2))));
    ctx.beginPath();
    ctx.arc(path[k][0], path[k][1], r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The ensō: a single brushed circle that stops short of closing, with a dry tail. */
export function enso(ctx, r, p, { w = 30, color = INK, start = -2.2 } = {}) {
  const pts = [];
  for (let a = 0; a <= 0.93; a += 0.005) {
    const ang = start + a * TAU;
    const rr = r * (1 + 0.025 * Math.sin(a * 9) + 0.015 * wob(a * 40));
    pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
  }
  brush(ctx, pts, { p, w, color, dry: 0.3, seed: 3 });
}

/** An ink bloom spreading in water: soft rings that grow with `p`. */
export function bloom(ctx, x, y, r, p, color = INK, { rings = 5, alpha = 0.16 } = {}) {
  const e = 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
  ctx.save();
  for (let i = 0; i < rings; i++) {
    const rr = r * e * (0.45 + 0.55 * ((i + 1) / rings)) * (1 + 0.05 * wob(i, 4));
    const ox = wob(i, 5) * r * 0.06, oy = wob(i, 6) * r * 0.06;
    const g = ctx.createRadialGradient(x + ox, y + oy, rr * 0.1, x + ox, y + oy, rr);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * (1 - i / (rings + 1));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + ox, y + oy, rr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The taiji (Yin-Yang) figure, its dividing curve drawn with progress `p`. */
export function taiji(ctx, r, p, { fill = 1 } = {}) {
  ctx.save();
  if (fill > 0) {
    ctx.globalAlpha = 0.85 * fill;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2, false);
    ctx.fill();
    ctx.fillStyle = '#f4efe3';
    ctx.beginPath(); ctx.arc(0, -r / 2, r * 0.13, 0, TAU); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(0, r / 2, r * 0.13, 0, TAU); ctx.fill();
  }
  ctx.restore();
  /* The S-curve between the halves: two half circles of radius r/2, top then bottom. */
  const sCurve = [];
  for (let a = 0; a <= 1; a += 0.01) {
    const y = -r + 2 * r * a;
    const x = (a < 0.5 ? -1 : 1) * Math.sqrt(Math.max(0, (r / 2) ** 2 - (y - (a < 0.5 ? -r / 2 : r / 2)) ** 2));
    sCurve.push([x, y]);
  }
  brush(ctx, sCurve, { p, w: r * 0.05, dry: 0.15, seed: 7 });
}

/** A text size unit: a hundredth of the short side of the content area. */
export const unit = (s) => Math.min(s.safe.w, s.safe.h) / 100;

/**
 * Left half of the body outline from the study site's figure (docs/js/body.js, HALF), on its
 * 300 x 640 grid. The video can't load the site's classic scripts, so the points are copied.
 */
export const BODY_HALF = [
  [150, 16], [134, 20], [123, 34], [119, 56], [120, 78], [126, 94], [136, 104], [141, 116], [139, 125], [118, 131],
  [99, 137], [89, 149], [84, 175], [80, 215], [76, 255], [72, 292], [68, 330], [64, 354], [60, 372], [58, 395],
  [62, 412], [70, 411], [74, 393], [77, 372], [80, 356], [86, 320], [92, 280], [96, 240], [100, 207], [104, 192],
  [106, 216], [108, 256], [110, 290], [106, 326], [104, 362], [106, 402], [110, 442], [114, 482], [116, 522],
  [118, 562], [121, 591], [114, 609], [116, 622], [140, 624], [142, 610], [138, 592], [136, 560], [134, 520],
  [136, 482], [140, 442], [144, 402], [148, 380], [150, 378],
];

/** The closed outline as points centred on 0, 0 and `h` pixels tall. */
export function bodyOutline(h) {
  const k = h / 640;
  const right = BODY_HALF.slice(1, -1).reverse().map(([x, y]) => [300 - x, y]);
  return BODY_HALF.concat(right).map(([x, y]) => [(x - 150) * k, (y - 320) * k]);
}

/** A grid point of the site figure (300 x 640) mapped onto a body drawn `h` pixels tall at 0, 0. */
export const bodyAt = (h, x, y) => [(x - 150) * (h / 640), (y - 320) * (h / 640)];

/** An ink-wash body: a pale wash and a brushed outline, the outline drawn with progress `p`. */
export function inkBody(ctx, h, p, { wash = 0.1 } = {}) {
  const pts = bodyOutline(h);
  ctx.save();
  ctx.globalAlpha = wash * Math.min(1, p * 2);
  ctx.fillStyle = INK;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  brush(ctx, pts.concat([pts[0]]), { p, w: h * 0.007, dry: 0.05, alpha: 0.8, seed: 21 });
}

/** A scene title along the top of the content area. */
export function heading(s, str, at = 0) {
  const u = unit(s);
  return s.text(str, { y: s.safe.top + u * 5, size: u * 7.5, font: 'display', at });
}

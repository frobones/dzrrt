// Channel-tracing helpers for the videos: the site's body figure with its channels and points.
// Edit here, never in a project's lib/ copy; tools/video/sync_shared.mjs copies this file and
// writes lib/channels.js (the site's channel and point data) beside it. The channels' lines are
// figure.js's, which tools/anatomy/video_figure.py generates.
import { CINNABAR, brush, enso, bloom, unit, inkBody } from './ink.js';
import { CHANNELS, POINTS } from './channels.js';
import { CHANNEL_LINES } from './figure.js';

/** Phase ink colors, and text colors where the ink is too light for words. */
export const HEX = { wood: '#3f6e4f', fire: '#a8322a', earth: '#b08a2e', metal: '#8a8478', water: '#2f4f6b' };
export const TEXT = { wood: 'green', fire: 'red', earth: '#866923', metal: 'gray', water: 'blue' };

/** A channel's ink color: its phase, or ink for Du and Ren. */
export const chColor = (k) => (CHANNELS[k].el ? HEX[CHANNELS[k].el] : '#2a2622');
export const chText = (k) => (CHANNELS[k].el ? TEXT[CHANNELS[k].el] : 'ink');

/**
 * The site figure (300 x 640 grid) with its midline at `x`, head to feet in the safe area at `scale` 1,
 * the head at the top of the safe area. `view` is 'front' or 'back'.
 */
export function figure(s, x, { scale = 1, view = 'front' } = {}) {
  const K = (s.safe.h * 0.97 * scale) / 640;
  const y = s.safe.top + 320 * K;
  return { K, x, y, view, at: (gx, gy) => [x + (gx - 150) * K, y + (gy - 320) * K] };
}

/** Draw the figure's outline and wash. */
export function drawFigure(s, F, at = -1) {
  s.draw({ x: F.x, y: F.y, at, ...(at === -1 ? {} : { dur: 1.6 }) }, (ctx, life) => inkBody(ctx, F.K * 640, life.p, { wash: 0.06 }));
}

/**
 * A channel's pieces in flow order, each as { view, sides: [[x, y]...][] } in grid units.
 * Bilateral pieces have both sides; Du and Ren have one.
 */
export function pieces(k) {
  return CHANNEL_LINES[k].map(([view, pts]) => {
    const mid = pts.every(([dx]) => dx === 0);
    return { view, sides: (mid ? [1] : [-1, 1]).map((side) => pts.map(([dx, y]) => [150 + side * dx, y])) };
  });
}

/** The leg Yin channels, and the grid height where their myofascial channels end: the pubic crest. */
const LEG_YIN = ['SP', 'KD', 'LV'];
const GENITALS = 322;

/** The pieces of a channel that climbs from the foot, cut where they rise past grid height `top`. */
function upTo(ps, top) {
  const out = [];
  for (const p of ps) {
    const end = p.sides[0].findIndex(([, y]) => y < top);
    out.push(end < 0 ? p : { ...p, sides: p.sides.map((l) => l.slice(0, end)) });
    if (end >= 0) break;
  }
  return out.filter((p) => p.sides[0].length > 1);
}

/**
 * Trace channel `k` over the figures (one per view, keyed by view), piece after piece over
 * `dur` seconds from `at`, with a red head moving along it. `side` limits it to one side of the
 * client: 1 is the viewer's right on the front figure, so the viewer's left on the back one.
 * `sinew` traces the myofascial channel along it instead: from the digits toward the trunk, the
 * leg Yin channels only as far as the genitals (Handbook 3.28-3.29).
 */
export function traceChannel(s, figs, k, { at = -1, dur = 4, w = 0.6, side = null, alpha = 0.9, head = true, sinew = false } = {}) {
  const u = unit(s);
  // A late cue shortens the trace, so it always finishes inside its scene.
  if (at !== -1) dur = Math.max(1, Math.min(dur, s.dur - s.time(at) - 0.7));
  let ps = pieces(k).filter((p) => figs[p.view]);
  if (sinew && CHANNELS[k].sinewReverse) ps = ps.reverse().map((p) => ({ ...p, sides: p.sides.map((l) => l.slice().reverse()) }));
  if (sinew && LEG_YIN.includes(k)) ps = upTo(ps, GENITALS);
  const lens = ps.map((p) => p.sides[0].reduce((n, pt, i, a) => (i ? n + Math.hypot(pt[0] - a[i - 1][0], pt[1] - a[i - 1][1]) : 0), 0));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let start = 0;
  ps.forEach((p, i) => {
    const F = figs[p.view];
    const from = start / total, span = lens[i] / total;
    start += lens[i];
    const only = side === null || p.sides.length === 1 ? null : (side > 0) === (p.view === 'front') ? 1 : 0;
    p.sides.forEach((line, j) => {
      if (only !== null && j !== only) return;
      const pts = line.map(([gx, gy]) => F.at(gx, gy));
      s.draw({ at, ...(at === -1 ? {} : { dur }) }, (ctx, life) => {
        const q = at === -1 ? 1 : Math.min(1, Math.max(0, (life.p - from) / span));
        if (q <= 0) return;
        brush(ctx, pts, { p: q, w: u * w, color: chColor(k), alpha, dry: 0.08, seed: 7 + i * 5 + j });
        if (head && q < 0.98) {
          const idx = Math.min(pts.length - 1, Math.floor(q * (pts.length - 1)));
          const [a, b] = [pts[idx], pts[Math.min(pts.length - 1, idx + 1)]];
          const f = q * (pts.length - 1) - idx;
          bloom(ctx, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, u * 1.8, 1, CINNABAR, { alpha: 0.9, rings: 2 });
        }
      });
    });
  });
}

/** The x just outside the body on the viewer's right at grid height `gy`, where a label clears it. */
const clearOf = (F, gy) => F.at(gy < 95 ? 180 : gy < 300 ? 236 : gy < 400 ? 150 : 210, gy)[0];

/** Mark a point from the site's data on the matching figure, with an optional label. */
export function markPoint(s, figs, id, { at = -1, label = null, side = 1, r = 1.6, ring = false, dx = ring ? 5.4 : 4 } = {}) {
  const u = unit(s);
  const p = POINTS[id];
  const F = figs[p.v];
  if (!F) return;
  const sides = p.bilateral ? [side] : [1];
  for (const sd of sides) {
    const [x, y] = F.at(150 + sd * p.dx, p.y);
    s.draw({ x, y, at, ...(at === -1 ? {} : { dur: 0.8 }) }, (ctx, life) => {
      bloom(ctx, 0, 0, u * r, life.p, CINNABAR, { alpha: 0.95, rings: 2 });
      if (ring) enso(ctx, u * r * 2.6, life.p, { w: u * 0.35, color: CINNABAR });
    });
    if (label) s.text(label, { x: sd > 0 ? Math.max(x + u * dx, clearOf(F, p.y)) : x - u * dx, y, size: u * 3.4, color: 'red', align: sd > 0 ? 'left' : 'right', at });
  }
}

/** Mark the start or end of a channel's path (first or last vertex) on its figure. */
export function markEnd(s, figs, k, which, { at = -1, label = null, side = 1 } = {}) {
  const u = unit(s);
  const ps = pieces(k).filter((p) => figs[p.view]);
  const p = which === 'start' ? ps[0] : ps[ps.length - 1];
  const line = p.sides[p.sides.length > 1 ? (side < 0 ? 0 : 1) : 0];
  const [gx, gy] = which === 'start' ? line[0] : line[line.length - 1];
  const F = figs[p.view];
  const [x, y] = F.at(gx, gy);
  s.draw({ x, y, at, ...(at === -1 ? {} : { dur: 0.8 }) }, (ctx, life) => enso(ctx, u * 2.8, life.p, { w: u * 0.45, color: which === 'start' ? '#2a2622' : CINNABAR }));
  if (label) {
    // Under the fingers for a hand, otherwise beside the body.
    const onHand = gy > 300 && gy < 400;
    const lx = onHand ? x - u : Math.max(x + u * 4.2, clearOf(F, gy));
    s.text(label, { x: lx, y: onHand ? y + u * 5.4 : y, size: u * 3.4, align: 'left', color: which === 'start' ? 'ink' : 'red', at });
  }
}

/** Left-aligned lines in the right part of the frame, each on its cue. */
export function sidePanel(s, title, lines, { sub = null, at = 0, x = null, color = 'ink', width = 0.4 } = {}) {
  const u = unit(s);
  const px = x ?? s.cx + s.safe.w * 0.08;
  if (title) s.text(title, { x: px, y: s.safe.top + u * 8, size: u * 7.5, font: 'display', align: 'left', color, at });
  if (sub) s.text(sub, { x: px, y: s.safe.top + u * 17, size: u * 3.6, color: 'muted', align: 'left', at, maxWidth: s.safe.w * width });
  lines.forEach(([str, cue, c], i) => {
    s.text(str, { x: px, y: s.safe.top + u * (30 + i * 9.5), size: u * 4.2, align: 'left', color: c || 'ink', at: cue, maxWidth: s.safe.w * width });
  });
}

/** The front and back figures side by side on the left, each labelled, for tracing. */
export function figurePair(s, at = -1) {
  const u = unit(s);
  // explainroo's automatic camera zooms in on the panel's newest lines, which cuts the figures off.
  s.camera([]);
  const front = figure(s, s.cx - s.safe.w * 0.395, { view: 'front' });
  const back = figure(s, s.cx - s.safe.w * 0.105, { view: 'back' });
  drawFigure(s, front, at);
  drawFigure(s, back, at);
  s.text('front', { x: front.x - u * 7, y: front.at(150, 30)[1], size: u * 3.2, color: 'muted', align: 'right', at });
  s.text('back', { x: back.x - u * 7, y: back.at(150, 30)[1], size: u * 3.2, color: 'muted', align: 'right', at });
  return { front, back };
}

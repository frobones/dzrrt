// Muscles as lines of pull on the site figure, for the anatomy episodes. A muscle is drawn
// as strokes from each origin landmark to each insertion landmark, on both sides of the
// body: open rings mark the origins and filled dots the insertions. Positions come from
// lib/anatomy.js, which tools/video/sync_shared.mjs generates from the study site's data.
import { brush, unit } from './ink.js';
import { HEX, TEXT, figurePair, sidePanel } from './trace.js';
import { LANDMARKS, MUSCLES } from './anatomy.js';

/** Colors to tell neighbouring muscles apart: [stroke, panel text]. */
export const PALETTE = ['fire', 'water', 'wood', 'earth', 'metal'].map((k) => [HEX[k], TEXT[k]]);

const grid = (id) => {
  const l = LANDMARKS[id];
  if (!l) throw new Error(`No landmark "${id}"`);
  return l.at;
};

/** The exam muscle `id`, or an error naming it. */
export function muscleInfo(id) {
  const m = MUSCLES[id];
  if (!m) throw new Error(`"${id}" is not an exam muscle`);
  return m;
}

/**
 * Draw muscle `id` on the figure for its view (`figs` keyed by view, as figurePair returns),
 * starting at cue `at` (or -1 for already drawn), in palette color `c`.
 */
export function muscle(s, figs, id, at, c = 0, { alpha = 0.5 } = {}) {
  const u = unit(s);
  const m = muscleInfo(id);
  const F = figs[m.v];
  if (!F) throw new Error(`No ${m.v} figure for ${id}`);
  const color = PALETTE[c % PALETTE.length][0];
  const timing = at === -1 ? {} : { dur: 1.4 };
  for (const sd of [1, -1]) {
    const P = (lid) => {
      const [dx, y] = grid(lid);
      return F.at(150 + sd * dx, y);
    };
    const O = m.ol.map(P), I = m.il.map(P);
    s.draw({ at, ...timing }, (ctx, life) => {
      let k = 0;
      for (const o of O) for (const i of I) brush(ctx, [o, i], { p: life.p, w: u * 1.3, color, alpha, seed: 11 + k++ });
      ctx.save();
      ctx.globalAlpha = Math.min(1, life.p * 2);
      ctx.lineWidth = u * 0.3;
      ctx.strokeStyle = color;
      for (const [x, y] of O) { ctx.beginPath(); ctx.arc(x, y, u * 0.9, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = color;
      ctx.globalAlpha = life.p > 0.8 ? 1 : 0;
      for (const [x, y] of I) { ctx.beginPath(); ctx.arc(x, y, u * 0.8, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    });
  }
}

/** Text color name for palette entry `c`, for the panel line that names the muscle. */
export const textColor = (c) => PALETTE[c % PALETTE.length][1];

/** Where the muscle panel sits: right of the figure pair. */
export const PANEL = (s) => ({ x: s.cx + s.safe.w * 0.14, width: 0.34 });

/**
 * A muscle scene: the figure pair, each group of muscles drawn on its cue, and a panel
 * naming each group in its color with a short action line. `rows` is
 * [[ids, cue, name, action]...]; `earlier` lists muscles already shown, drawn faint.
 */
export function muscleScene(s, title, rows, { earlier = [], sub = null } = {}) {
  s.camera([]);
  const F = figurePair(s);
  for (const id of earlier) muscle(s, F, id, -1, 4, { alpha: 0.18 });
  const lines = [];
  rows.forEach(([ids, cue, name, action], c) => {
    for (const id of ids) muscle(s, F, id, cue, c);
    lines.push([name, cue, ids.length ? textColor(c) : 'ink']);
    if (action) lines.push([action, cue, 'muted']);
  });
  sidePanel(s, title, lines, { sub, ...PANEL(s) });
}

/** The origin and insertion key, under the panel. */
export function key(s, at) {
  const u = unit(s);
  const { x } = PANEL(s);
  s.draw({ x: x + u * 1, y: s.safe.bottom - u * 10, at }, (ctx) => { ctx.lineWidth = u * 0.3; ctx.strokeStyle = '#1c1a17'; ctx.beginPath(); ctx.arc(0, 0, u * 0.9, 0, Math.PI * 2); ctx.stroke(); });
  s.text('origin', { x: x + u * 3.5, y: s.safe.bottom - u * 10, size: u * 3.4, align: 'left', at });
  s.draw({ x: x + u * 19, y: s.safe.bottom - u * 10, at }, (ctx) => { ctx.fillStyle = '#1c1a17'; ctx.beginPath(); ctx.arc(0, 0, u * 0.8, 0, Math.PI * 2); ctx.fill(); });
  s.text('insertion', { x: x + u * 21.5, y: s.safe.bottom - u * 10, size: u * 3.4, align: 'left', at });
}

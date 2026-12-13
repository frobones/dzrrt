// Text-led scenes for the Standards of Practice and History episodes: a title, an ink
// accent on the left, and lines that appear on their cues.
import { CINNABAR, brush, enso, unit, heading } from './ink.js';

/**
 * A card scene: `title` (static unless `titleAt` is given), an ensō on the left drawn at
 * `markAt`, and `rows` of [text, cue, color?] down the right. Rows after the seventh
 * should be split into another scene.
 */
export function card(s, title, rows, { titleAt = -1, markAt = -1, sub = null } = {}) {
  const u = unit(s);
  s.camera([]);
  heading(s, title, titleAt);
  if (sub) s.text(sub, { y: s.safe.top + u * 16, size: u * 3.6, color: 'muted', at: titleAt });
  const mx = s.cx - s.safe.w * 0.34, my = s.cy + u * 6;
  s.draw({ x: mx, y: my, at: markAt, ...(markAt === -1 ? {} : { dur: 1.4 }), box: { x: 0, y: 0, w: u * 30, h: u * 30, round: true } }, (ctx, life) => enso(ctx, u * 12, life.p, { w: u * 2.2 }));
  const x = s.cx - s.safe.w * 0.14;
  rows.forEach(([str, cue, color], i) => {
    const y = s.safe.top + u * (28 + i * 9.5);
    s.draw({ x: x - u * 3, y, at: cue, dur: 0.5 }, (ctx, life) => brush(ctx, [[-u * 1.2, 0], [-u * 1.2 + u * 1.6 * life.p, 0]], { w: u * 0.8, color: color === 'red' ? CINNABAR : '#1c1a17', alpha: 0.8, seed: 3 + i }));
    s.text(str, { x, y, size: u * 4.4, align: 'left', color: color || 'ink', at: cue, maxWidth: s.safe.w * 0.6 });
  });
}

/**
 * A timeline across the frame: `events` of [year, label, cue], spaced by year between
 * `from` and `to`. Labels alternate above and below the line so neighbours don't touch.
 */
export function timeline(s, events, from, to, { y = null, at = -1 } = {}) {
  const u = unit(s);
  const ly = y ?? s.safe.bottom - u * 18;
  const x0 = s.safe.left + u * 6, x1 = s.safe.right - u * 6;
  const X = (yr) => x0 + ((yr - from) / (to - from)) * (x1 - x0);
  s.draw({ at, ...(at === -1 ? {} : { dur: 1 }) }, (ctx, life) => brush(ctx, [[x0, ly], [x0 + (x1 - x0) * life.p, ly]], { w: u * 0.5, alpha: 0.7, seed: 21 }));
  events.forEach(([yr, label, cue], i) => {
    const x = X(yr), up = i % 2 === 0;
    s.draw({ x, y: ly, at: cue, dur: 0.6 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = life.p; ctx.fillStyle = CINNABAR; ctx.beginPath(); ctx.arc(0, 0, u * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
    s.text(String(yr), { x, y: ly + (up ? -u * 4 : u * 4), size: u * 3.4, color: 'red', at: cue });
    s.text(label, { x, y: ly + (up ? -u * 9 : u * 9), size: u * 3.2, color: 'muted', at: cue, maxWidth: u * 30 });
  });
}

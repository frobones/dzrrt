// Scenes for "The Channel System": one function per scene in script.md.
// The look is ink-wash (../_shared/look.json); the helpers come from ../_shared/ink.js and the
// channel paths from the study site (docs/js/data/channels.js), both copied into lib/ by
// tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, brush, enso, bloom, unit, inkBody, heading } from './lib/ink.js';
import { CHANNELS } from './lib/channels.js';

/** Phase ink colors, and text colors where the ink is too light for words. */
const HEX = { wood: '#3f6e4f', fire: '#a8322a', earth: '#b08a2e', metal: '#8a8478', water: '#2f4f6b' };
const TEXT = { wood: 'green', fire: 'red', earth: '#866923', metal: 'gray', water: 'blue' };
const PRIMARY = ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'UB', 'KD', 'PC', 'SJ', 'GB', 'LV'];

/** The six layers, surface to depth, with their Qi level (Handbook 3.26, Figure 6). */
const LAYERS = [
  { name: 'Cutaneous', level: 'Wei', cue: '#cut' },
  { name: 'Myofascial (sinew)', level: 'Wei', cue: '#sinew' },
  { name: 'Luo (connecting)', level: 'Wei', cue: '#luo' },
  { name: 'Primary', level: 'Ying', cue: '#primary' },
  { name: 'Divergent', level: 'Wei and Yuan', cue: '#div' },
  { name: 'Extraordinary', level: 'Yuan', cue: '#extra' },
];

// ---------- The body figure ----------

/** The whole site figure (300 x 640), head to feet in the safe area, with its midline at `x`. */
function fig(s, x) {
  const K = (s.safe.h * 0.97) / 640;
  const fy = s.safe.top + 320 * K;
  return { K, x, y: fy, at: (gx, gy) => [x + (gx - 150) * K, fy + (gy - 320) * K] };
}

function body(s, F, at = -1) {
  s.draw({ x: F.x, y: F.y, at, ...(at === -1 ? {} : { dur: 1.6 }) }, (ctx, life) => inkBody(ctx, F.K * 640, life.p, { wash: 0.06 }));
}

/** A channel's path in one view as figure points, one list per side (Du and Ren have one). */
function channelLines(F, key, view = 'front', reverse = false) {
  const pts = CHANNELS[key].paths[view];
  if (!pts) return [];
  const mid = pts.every(([dx]) => dx === 0);
  const sides = mid ? [1] : [-1, 1];
  return sides.map((side) => {
    const line = pts.map(([dx, y]) => F.at(150 + side * dx, y));
    return reverse ? line.reverse() : line;
  });
}

/** Draw channels on a figure, each flowing in along its path. */
function drawChannels(s, F, keys, { view = 'front', at = -1, dur = 2, alpha = 0.85, w = 0.45, sinew = false } = {}) {
  const u = unit(s);
  keys.forEach((k, i) => {
    const c = CHANNELS[k];
    const reverse = sinew && c.sinewReverse;
    for (const [j, line] of channelLines(F, k, view, reverse).entries()) {
      s.draw({ at, ...(at === -1 ? {} : { dur }) }, (ctx, life) => {
        brush(ctx, line, { p: life.p, w: u * w * (sinew ? 2.6 : 1), color: HEX[c.el], alpha: sinew ? alpha * 0.45 : alpha, dry: 0.1, seed: 10 + i * 3 + j });
      });
    }
  });
}

/** Left-aligned lines of text in the right half, each on its cue. */
function panel(s, title, lines, { sub = null, at = 0, x = null } = {}) {
  const u = unit(s);
  const px = x ?? s.cx - s.safe.w * 0.02;
  if (title) s.text(title, { x: px, y: s.safe.top + u * 8, size: u * 8, font: 'display', align: 'left', at });
  if (sub) s.text(sub, { x: px, y: s.safe.top + u * 17, size: u * 3.8, color: 'muted', align: 'left', at });
  lines.forEach(([str, cue, color], i) => {
    s.text(str, { x: px, y: s.safe.top + u * (31 + i * 10), size: u * 4.4, align: 'left', color: color || 'ink', at: cue, maxWidth: s.safe.w * 0.56 });
  });
}

// ---------- The layer stack ----------

/** The six layers as bands of deepening ink, surface at the top. */
function stack(s, { x, w, top, h, at = (L) => L.cue, hi = null, labels = true }) {
  const u = unit(s);
  LAYERS.forEach((L, i) => {
    const y = top + i * h;
    const when = typeof at === 'function' ? at(L, i) : at;
    const lit = hi === null || hi.includes(i);
    s.draw({ at: when, ...(when === -1 ? {} : { dur: 0.9 }) }, (ctx, life) => {
      ctx.save();
      ctx.globalAlpha = (lit ? 0.07 + i * 0.07 : 0.04) * Math.min(1, life.p * 1.5);
      ctx.fillStyle = i === 3 ? CINNABAR : INK;
      ctx.fillRect(x - w / 2, y, w * Math.min(1, life.p * 1.2), h - u * 0.8);
      ctx.restore();
    });
    if (labels) s.text(L.name, { x: x - w / 2 + u * 4, y: y + h / 2, size: u * 4.4, font: 'display', align: 'left', color: lit ? (i === 3 ? 'red' : 'ink') : 'muted', at: when });
  });
}

/** A bracket beside rows `from`..`to` of a stack, with a label. */
function bracket(s, { x, top, h, from, to, label, at, color = 'ink' }) {
  const u = unit(s);
  const y0 = top + from * h + u, y1 = top + (to + 1) * h - u * 1.8;
  s.draw({ at, dur: 0.8 }, (ctx, life) => {
    brush(ctx, [[x, y0], [x + u * 2, y0], [x + u * 2, y1], [x, y1]], { p: life.p, w: u * 0.4, color: color === 'red' ? CINNABAR : INK, seed: 40 + from });
  });
  s.text(label, { x: x + u * 5, y: (y0 + y1) / 2, size: u * 4.2, align: 'left', color, at });
}

export default {
  // ---------- What channels do ----------
  opening(s) {
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F, 0);
    drawChannels(s, F, ['LU', 'PC', 'HT', 'ST', 'SP', 'LV', 'KD', 'REN'], { at: '#net', dur: 3 });
    drawChannels(s, F, ['LI', 'SJ', 'GB'], { at: '#weave', dur: 2.4 });
    panel(s, 'The channels', [['carry Qi and Blood', '#net'], ['one woven network', '#weave'], ['move Qi and nourishment', '#jobs'], ['link inside and outside, connect the organs', '#jobs'], ['take in signals from the world', '#jobs']]);
  },

  'opening-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F);
    drawChannels(s, F, ['LU', 'PC', 'HT', 'ST', 'SP', 'LV', 'KD', 'REN', 'LI', 'SJ', 'GB'], { alpha: 0.35 });
    const [ox, oy] = F.at(150, 250);
    s.draw({ x: ox, y: oy, at: '#surface', dur: 1.4 }, (ctx, life) => bloom(ctx, 0, 0, u * 9, life.p, INK, { alpha: 0.35, rings: 4 }));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      s.draw({ x: ox, y: oy, at: '#defense', dur: 0.8 + i * 0.1 }, (ctx, life) => {
        const r0 = u * 30, r1 = u * 30 - u * 8 * life.p;
        brush(ctx, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]], { w: u * 0.6, color: CINNABAR, seed: 30 + i });
        enso(ctx, u * 22, life.p, { w: u * 0.5, start: 1 });
      });
    }
    panel(s, 'A line of defense', [['cover the outside of the body', '#surface'], ['connect with the organs inside', '#surface'], ['disease must pass through them', '#defense', 'red']]);
  },

  // ---------- Six layers ----------
  layers(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Surface to depth', '#six');
    const top = s.safe.top + u * 18, h = u * 11.5;
    stack(s, { x: s.cx, w: s.safe.w * 0.6, top, h });
    s.text('surface', { x: s.cx + s.safe.w * 0.34, y: top + u * 4, size: u * 3.8, color: 'muted', at: '#cut' });
    s.text('deepest', { x: s.cx + s.safe.w * 0.34, y: top + 5 * h + u * 5, size: u * 3.8, color: 'muted', at: '#extra' });
  },

  'layers-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Surface to depth', -1);
    const top = s.safe.top + u * 18, h = u * 11.5, x = s.cx - s.safe.w * 0.1, w = s.safe.w * 0.5;
    stack(s, { x, w, top, h, at: -1 });
    const bx = x + w / 2 + u * 3;
    bracket(s, { x: bx, top, h, from: 0, to: 2, label: 'Wei: protective', at: '#wei' });
    bracket(s, { x: bx, top, h, from: 3, to: 3, label: 'Ying: nourishing', at: '#ying', color: 'red' });
    s.text('Wei and Yuan', { x: bx + u * 5, y: top + 4.5 * h - u * 0.4, size: u * 4.2, align: 'left', color: 'muted', at: '#yuan' });
    bracket(s, { x: bx, top, h, from: 5, to: 5, label: 'Yuan: original', at: '#yuan' });
  },

  // ---------- Cutaneous and myofascial ----------
  cutaneous(s) {
    const u = unit(s);
    s.camera([]);
    const top = s.safe.top + u * 20, h = u * 11.5;
    stack(s, { x: s.cx - s.safe.w * 0.22, w: s.safe.w * 0.42, top, h, at: 0, hi: [0, 1] });
    panel(s, 'The outer layers', [['Cutaneous: the skin itself', '#skin'], ['fed by Qi and Blood', '#skin'], ['Myofascial: muscles, tendons,', '#sinew'], ['ligaments along a channel', '#sinew']], { x: s.cx + s.safe.w * 0.05 });
  },

  sinew(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F);
    drawChannels(s, F, ['LU', 'ST', 'SP', 'UB'], { at: '#digits', dur: 3, sinew: true, alpha: 1 });
    for (const [gx, gy] of [[61, 398], [79, 270], [104, 150], [118, 438], [122, 590]]) {
      for (const side of [-1, 1]) {
        const [x, y] = F.at(150 + side * (150 - gx), gy);
        s.draw({ x, y, at: '#joints', dur: 0.8 }, (ctx, life) => enso(ctx, u * 2.6, life.p, { w: u * 0.35, color: CINNABAR }));
      }
    }
    panel(s, 'Myofascial channels', [['start at a finger or toe', '#digits'], ['run toward the trunk', '#digits'], ['bind to the joints', '#joints', 'red'], ['end on the trunk or head', '#joints'], ['no points · no organ link', '#nopoints']]);
  },

  'sinew-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'What the sinew channels do');
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22, y = s.safe.top + u * 26;
    s.text('Function', { x: lx, y, size: u * 5.5, font: 'display', at: '#function' });
    ['bind the bones, move the joints', 'carry protective Wei Qi', 'nourish muscles and tendons', 'sense the world outside'].forEach((t, i) => {
      s.text(t, { x: lx, y: y + u * (12 + i * 9), size: u * 4.4, at: '#function' });
    });
    s.text('When they suffer', { x: rx, y, size: u * 5.5, font: 'display', color: 'red', at: '#disease' });
    ['strains', 'cramps and spasms', 'wasting (atrophy)'].forEach((t, i) => {
      s.text(t, { x: rx, y: y + u * (12 + i * 9), size: u * 4.4, at: '#disease' });
    });
  },

  'sinew-3'(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F);
    drawChannels(s, F, ['ST', 'UB', 'GB'], { at: '#footyang', dur: 2.2, sinew: true, alpha: 1 });
    drawChannels(s, F, ['SP', 'KD', 'LV'], { at: '#footyin', dur: 2.2, sinew: true, alpha: 1 });
    drawChannels(s, F, ['LI', 'SI', 'SJ'], { at: '#handyang', dur: 2.2, sinew: true, alpha: 1 });
    drawChannels(s, F, ['LU', 'HT', 'PC'], { at: '#handyin', dur: 2.2, sinew: true, alpha: 1 });
    panel(s, 'Where they end', [['foot Yang: up to the cheek', '#footyang'], ['foot Yin: up to the genitals', '#footyin'], ['hand Yang: to the forehead', '#handyang'], ['hand Yin: into the chest', '#handyin']], { sub: 'twelve channels, four groups of three' });
  },

  // ---------- Luo ----------
  luo(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Luo: the connecting channels');
    const x0 = s.cx - s.safe.w * 0.36, x1 = s.cx + s.safe.w * 0.36, yy = s.cy - u * 10, ya = s.cy + u * 14;
    s.draw({ at: 0, dur: 1.6 }, (ctx, life) => {
      brush(ctx, [[x0, yy], [x1, yy]], { p: life.p, w: u * 0.9, color: HEX.metal, seed: 1 });
      brush(ctx, [[x0, ya], [x1, ya]], { p: life.p, w: u * 0.9, color: INK, seed: 2 });
    });
    s.text('Yin channel', { x: x0, y: yy - u * 5, size: u * 4, color: 'muted', align: 'left', at: 0 });
    s.text('Yang channel', { x: x0, y: ya + u * 6, size: u * 4, color: 'muted', align: 'left', at: 0 });
    s.draw({ at: '#luo', dur: 1.4 }, (ctx, life) => {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.05) pts.push([s.cx - u * 4 + t * u * 8 + Math.sin(t * 6) * u, yy + (ya - yy) * t]);
      brush(ctx, pts, { p: life.p, w: u * 0.7, color: CINNABAR, seed: 3 });
    });
    s.text('branches across', { x: s.cx + u * 10, y: s.cy + u, size: u * 4.2, color: 'red', align: 'left', at: '#luo' });
    s.text('links each Yin–Yang pair · inside to outside', { y: s.safe.bottom - u * 16, size: u * 4.2, at: '#pairs' });
    s.text('can be seen · hold pathogens · store excess emotion', { y: s.safe.bottom - u * 6, size: u * 4.2, at: '#hold' });
  },

  'luo-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Reading a Luo by its color');
    const xs = s.row(4, { width: s.safe.w * 0.72 });
    const cols = [['Blue', 'cold', '#3c5f8f', 'blue', '#blue'], ['Green', 'deficient Qi', '#3f6e4f', 'green', '#green'], ['Red', 'heat', CINNABAR, 'red', '#red'], ['Black', 'long, chronic', INK, 'ink', '#black']];
    cols.forEach(([name, means, hex, tc, cue], i) => {
      const y = s.cy - u * 6;
      s.draw({ x: xs[i], y, at: cue, dur: 1, box: { x: 0, y: 0, w: u * 18, h: u * 18, round: true } }, (ctx, life) => bloom(ctx, 0, 0, u * 7, life.p, hex, { alpha: 0.5, rings: 4 }));
      s.text(name, { x: xs[i], y: y + u * 13, size: u * 5, font: 'display', color: tc, at: cue });
      s.text(means, { x: xs[i], y: y + u * 20, size: u * 4, at: cue });
    });
    s.text('one for each of the 12 channels, Ren and Du, plus the Spleen’s great Luo', { y: s.safe.bottom - u * 4, size: u * 4, color: 'muted', at: '#count' });
  },

  // ---------- Primary ----------
  primary(s) {
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F);
    drawChannels(s, F, ['LU', 'LI', 'ST', 'SP', 'HT', 'PC', 'KD', 'LV', 'GB', 'SJ'], { at: '#twelve', dur: 3 });
    panel(s, 'Primary channels', [['twelve, each named for an organ', '#twelve'], ['six Yin–Yang pairs, like the organs', '#pairs'], ['mirrored on both sides', '#pairs'], ['cannot be seen', '#hidden'], ['carry Qi, Blood and Ying Qi', '#carry']]);
  },

  'primary-2'(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx - s.safe.w * 0.26, y = s.cy + u * 4, h = u * 55;
    s.draw({ x, y, at: '#raise', dur: 1.6 }, (ctx, life) => {
      const p = life.p;
      ctx.save(); ctx.globalAlpha = Math.min(1, p * 2);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -h * 0.42, h * 0.07, 0, TAU); ctx.fill(); ctx.restore();
      brush(ctx, [[0, -h * 0.34], [0, h * 0.12]], { p, w: u * 1.4, seed: 1 });
      brush(ctx, [[0, h * 0.12], [-h * 0.12, h * 0.5]], { p, w: u * 1.3, seed: 2 });
      brush(ctx, [[0, h * 0.12], [h * 0.12, h * 0.5]], { p, w: u * 1.3, seed: 3 });
      brush(ctx, [[0, -h * 0.28], [-h * 0.14, -h * 0.5], [-h * 0.18, -h * 0.66]], { p, w: u * 1.2, seed: 4 });
      brush(ctx, [[0, -h * 0.28], [h * 0.14, -h * 0.5], [h * 0.18, -h * 0.66]], { p, w: u * 1.2, seed: 5 });
    });
    const arrow = (cx, up, color, at, seed) => s.draw({ at, dur: 1.4 }, (ctx, life) => {
      const y0 = up ? y + h * 0.5 : y - h * 0.62, y1 = up ? y - h * 0.62 : y + h * 0.5;
      const yt = y0 + (y1 - y0) * life.p;
      brush(ctx, [[cx, y0], [cx, yt]], { w: u * 0.8, color, seed });
      if (life.p > 0.95) {
        const d = up ? u * 3 : -u * 3;
        brush(ctx, [[cx - u * 2.5, y1 + d], [cx, y1], [cx + u * 2.5, y1 + d]], { w: u * 0.8, color, seed: seed + 1 });
      }
    });
    arrow(x - h * 0.36, true, HEX.water, '#yin', 20);
    arrow(x + h * 0.36, false, CINNABAR, '#yang', 30);
    s.text('heaven', { x, y: y - h * 0.78, size: u * 4, color: 'muted', at: '#raise' });
    s.text('earth', { x, y: y + h * 0.62, size: u * 4, color: 'muted', at: '#raise' });
    panel(s, 'Points and flow', [['points sit on the primary channels', '#points'], ['and on Du and Ren', '#points'], ['Yin flows up, earth to heaven', '#yin', 'blue'], ['Yang flows down, heaven to earth', '#yang', 'red']], { sub: 'hands raised above the head' });
  },

  clock(s) { clockScene(s, false); },
  'clock-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Arms and legs');
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22, y = s.safe.top + u * 26;
    s.text('Arms', { x: lx, y, size: u * 6, font: 'display', at: '#arm' });
    s.text('Yin: body → fingers', { x: lx, y: y + u * 13, size: u * 4.6, color: 'blue', at: '#arm' });
    s.text('Yang: fingers → body', { x: lx, y: y + u * 22, size: u * 4.6, color: 'red', at: '#arm' });
    s.text('Legs', { x: rx, y, size: u * 6, font: 'display', at: '#leg' });
    s.text('Yang: body → toes', { x: rx, y: y + u * 13, size: u * 4.6, color: 'red', at: '#leg' });
    s.text('Yin: toes → body', { x: rx, y: y + u * 22, size: u * 4.6, color: 'blue', at: '#leg' });
    s.text('Lung → Large Intestine → Stomach → Spleen → …', { y: s.safe.bottom - u * 6, size: u * 4.2, color: 'muted', at: '#pattern' });
  },

  // ---------- Divergent ----------
  divergent(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Divergent channels');
    const top = s.safe.top + u * 20, h = u * 11.5, x = s.cx - s.safe.w * 0.2, w = s.safe.w * 0.42;
    stack(s, { x, w, top, h, at: 0, hi: [3, 4] });
    s.draw({ at: '#branch', dur: 1.8 }, (ctx, life) => {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.04) pts.push([x + w * 0.25 + Math.sin(t * 4) * u * 3, top + 3.5 * h + t * 2.6 * h]);
      brush(ctx, pts, { p: life.p, w: u * 0.8, color: CINNABAR, seed: 5 });
    });
    s.draw({ x: x + w * 0.25, y: top + 6.1 * h, at: '#connect', dur: 1 }, (ctx, life) => bloom(ctx, 0, 0, u * 4, life.p, INK, { alpha: 0.5, rings: 3 }));
    panel(s, null, [['branch from the primary channels', '#branch'], ['run through the major joints', '#branch'], ['join each channel to its organ', '#connect'], ['link surface and depth', '#connect'], ['no points · draw pathogens away', '#divert', 'red']], { x: s.cx + s.safe.w * 0.06 });
  },

  // ---------- Extraordinary ----------
  extra(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Eight extraordinary vessels');
    const y = s.cy + u * 4, x0 = s.cx - s.safe.w * 0.38, x1 = s.cx + s.safe.w * 0.02;
    s.draw({ at: '#deep', dur: 1.6 }, (ctx, life) => {
      for (let i = 0; i < 3; i++) brush(ctx, [[x0, y - u * 16 + i * u * 8], [x1, y - u * 16 + i * u * 8]], { p: life.p, w: u * 0.7, color: HEX.water, alpha: 0.7, seed: 50 + i });
    });
    const px = s.cx + s.safe.w * 0.22;
    s.draw({ x: px, y: y + u * 4, at: '#reservoir', dur: 1.6, box: { x: 0, y: 0, w: u * 40, h: u * 26, round: true } }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = 0.25 * life.p; ctx.fillStyle = HEX.water;
      ctx.beginPath(); ctx.ellipse(0, 0, u * 18, u * 10, 0, 0, TAU); ctx.fill(); ctx.restore();
      const rim = [];
      for (let a = 0; a <= Math.PI + 0.001; a += 0.1) rim.push([Math.cos(a) * u * 18, Math.sin(a) * u * 10]);
      brush(ctx, rim, { p: life.p, w: u * 0.8, seed: 60 });
    });
    s.draw({ at: '#overflow', dur: 1.4 }, (ctx, life) => brush(ctx, [[x1, y], [x1 + (px - u * 18 - x1) * life.p, y + u * 4 * life.p]], { w: u * 0.8, color: CINNABAR, seed: 70 }));
    s.text('primary channels', { x: (x0 + x1) / 2, y: y - u * 24, size: u * 4, color: 'muted', at: '#deep' });
    s.text('reservoir', { x: px, y: y + u * 20, size: u * 4.4, font: 'display', at: '#reservoir' });
    s.text('carry Yuan Qi · tied to the Kidneys and Jing', { y: s.safe.bottom - u * 14, size: u * 4.2, at: '#deep' });
    s.text('absorb the overflow, give it back when low', { y: s.safe.bottom - u * 5, size: u * 4.2, color: 'red', at: '#overflow' });
  },

  'extra-2'(s) {
    const u = unit(s);
    s.camera([]);
    const Ff = fig(s, s.cx - s.safe.w * 0.36), Fb = fig(s, s.cx - s.safe.w * 0.1);
    body(s, Ff, 0); body(s, Fb, 0);
    drawChannels(s, Ff, ['REN'], { at: '#ren', dur: 2, w: 0.8 });
    drawChannels(s, Fb, ['DU'], { view: 'back', at: '#du', dur: 2, w: 0.8 });
    s.text('front', { x: Ff.at(222, 40)[0], y: Ff.at(222, 40)[1], size: u * 3.6, color: 'muted', at: 0 });
    s.text('back', { x: Fb.at(222, 40)[0], y: Fb.at(222, 40)[1], size: u * 3.6, color: 'muted', at: 0 });
    panel(s, 'Ren and Du', [['only these two have their own points', '#points'], ['Ren: sea of Yin, up the front', '#ren', 'blue'], ['Du: sea of Yang, up the back', '#du', 'red'], ['the other six share primary points', '#others'], ['used for chronic disease', '#chronic']], { x: s.cx + s.safe.w * 0.06 });
  },

  'extra-3'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The other six');
    const rows = [['Chong', 'penetrating · sea of Blood, sea of the channels', '#names'], ['Dai', 'belt · circles the waist', '#dai'], ['Yin and Yang Wei', 'linking vessels', '#wei'], ['Yin and Yang Qiao', 'stepping, or bridge, vessels', '#qiao']];
    rows.forEach(([n, d, cue], i) => {
      const y = s.safe.top + u * (28 + i * 15);
      s.text(n, { x: s.cx - s.safe.w * 0.3, y, size: u * 5.4, font: 'display', align: 'left', at: cue });
      s.text(d, { x: s.cx - s.safe.w * 0.06, y, size: u * 4.4, align: 'left', at: cue, maxWidth: s.safe.w * 0.5 });
    });
    s.text('Handbook 3.63 says Wei where 3.35 says Qiao for the stepping vessels; Qiao is right', { y: s.safe.bottom - u * 3, size: u * 3.4, color: 'muted', at: '#qiao' });
  },

  // ---------- How disease moves inward ----------
  progression(s) { progressionScene(s, false); },
  'progression-2'(s) { progressionScene(s, true); },

  // ---------- The ocean ----------
  ocean(s) { oceanScene(s, false); },
  'ocean-2'(s) { oceanScene(s, true); },

  // ---------- Back to the table ----------
  table(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'What the hands reach');
    const top = s.safe.top + u * 18, h = u * 11.5, x = s.cx - s.safe.w * 0.14, w = s.safe.w * 0.46;
    stack(s, { x, w, top, h, at: 0 });
    const bx = x + w / 2 + u * 3;
    bracket(s, { x: bx, top, h, from: 0, to: 2, label: 'massaged directly', at: '#sinew', color: 'red' });
    bracket(s, { x: bx, top, h, from: 3, to: 3, label: 'reached at the points', at: '#points' });
    bracket(s, { x: bx, top, h, from: 4, to: 5, label: 'affected through the points', at: '#deep' });
  },

  'table-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    body(s, F, 0);
    drawChannels(s, F, PRIMARY, { at: '#dzrrt', dur: 3, sinew: true, alpha: 0.9 });
    panel(s, 'Restorative Therapy', [['works mainly on the myofascial channels', '#dzrrt'], ['head to toe, medial to lateral', '#moves'], ['smooths the channels', '#moves'], ['moves the Qi, improves circulation', '#moves']]);
    s.text('A traditional framework for the work. It does not replace medical care.', { x: s.cx - s.safe.w * 0.02, y: s.safe.bottom - u * 4, size: u * 3.6, color: 'muted', align: 'left', at: '#care', maxWidth: s.safe.w * 0.5 });
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    const top = s.safe.top + u * 18, h = u * 11.5;
    stack(s, { x: s.cx - s.safe.w * 0.22, w: s.safe.w * 0.4, top, h, at: '#order' });
    panel(s, null, [['sinew: digits to trunk, no points', '#sinew'], ['primary: the points, a 24-hour circuit', '#primary', 'red'], ['disease moves surface to depth', '#inward']], { x: s.cx + s.safe.w * 0.06 });
  },

  closing(s) {
    const u = unit(s);
    s.camera([]);
    const Ff = fig(s, s.cx - s.safe.w * 0.36), Fb = fig(s, s.cx - s.safe.w * 0.1);
    body(s, Ff, 0); body(s, Fb, 0);
    drawChannels(s, Ff, [...PRIMARY, 'REN'], { at: '#exam', dur: 3 });
    drawChannels(s, Fb, [...PRIMARY, 'DU'], { view: 'back', at: '#exam', dur: 3 });
    panel(s, 'Fourteen to trace', [['the twelve primary channels', '#exam'], ['plus Du and Ren', '#exam'], ['drawn one by one in the next videos', '#next']], { x: s.cx + s.safe.w * 0.06 });
    s.text('Study site: the Atlas and Depth tabs', { x: s.cx + s.safe.w * 0.06, y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', align: 'left', at: '#site' });
  },
};

/** The 24-hour circuit: twelve channels around a ring, two hours each, from Lung at 3 am. */
function clockScene(s) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'The daily circuit');
  const order = ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'UB', 'KD', 'PC', 'SJ', 'GB', 'LV'];
  const cx = s.cx - s.safe.w * 0.16, cy = s.cy + u * 6, r = u * 27;
  const fmt = (h) => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
  s.draw({ x: cx, y: cy, at: '#circuit', dur: 2 }, (ctx, life) => enso(ctx, r, life.p, { w: u * 0.6, start: -Math.PI / 2 }));
  order.forEach((k, i) => {
    const a = -Math.PI / 2 + (i / 12) * TAU;
    const c = CHANNELS[k];
    const at = i === 0 ? '#lung' : i === 11 ? '#liver' : '#steps';
    s.text(k, { x: cx + Math.cos(a) * (r + u * 7), y: cy + Math.sin(a) * (r + u * 7), size: u * 4.2, font: 'display', color: TEXT[c.el], at });
    s.text(fmt(c.time[0]), { x: cx + Math.cos(a) * (r - u * 7), y: cy + Math.sin(a) * (r - u * 7), size: u * 2.9, color: 'muted', at });
  });
  s.draw({ x: cx, y: cy, at: '#steps', dur: 4 }, (ctx, life) => {
    const a = -Math.PI / 2 + life.p * (11 / 12) * TAU;
    bloom(ctx, Math.cos(a) * r, Math.sin(a) * r, u * 2.4, 1, CINNABAR, { alpha: 0.9, rings: 2 });
  });
  const px = s.cx + s.safe.w * 0.14;
  panel(s, null, [['Lung at 3 am', '#lung', 'gray'], ['a new channel every two hours', '#steps'], ['Liver at 1 am, then again', '#liver', 'green']], { x: px });
}

/** Concentric layers with disease moving inward, or stopped and turned back. */
function progressionScene(s, back) {
  const u = unit(s);
  s.camera([]);
  heading(s, back ? 'Caught early' : 'How disease moves', back ? -1 : 0);
  const cx = s.cx - s.safe.w * 0.18, cy = s.cy + u * 6, R = u * 32;
  for (let i = 0; i < 6; i++) {
    const r = R * (1 - i * 0.15);
    s.draw({ x: cx, y: cy, at: back ? -1 : '#surface', ...(back ? {} : { dur: 0.6 + i * 0.2 }) }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = 0.06 * life.p; ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    });
  }
  s.draw({ x: cx, y: cy, at: back ? -1 : '#surface', ...(back ? {} : { dur: 1 }) }, (ctx, life) => bloom(ctx, 0, 0, u * 5, life.p, INK, { alpha: 0.6, rings: 3 }));
  s.text('organs', { x: cx, y: cy + u * 9, size: u * 3.6, color: 'muted', at: back ? -1 : '#surface' });
  if (!back) {
    s.draw({ x: cx, y: cy, at: '#inward', dur: 3 }, (ctx, life) => {
      const d = R * 1.15 * (1 - life.p * 0.85);
      bloom(ctx, -d * 0.7, -d * 0.7, u * 2.6, 1, CINNABAR, { alpha: 0.9, rings: 2 });
    });
    panel(s, null, [['starts at the surface', '#inward'], ['moves inward to the organs', '#inward', 'red'], ['never begins deep', '#never'], ['always passes the outer layers first', '#never']], { x: s.cx + s.safe.w * 0.1 });
  } else {
    s.draw({ x: cx, y: cy, at: '#early', dur: 2.4 }, (ctx, life) => {
      const t = life.p < 0.5 ? life.p * 2 : 2 - life.p * 2;
      const d = R * (1.15 - t * 0.45);
      bloom(ctx, -d * 0.7, -d * 0.7, u * 2.6, 1, CINNABAR, { alpha: 0.9, rings: 2 });
    });
    panel(s, null, [['treated early, it stops in the channels', '#early', 'red'], ['and turns back', '#early'], ['found by examining the channels', '#detect']], { x: s.cx + s.safe.w * 0.1 });
  }
}

/** The class slides' ocean: shallow at the hands and feet, deep at the trunk, rising at the face. */
function oceanScene(s, points) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'A channel like the ocean', points ? -1 : 0);
  const x0 = s.cx - s.safe.w * 0.42, x1 = s.cx + s.safe.w * 0.42, y0 = s.cy - u * 10;
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const depth = (t) => u * (3 + 27 * ss(0.1, 0.32, t) * ss(0.08, 0.3, 1 - t));
  const floor = [];
  for (let t = 0; t <= 1.0001; t += 0.02) floor.push([x0 + (x1 - x0) * t, y0 + depth(t)]);
  s.draw({ at: points ? -1 : '#ocean', ...(points ? {} : { dur: 2 }) }, (ctx, life) => {
    ctx.save(); ctx.globalAlpha = 0.18 * Math.min(1, life.p * 1.4); ctx.fillStyle = HEX.water;
    ctx.beginPath(); ctx.moveTo(x0, y0); floor.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(x1, y0); ctx.fill(); ctx.restore();
    brush(ctx, floor, { p: life.p, w: u * 0.7, color: HEX.water, seed: 80 });
    brush(ctx, [[x0, y0], [x1, y0]], { p: life.p, w: u * 0.4, color: HEX.water, alpha: 0.6, seed: 81 });
  });
  const labels = [[0.06, 'hands and feet', '#shallow'], [0.3, 'elbows and knees', '#deepen'], [0.55, 'trunk and organs', '#depths'], [0.9, 'face or chest', '#rise']];
  labels.forEach(([t, str, cue]) => s.text(str, { x: x0 + (x1 - x0) * t, y: y0 - u * 6, size: u * 4, at: points ? -1 : cue }));
  if (!points) return;
  const xs = x0 + (x1 - x0) * 0.05, xd = x0 + (x1 - x0) * 0.45;
  s.draw({ x: xs, y: y0, at: '#ripple', dur: 2.4 }, (ctx, life) => {
    bloom(ctx, 0, 0, u * 2.2, 1, CINNABAR, { alpha: 0.9, rings: 2 });
    for (let i = 0; i < 3; i++) {
      const rr = u * (5 + i * 6) * life.p;
      ctx.save(); ctx.globalAlpha = 0.6 * (1 - life.p * 0.6); ctx.strokeStyle = CINNABAR; ctx.lineWidth = u * 0.3;
      ctx.beginPath(); ctx.ellipse(rr * 2, 0, rr, rr * 0.25, 0, Math.PI, TAU); ctx.stroke(); ctx.restore();
    }
  });
  s.draw({ x: xd, y: y0 + depth(0.4) - u * 4, at: '#st36', dur: 2.4 }, (ctx, life) => {
    bloom(ctx, 0, 0, u * 2.2, 1, CINNABAR, { alpha: 0.9, rings: 2 });
    brush(ctx, [[u * 3, 0], [u * 3 + u * 30 * life.p, u * 0.5]], { w: u * 0.5, color: CINNABAR, alpha: 0.7, seed: 90 });
  });
  s.text('LI 4, Hegu: shallows · face pain', { x: xs, y: s.safe.bottom - u * 12, size: u * 4.4, align: 'left', color: 'red', at: '#li4' });
  s.text('ST 36, Zu San Li: depths · digestion, Qi from food', { x: xs, y: s.safe.bottom - u * 3, size: u * 4.4, align: 'left', color: 'red', at: '#st36' });
}

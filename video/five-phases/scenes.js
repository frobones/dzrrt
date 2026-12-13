// Scenes for "The Five Phases": one function per scene in script.md.
// The look is ink-wash (../_shared/look.json); the brush, bloom and ensō helpers come from
// ../_shared/ink.js, copied into lib/ by tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, wob, brush, enso, bloom, taiji, unit, inkBody, heading } from './lib/ink.js';

// ---------- The phases and the wheel ----------

/**
 * Each phase: name, `color` for its text (Earth's yellow is too light for text, so its text is a
 * darker shade), `hex` for its ink on the canvas, and its table entries (Handbook 3.92).
 */
const PH = {
  wood: {
    name: 'Wood', color: 'green', hex: '#3f6e4f', traits: 'growing · flexible · rooted',
    one: [['Season', 'Spring', 'spring'], ['Direction', 'East', 'east'], ['Climate', 'Wind', 'wind'], ['Color', 'Green', 'green']],
    two: [['Organs, Yin · Yang', 'Liver · Gall Bladder', '#organs'], ['Opens into', 'Eyes', 'eyes'], ['Rules', 'Tendons', 'tendons'],
      ['Emotion', 'Anger', 'anger'], ['Voice', 'Shout', 'shout'], ['Taste', 'Sour', 'sour']],
  },
  fire: {
    name: 'Fire', color: 'red', hex: '#a8322a', traits: 'dry · hot · rising · moving',
    one: [['Season', 'Summer', 'summer'], ['Direction', 'South', 'south'], ['Climate', 'Heat', 'heat'], ['Color', 'Red', 'red']],
    two: [['Organs, Yin · Yang', 'Heart · Small Intestine', '#organs'], ['Opens into', 'Tongue', 'tongue'], ['Rules', 'Blood vessels', 'vessels'],
      ['Emotion', 'Joy', 'joy'], ['Voice', 'Laughter', 'laughter'], ['Taste', 'Bitter', 'bitter']],
  },
  earth: {
    name: 'Earth', color: '#866923', hex: '#b08a2e', traits: 'productive · fertile',
    one: [['Season', 'Late summer', 'late'], ['Direction', 'Center', 'center'], ['Climate', 'Damp', 'damp'], ['Color', 'Yellow', 'yellow']],
    two: [['Organs, Yin · Yang', 'Spleen · Stomach', '#organs'], ['Opens into', 'Mouth', 'mouth'], ['Rules', 'Muscles', 'muscles'],
      ['Emotion', 'Pensiveness', 'pensiveness'], ['Voice', 'Singing', 'singing'], ['Taste', 'Sweet', 'sweet']],
  },
  metal: {
    name: 'Metal', color: 'gray', hex: '#8a8478', traits: 'hard · cutting · conducting',
    one: [['Season', 'Autumn', 'autumn'], ['Direction', 'West', 'west'], ['Climate', 'Dryness', 'dryness'], ['Color', 'White', 'white']],
    two: [['Organs, Yin · Yang', 'Lung · Large Intestine', '#organs'], ['Opens into', 'Nose', 'nose'], ['Rules', 'Skin', 'skin'],
      ['Emotion', 'Grief', 'grief'], ['Voice', 'Weeping', 'weeping'], ['Taste', 'Pungent, spicy', 'pungent']],
  },
  water: {
    name: 'Water', color: 'blue', hex: '#2f4f6b', traits: 'wet · cool · sinking · flowing',
    one: [['Season', 'Winter', 'winter'], ['Direction', 'North', 'north'], ['Climate', 'Cold', 'cold'], ['Color', 'Black', 'black']],
    two: [['Organs, Yin · Yang', 'Kidney · Urinary Bladder', '#organs'], ['Opens into', 'Ears', 'ears'], ['Rules', 'Bones', 'bones'],
      ['Emotion', 'Fear', 'fear'], ['Voice', 'Groaning', 'groaning'], ['Taste', 'Salty', 'salty']],
  },
};

/** Clockwise from the top, as on the handbook's diagram (Handbook 3.38). */
const RING = ['fire', 'earth', 'metal', 'water', 'wood'];
/** The Sheng order: each phase feeds the next (Handbook 3.40). */
const SHENG = ['wood', 'fire', 'earth', 'metal', 'water'];
/** The Ko pairs, controller first, in the order the narration names them (Handbook 3.40). */
const KO = [['wood', 'earth'], ['earth', 'water'], ['water', 'fire'], ['fire', 'metal'], ['metal', 'wood']];
/** The Yin and Yang organs written beside each phase on the diagram (Handbook 3.38). */
const ORGANS = {
  fire: ['Heart · Pericardium', 'Small Intestine · Triple Burner'],
  earth: ['Spleen', 'Stomach'],
  metal: ['Lung', 'Large Intestine'],
  water: ['Kidney', 'Urinary Bladder'],
  wood: ['Liver', 'Gall Bladder'],
};

const angleOf = (k) => -Math.PI / 2 + (RING.indexOf(k) * TAU) / 5;
const posOf = (k, R) => [Math.cos(angleOf(k)) * R, Math.sin(angleOf(k)) * R];
/** `at` for a drawing: an element already on screen gets no entrance time. */
const timing = (at, dur) => (at === -1 ? { at } : { at, dur });

/** A brushed arrowhead at `tip`, pointing along angle `dir`. */
function head(ctx, tip, dir, size, color, p, seed) {
  for (const side of [-1, 1]) {
    const a = dir + Math.PI + side * 0.5;
    brush(ctx, [[tip[0] + Math.cos(a) * size, tip[1] + Math.sin(a) * size], tip], { p, w: size * 0.32, color, dry: 0.1, seed: seed + side });
  }
}

/** Points along the circle from phase `a` to phase `b`, clockwise, stopping short of both nodes. */
function arcPoints(a, b, R, gap) {
  let a0 = angleOf(a) + gap, a1 = angleOf(b) - gap;
  if (a1 < a0) a1 += TAU;
  const pts = [];
  for (let t = a0; t <= a1; t += 0.01) pts.push([Math.cos(t) * R, Math.sin(t) * R]);
  return pts;
}

/** A straight Ko line from phase `a` toward phase `b`, trimmed at both nodes. */
function chordPoints(a, b, R, trim) {
  const [x0, y0] = posOf(a, R), [x1, y1] = posOf(b, R);
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  return [[x0 + ux * trim, y0 + uy * trim], [x1 - ux * trim, y1 - uy * trim]];
}

/** Draw a stroke with an arrowhead, revealed with `p`. */
function arrowStroke(ctx, pts, { p, w, color, seed, alpha = 0.9 }) {
  brush(ctx, pts, { p, w, color, alpha, dry: 0.12, seed });
  if (p >= 0.98) {
    const [x0, y0] = pts[pts.length - 2], [x1, y1] = pts[pts.length - 1];
    head(ctx, [x1, y1], Math.atan2(y1 - y0, x1 - x0), w * 3.2, color, 1, seed + 10);
  }
}

/** Wheel size and centre: `side` puts it left of a text panel, otherwise it is centred. */
function wheelGeo(s, side = true) {
  const u = unit(s);
  return { x: side ? s.cx - s.safe.w * 0.22 : s.cx, y: s.cy + u * 4, R: u * 27, nr: u * 8.5 };
}

/**
 * The Five Phases diagram. `nodes` maps a phase to when it appears (one time for all is fine),
 * `sheng[i]` is when the arc from SHENG[i] to the next phase draws, and `ko[i]` when KO[i] draws.
 * A missing time leaves that part out; -1 means it was already there.
 */
function wheel(s, g, { nodes = -1, sheng = [], ko = [], shengAlpha = 0.9, koAlpha = 0.9, organs = null } = {}) {
  const u = unit(s);
  const nodeAt = (k) => (typeof nodes === 'object' ? nodes[k] : nodes);
  SHENG.forEach((a, i) => {
    if (sheng[i] === undefined || sheng[i] === null) return;
    const b = SHENG[(i + 1) % 5];
    s.draw({ x: g.x, y: g.y, ...timing(sheng[i], 1.3) }, (ctx, life) => {
      arrowStroke(ctx, arcPoints(a, b, g.R, (g.nr * 1.35) / g.R), { p: life.p, w: u * 1.1, color: PH[a].hex, seed: 40 + i, alpha: shengAlpha });
    });
  });
  KO.forEach(([a, b], i) => {
    if (ko[i] === undefined || ko[i] === null) return;
    s.draw({ x: g.x, y: g.y, ...timing(ko[i], 1.3) }, (ctx, life) => {
      arrowStroke(ctx, chordPoints(a, b, g.R, g.nr * 1.3), { p: life.p, w: u * 0.8, color: INK, seed: 60 + i, alpha: koAlpha });
    });
  });
  RING.forEach((k, i) => {
    const at = nodeAt(k);
    if (at === undefined || at === null) return;
    const [nx, ny] = posOf(k, g.R);
    s.draw({ x: g.x + nx, y: g.y + ny, ...timing(at, 1), box: { x: 0, y: 0, w: g.nr * 2.2, h: g.nr * 2.2, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, g.nr * 1.05, life.p, PH[k].hex, { alpha: 0.2, rings: 4 });
      enso(ctx, g.nr, life.p, { w: u * 0.9, color: PH[k].hex, start: -2.2 + i });
    });
    s.text(PH[k].name, { x: g.x + nx, y: g.y + ny, size: g.nr * 0.52, font: 'display', color: PH[k].color, at });
    if (organs && organs[k] !== undefined) {
      const c = Math.cos(angleOf(k));
      const align = c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'left';
      const ox = c > 0.3 ? g.nr * 1.25 : c < -0.3 ? -g.nr * 1.25 : g.nr * 1.25;
      const oy = Math.abs(c) <= 0.3 ? -g.nr * 0.2 : 0;
      s.text(ORGANS[k][0], { x: g.x + nx + ox, y: g.y + ny + oy - u * 2.4, size: u * 3.2, align, at: organs[k] });
      s.text(ORGANS[k][1], { x: g.x + nx + ox, y: g.y + ny + oy + u * 2.4, size: u * 3.2, align, color: 'muted', at: organs[k] });
    }
  });
}

/** A complete wheel, already on screen. */
const fullWheel = (s, g, opts = {}) => wheel(s, g, { nodes: -1, sheng: [-1, -1, -1, -1, -1], ko: [-1, -1, -1, -1, -1], ...opts });

/** Lines of text in the panel right of a side wheel, top-aligned, one per entry: [text, at, color?]. */
function panel(s, lines, { top = null, size = 4.6, gap = 10.5 } = {}) {
  const u = unit(s);
  const x = s.cx + s.safe.w * 0.06;
  const y0 = top ?? s.cy - ((lines.length - 1) * gap * u) / 2;
  lines.forEach(([str, at, color], i) => {
    if (str) s.text(str, { x, y: y0 + i * gap * u, size: u * size, align: 'left', color: color || 'ink', at, maxWidth: s.safe.w * 0.42 });
  });
}

// ---------- Emblems for the five phase scenes ----------

/** The phase's ink emblem around 0, 0, about `r` across, drawn with progress `p`. */
function emblem(ctx, k, r, p) {
  const c = PH[k].hex;
  bloom(ctx, 0, 0, r * 0.9, p, c, { alpha: 0.12, rings: 5 });
  const q = (i) => Math.min(1, Math.max(0, p * 1.6 - i * 0.15));
  if (k === 'wood') {
    brush(ctx, [[0, r * 0.62], [r * 0.04, r * 0.2], [-r * 0.02, -r * 0.2], [r * 0.03, -r * 0.62]], { p: q(0), w: r * 0.09, color: c, seed: 101 });
    brush(ctx, [[0, r * 0.1], [r * 0.24, -r * 0.12], [r * 0.4, -r * 0.4]], { p: q(1), w: r * 0.05, color: c, seed: 102 });
    brush(ctx, [[0, -r * 0.12], [-r * 0.22, -r * 0.3], [-r * 0.34, -r * 0.55]], { p: q(2), w: r * 0.05, color: c, seed: 103 });
    brush(ctx, [[-r * 0.45, r * 0.64], [r * 0.45, r * 0.64]], { p: q(3), w: r * 0.04, color: INK, alpha: 0.6, seed: 104 });
  } else if (k === 'fire') {
    [[-0.22, 0.5, 0.8], [0, 0.6, 1], [0.22, 0.5, 0.75]].forEach(([dx, b, hgt], i) => {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.05) pts.push([r * (dx + Math.sin(t * 5 + i) * 0.06 * (1 - t)), r * (b - t * hgt * 1.15)]);
      brush(ctx, pts, { p: q(i), w: r * 0.1, color: c, dry: 0.4, seed: 110 + i });
    });
  } else if (k === 'earth') {
    const mound = [];
    for (let t = -1; t <= 1; t += 0.05) mound.push([t * r * 0.6, r * 0.2 - Math.cos((t * Math.PI) / 2) * r * 0.45]);
    brush(ctx, mound, { p: q(0), w: r * 0.07, color: c, seed: 120 });
    brush(ctx, [[-r * 0.7, r * 0.28], [r * 0.7, r * 0.28]], { p: q(1), w: r * 0.06, color: c, seed: 121 });
    brush(ctx, [[-r * 0.55, r * 0.46], [r * 0.55, r * 0.46]], { p: q(2), w: r * 0.05, color: c, alpha: 0.6, seed: 122 });
  } else if (k === 'metal') {
    brush(ctx, [[-r * 0.45, -r * 0.1], [r * 0.45, -r * 0.1], [r * 0.3, r * 0.35], [-r * 0.3, r * 0.35], [-r * 0.45, -r * 0.1]], { p: q(0), w: r * 0.06, color: c, dry: 0.05, seed: 130 });
    brush(ctx, [[-r * 0.55, -r * 0.55], [r * 0.6, r * 0.1]], { p: q(2), w: r * 0.05, color: INK, dry: 0.3, seed: 131 });
  } else {
    [0, 1, 2].forEach((i) => {
      const pts = [];
      for (let x = -0.6; x <= 0.6; x += 0.04) pts.push([x * r, r * (-0.35 + i * 0.32) + Math.sin(x * 9 + i) * r * 0.06 + x * r * 0.08]);
      brush(ctx, pts, { p: q(i), w: r * 0.07, color: c, alpha: 0.9 - i * 0.15, seed: 140 + i });
    });
  }
}

/** Left half of a phase scene: emblem, name and traits. */
function phaseSide(s, k, at, traitsAt = at) {
  const u = unit(s);
  const x = s.cx - s.safe.w * 0.28, y = s.cy - u * 8;
  s.draw({ x, y, ...timing(at, 2.4), box: { x: 0, y: 0, w: u * 40, h: u * 40, round: true } }, (ctx, life) => emblem(ctx, k, u * 20, life.p));
  s.text(PH[k].name, { x, y: y + u * 27, size: u * 9, font: 'display', color: PH[k].color, at });
  s.text(PH[k].traits, { x, y: y + u * 36, size: u * 3.8, color: 'muted', at: traitsAt });
  return { x, y };
}

/** The phase's table entries: column one (`one`) and column two (`two`), each pair on its cue. */
function phaseTable(s, k, { one, two }) {
  const u = unit(s);
  const x1 = s.cx - s.safe.w * 0.04, x2 = s.cx + s.safe.w * 0.17, top = s.safe.top + u * 10, gap = u * 13;
  const pair = (x, i, [label, value, cue], at) => {
    s.text(label, { x, y: top + i * gap, size: u * 3.2, color: 'muted', align: 'left', at });
    s.text(value, { x, y: top + i * gap + u * 5, size: u * 4.4, font: 'display', align: 'left', at, maxWidth: s.safe.w * 0.32 });
  };
  if (one !== undefined) PH[k].one.forEach((row, i) => pair(x1, i, row, one === -1 ? -1 : row[2]));
  if (two !== undefined) PH[k].two.forEach((row, i) => pair(x2, i, row, two === -1 ? -1 : row[2]));
}

/** Five columns across the frame, in the order given, for the spirits, fluids and types. */
function columns(s, keys) {
  const xs = s.row(keys.length, { width: s.safe.w * 0.84 });
  return keys.map((k, i) => ({ k, x: xs[i] }));
}

// ---------- A moon in phase f (0 new, 1 full) ----------
function moon(ctx, r, f, p) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = INK; ctx.globalAlpha *= 0.75; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = '#fbf8f1'; ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.beginPath(); ctx.arc((1 - f) * r * 2, 0, r, 0, TAU); ctx.fill();
  ctx.restore();
  enso(ctx, r, p, { w: r * 0.08, start: -2.2 + f * 3 });
}

export default {
  // ---------- 1. Phases, not elements ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    const g = { x: s.cx, y: s.cy - u * 6, R: u * 20, nr: u * 6.5 };
    wheel(s, g, {
      nodes: { wood: '#change', fire: 'grow', earth: 'peak', metal: 'decline', water: 'begin' },
      sheng: ['grow', 'peak', 'decline', 'begin', 'again'],
    });
    s.text('Wu Xing · the Five Phases', { y: s.safe.bottom - u * 6, size: u * 6, font: 'display', at: '#name' });
  },

  name(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.24, rx = s.cx + s.safe.w * 0.24, y = s.cy - u * 14;
    s.text('Five Elements', { x: lx, y, size: u * 8, font: 'display', color: 'muted', at: '#old' });
    s.draw({ x: lx, y, at: '#static', dur: 0.8 }, (ctx, life) => {
      brush(ctx, [[-u * 26, u * 1], [u * 26, -u * 1]], { p: life.p, w: u * 1.4, color: CINNABAR, seed: 5 });
    });
    s.text('sounds fixed, like a list of ingredients', { x: lx, y: y + u * 12, size: u * 3.8, color: 'muted', at: '#static', maxWidth: s.safe.w * 0.38 });
    s.text('Five Phases', { x: rx, y, size: u * 8, font: 'display', at: '#phase' });
    const xs = [-2, -1, 0, 1, 2].map((i) => rx + i * u * 9);
    xs.forEach((x, i) => {
      s.draw({ x, y: s.cy + u * 16, at: '#phase', dur: 0.8 + i * 0.3, box: { x: 0, y: 0, w: u * 7.4, h: u * 7.4, round: true } }, (ctx, life) => moon(ctx, u * 3.4, [0.1, 0.35, 0.6, 0.82, 1][i], life.p));
    });
    s.text('always moving', { x: rx, y: s.cy + u * 27, size: u * 3.8, color: 'muted', at: '#phase' });
  },

  roadmap(s) {
    const u = unit(s);
    const stops = [['The five phases', '#five'], ['Two cycles', '#cycles'], ['The diagram', '#draw']];
    const xs = s.row(3, { width: s.safe.w * 0.7 });
    const y = s.cy;
    s.draw({ at: '#five', dur: 2.4, box: { x: s.cx, y, w: s.safe.w * 0.8, h: u * 10 } }, (ctx, life) => {
      const pts = [];
      for (let x = xs[0]; x <= xs[2]; x += 8) pts.push([x, y + Math.sin(x / 140) * u * 3]);
      brush(ctx, pts, { p: life.p, w: u * 1.4, dry: 0.08, seed: 9 });
    });
    stops.forEach(([label, at], i) => {
      s.draw({ x: xs[i], y: y + Math.sin(xs[i] / 140) * u * 3, at, dur: 0.8 }, (ctx, life) => {
        bloom(ctx, 0, 0, u * 4, life.p, i === 2 ? CINNABAR : INK, { alpha: 0.5, rings: 3 });
      });
      s.text(label, { x: xs[i], y: y + (i % 2 ? u * 12 : -u * 11), size: u * 5, color: i === 2 ? 'red' : 'ink', at });
    });
  },

  // ---------- 2. The body as a small world ----------
  macro(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The body as a small world');
    const lx = s.cx - s.safe.w * 0.25, rx = s.cx + s.safe.w * 0.22, y = s.cy + u * 4;
    s.draw({ x: lx, y, at: '#outer', dur: 2, box: { x: 0, y: 0, w: u * 34, h: u * 34, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 16, life.p, INK, { alpha: 0.07 });
      enso(ctx, u * 15, life.p, { w: u * 1.2 });
    });
    s.text('the world', { x: lx, y, size: u * 5, font: 'display', at: '#outer' });
    [['seasons', -1, -1], ['weather', 1, -1], ['colors', -1, 1], ['tastes', 1, 1]].forEach(([w, dx, dy]) => {
      s.text(w, { x: lx + dx * u * 23, y: y + dy * u * 21, size: u * 3.8, color: 'muted', at: w });
    });
    s.draw({ x: rx, y, at: '#inner', dur: 2.4, box: { x: 0, y: 0, w: u * 18, h: u * 44 } }, (ctx, life) => inkBody(ctx, u * 44, life.p));
    s.text('the body', { x: rx, y: y + u * 27, size: u * 5, font: 'display', at: '#inner' });
    s.text('organs · emotions · senses', { x: rx, y: y + u * 34, size: u * 3.6, color: 'muted', at: '#inner' });
    s.arrow([lx + u * 19, y], [rx - u * 13, y], { head: 'both', at: '#inner', color: 'ink', width: 3 });
    s.text('a way to read health and illness', { y: s.safe.bottom - u * 4, size: u * 4.4, color: 'red', at: '#use' });
  },

  'macro-2'(s) {
    const u = unit(s);
    s.camera([]);
    const xs = s.row(3, { width: s.safe.w * 0.8 });
    const y = s.cy - u * 6;
    s.text('in step', { x: xs[0], y: y - u * 8, size: u * 5, font: 'display', color: 'green', at: '#harmony' });
    s.text('→ health', { x: xs[0], y: y, size: u * 4.2, at: '#harmony' });
    s.text('against', { x: xs[0], y: y + u * 12, size: u * 5, font: 'display', color: 'red', at: 'against' });
    s.text('→ illness', { x: xs[0], y: y + u * 20, size: u * 4.2, at: 'against' });
    s.box('Liver', { id: 'liver', x: xs[1], y: y - u * 4, size: u * 5, font: 'display', color: 'green', at: '#function' });
    s.text('a set of functions,\nnot only the organ', { x: xs[1], y: y + u * 14, size: u * 4, color: 'muted', at: '#function' });
    s.draw({ x: xs[2], y: y - u * 2, at: '#pairs', dur: 1.6, box: { x: 0, y: 0, w: u * 20, h: u * 20, round: true } }, (ctx, life) => taiji(ctx, u * 9, life.p, { fill: life.p }));
    s.text('one Yin organ', { x: xs[2], y: y + u * 14, size: u * 4, at: '#pairs' });
    s.text('one Yang organ', { x: xs[2], y: y + u * 21, size: u * 4, at: '#pairs' });
  },

  table(s) {
    const u = unit(s);
    s.camera([]);
    const keys = ['wood', 'fire', 'earth', 'metal', 'water'];
    const rows = ['Season', 'Direction', 'Climate', 'Color', 'Taste', 'Organs', 'Emotion'];
    const x0 = s.safe.left + s.safe.w * 0.12, colW = s.safe.w * 0.16, top = s.safe.top + u * 12, rowH = u * 9.5;
    rows.forEach((r, i) => {
      s.text(r, { x: x0, y: top + (i + 1) * rowH, size: u * 3.6, color: 'muted', align: 'right', at: '#table' });
    });
    const cells = {
      wood: ['Spring', 'East', 'Wind', 'Green', 'Sour', 'LV · GB', 'Anger'],
      fire: ['Summer', 'South', 'Heat', 'Red', 'Bitter', 'HT · SI', 'Joy'],
      earth: ['Late summer', 'Center', 'Damp', 'Yellow', 'Sweet', 'SP · ST', 'Pensiveness'],
      metal: ['Autumn', 'West', 'Dryness', 'White', 'Pungent', 'LU · LI', 'Grief'],
      water: ['Winter', 'North', 'Cold', 'Black', 'Salty', 'KD · UB', 'Fear'],
    };
    keys.forEach((k, i) => {
      const x = x0 + u * 6 + colW * (i + 0.5);
      s.text(PH[k].name, { x, y: top, size: u * 5, font: 'display', color: PH[k].color, at: '#column' });
      cells[k].forEach((v, r) => s.text(v, { x, y: top + (r + 1) * rowH, size: u * 3.6, at: '#column' }));
    });
    s.text('Handbook 3.40 and 3.92 word a few entries differently · this video follows 3.92', { y: s.safe.bottom - u * 3, size: u * 3.6, color: 'red', at: '#wording' });
  },

  // ---------- 3. The five phases ----------
  wood(s) { s.camera([]); phaseSide(s, 'wood', '#wood', 'flexible'); phaseTable(s, 'wood', { one: 0 }); },
  'wood-2'(s) { s.camera([]); phaseSide(s, 'wood', -1); phaseTable(s, 'wood', { one: -1, two: 0 }); },
  fire(s) { s.camera([]); phaseSide(s, 'fire', '#fire', 'rises'); phaseTable(s, 'fire', { one: 0 }); },
  'fire-2'(s) {
    const u = unit(s);
    s.camera([]);
    const { x, y } = phaseSide(s, 'fire', -1);
    phaseTable(s, 'fire', { one: -1, two: 0 });
    s.text('on the diagram: + Pericardium · Triple Burner', { x, y: y + u * 44, size: u * 3.6, color: 'red', at: '#four', maxWidth: s.safe.w * 0.46 });
  },
  earth(s) { s.camera([]); phaseSide(s, 'earth', '#earth', 'fertile'); phaseTable(s, 'earth', { one: 0 }); },
  'earth-2'(s) { s.camera([]); phaseSide(s, 'earth', -1); phaseTable(s, 'earth', { one: -1, two: 0 }); },
  metal(s) { s.camera([]); phaseSide(s, 'metal', '#metal', 'cuts'); phaseTable(s, 'metal', { one: 0 }); },
  'metal-2'(s) { s.camera([]); phaseSide(s, 'metal', -1); phaseTable(s, 'metal', { one: -1, two: 0 }); },
  water(s) { s.camera([]); phaseSide(s, 'water', '#water', 'sinks'); phaseTable(s, 'water', { one: 0 }); },
  'water-2'(s) { s.camera([]); phaseSide(s, 'water', -1); phaseTable(s, 'water', { one: -1, two: 0 }); },

  // ---------- 4. The Sheng cycle ----------
  sheng(s) {
    s.camera([]);
    heading(s, 'The Sheng cycle');
    const g = wheelGeo(s);
    wheel(s, g, { nodes: '#circle', sheng: ['#circle', '#circle', '#circle', '#circle', '#circle'] });
    panel(s, [['creation · the circle', 'creation'], ['each phase nourishes the next', '#mother'], ['like a mother feeding her child', '#mother', 'muted']]);
  },

  'sheng-2'(s) {
    s.camera([]);
    const g = wheelGeo(s);
    wheel(s, g, { nodes: -1, sheng: ['feeds#1', 'feeds#2', 'feeds#3', 'feeds#4', 'feeds#5'] });
    panel(s, SHENG.map((a, i) => [`${PH[a].name} feeds ${PH[SHENG[(i + 1) % 5]].name}`, `feeds#${i + 1}`, PH[a].color]), { gap: 9 });
  },

  'sheng-3'(s) {
    s.camera([]);
    const g = wheelGeo(s);
    wheel(s, g, { nodes: -1, sheng: [-1, -1, -1, -1, -1] });
    panel(s, [
      ['a memory aid, not from the handbook', '#memory', 'muted'],
      ['wood burns to make fire', 'burns'],
      ['fire leaves ash that becomes earth', 'ash'],
      ['earth holds metal ore', 'ore'],
      ['metal gathers water as dew', 'dew'],
      ['water makes trees grow', 'grow'],
    ], { gap: 9, size: 4.2 });
  },

  // ---------- 5. The Ko cycle ----------
  ko(s) {
    s.camera([]);
    heading(s, 'The Ko cycle');
    const g = wheelGeo(s);
    wheel(s, g, { nodes: -1, sheng: [-1, -1, -1, -1, -1], shengAlpha: 0.35, ko: ['#star', '#star', '#star', '#star', '#star'] });
    panel(s, [['control · the star', '#star'], ['each phase restrains another', '#grandmother'], ['like a grandmother guiding a grandchild', '#grandmother', 'muted']]);
  },

  'ko-2'(s) {
    s.camera([]);
    const g = wheelGeo(s);
    wheel(s, g, { nodes: -1, sheng: [-1, -1, -1, -1, -1], shengAlpha: 0.35, ko: ['controls#1', 'controls#2', 'controls#3', 'controls#4', 'controls#5'] });
    panel(s, KO.map(([a, b], i) => [`${PH[a].name} controls ${PH[b].name}`, `controls#${i + 1}`, PH[a].color]), { gap: 9 });
  },

  'ko-3'(s) {
    const u = unit(s);
    s.camera([]);
    const g = wheelGeo(s);
    wheel(s, g, { nodes: -1, sheng: [-1, -1, -1, -1, -1], shengAlpha: 0.35, ko: [-1, -1, -1, -1, -1] });
    panel(s, [
      ['a memory aid, not from the handbook', '#memory', 'muted'],
      ['roots hold the soil', 'roots'],
      ['a bank of earth holds back water', 'bank'],
      ['water puts out fire', 'out'],
      ['fire melts metal', 'melts'],
      ['an axe cuts wood', 'axe'],
    ], { gap: 9, size: 4.2 });
    // Two steps ahead: Wood, past Fire, to Earth, traced just outside the circle.
    s.draw({ x: g.x, y: g.y, at: '#skip', dur: 1.6 }, (ctx, life) => {
      arrowStroke(ctx, arcPoints('wood', 'earth', g.R + g.nr * 1.6, 0.25), { p: life.p, w: u * 0.9, color: CINNABAR, seed: 77 });
    });
    s.text('two steps ahead', { x: g.x, y: g.y - g.R - g.nr * 2.6, size: u * 3.8, color: 'red', at: '#skip' });
  },

  // ---------- 6. Drawing the diagram ----------
  draw(s) {
    s.camera([]);
    heading(s, 'Drawing the diagram');
    const g = wheelGeo(s, false);
    wheel(s, g, { nodes: { fire: 'top', earth: 'right#1', metal: 'lower#1', water: 'lower#2', wood: 'left#2' } });
  },

  'draw-2'(s) {
    s.camera([]);
    const g = wheelGeo(s, false);
    wheel(s, g, {
      nodes: -1,
      sheng: ['#circle', '#circle', '#circle', '#circle', '#circle'],
      ko: ['#star', '#star', '#star', '#star', '#star'],
      organs: { fire: '#organs', earth: '#organs', metal: '#organs', water: '#organs', wood: '#organs' },
    });
  },

  // ---------- 7. Balance and imbalance ----------
  balance(s) {
    s.camera([]);
    heading(s, 'Balance and imbalance');
    const g = wheelGeo(s);
    fullWheel(s, g, { shengAlpha: 0.6, koAlpha: 0.6 });
    panel(s, [
      ['in balance', '#balance', 'green'],
      ['Sheng nourishes, Ko contains', '#balance'],
      ['out of balance', '#imbalance', 'red'],
      ['the phases overact or insult', '#imbalance'],
    ], { gap: 9 });
  },

  'balance-2'(s) {
    const u = unit(s);
    s.camera([]);
    const g = wheelGeo(s);
    fullWheel(s, g, { shengAlpha: 0.3, koAlpha: 0.3 });
    const [a, b] = chordPoints('wood', 'earth', g.R, g.nr * 1.3);
    s.draw({ x: g.x, y: g.y, at: '#over', dur: 1.2 }, (ctx, life) => arrowStroke(ctx, [a, b], { p: life.p, w: u * 2, color: CINNABAR, seed: 81 }));
    const off = [(b[1] - a[1]) * 0.08, -(b[0] - a[0]) * 0.08];
    s.draw({ x: g.x, y: g.y, at: '#insult', dur: 1.2 }, (ctx, life) => {
      arrowStroke(ctx, [[b[0] + off[0], b[1] + off[1]], [a[0] + off[0], a[1] + off[1]]], { p: life.p, w: u * 1.2, color: PH.earth.hex, seed: 82 });
    });
    panel(s, [
      ['overacting', '#over', 'red'],
      ['control presses too hard', '#over'],
      ['insulting', '#insult', PH.earth.color],
      ['control runs backward', '#insult'],
      ['the cycles restore balance', '#rebalance', 'green'],
    ], { gap: 9 });
    s.text('general TCM, outside the course material', { x: s.cx + s.safe.w * 0.06, y: s.safe.bottom - u * 3, size: u * 3.2, color: 'muted', align: 'left', at: '#over' });
  },

  // ---------- 8. The Five Spirits ----------
  spirits(s) { spiritsScene(s, ['heart', 'liver', 'spleen'], false); },
  'spirits-2'(s) { spiritsScene(s, ['lung', 'kidney'], true); },

  fluids(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Each Yin organ makes a fluid');
    const fl = [['Liver', 'wood', 'Tears', 'tears'], ['Heart', 'fire', 'Sweat', 'sweat'], ['Spleen', 'earth', 'Saliva', 'saliva'],
      ['Lung', 'metal', 'Mucus', 'mucus'], ['Kidney', 'water', 'Urine · joint fluid', 'urine']];
    columns(s, fl.map((f) => f[0])).forEach(({ x }, i) => {
      const [organ, k, fluid, cue] = fl[i];
      s.text(organ, { x, y: s.cy - u * 10, size: u * 5, font: 'display', color: PH[k].color, at: '#fluids' });
      s.draw({ x, y: s.cy + u * 4, at: cue, dur: 1.2, box: { x: 0, y: 0, w: u * 14, h: u * 14, round: true } }, (ctx, life) => {
        bloom(ctx, 0, 0, u * 7, life.p, PH[k].hex, { alpha: 0.4, rings: 4 });
        enso(ctx, u * 5.5, life.p, { w: u * 0.7, color: PH[k].hex });
      });
      s.text(fluid, { x, y: s.cy + u * 18, size: u * 4.2, at: cue, maxWidth: s.safe.w * 0.16 });
    });
  },

  // ---------- 9. Five personality types ----------
  types(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Five personality types');
    s.draw({ x: s.cx, y: s.cy - u * 8, at: '#lens', dur: 1.8, box: { x: 0, y: 0, w: u * 36, h: u * 36, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 16, life.p, INK, { alpha: 0.06 });
      enso(ctx, u * 15, life.p, { w: u * 1.6 });
      brush(ctx, [[u * 11, u * 11], [u * 22, u * 22]], { p: life.p * 1.5 - 0.5, w: u * 2.2, seed: 9 });
    });
    s.text('a lens for patterns', { x: s.cx, y: s.cy + u * 20, size: u * 4.4, at: '#lens' });
    s.text('not a label for people', { x: s.cx, y: s.cy + u * 27, size: u * 3.8, color: 'muted', at: '#lens' });
  },

  'types-2'(s) { typesScene(s, { wood: 'Wood', fire: 'Fire', earth: 'Earth' }); },
  'types-3'(s) { typesScene(s, { wood: -1, fire: -1, earth: -1, metal: 'Metal', water: 'Water' }); },

  // ---------- 10. Recap ----------
  recap(s) {
    s.camera([]);
    heading(s, 'Recap');
    const g = wheelGeo(s);
    wheel(s, g, { nodes: '#five', sheng: ['#sheng', '#sheng', '#sheng', '#sheng', '#sheng'], ko: ['#ko', '#ko', '#ko', '#ko', '#ko'] });
    panel(s, [
      ['Wood · Fire · Earth · Metal · Water', '#five'],
      ['Sheng circle: each feeds the next', '#sheng'],
      ['Ko star: each restrains', '#ko'],
      ['the one two steps ahead', '#ko'],
    ], { gap: 9 });
  },

  closing(s) {
    const u = unit(s);
    s.camera([]);
    const g = { x: s.cx, y: s.cy - u * 10, R: u * 17, nr: u * 5.6 };
    fullWheel(s, g, { shengAlpha: 0.7, koAlpha: 0.6 });
    s.text('Study site: the Five Phases tab', { y: s.safe.bottom - u * 16, size: u * 5, font: 'display', at: '#site' });
    s.text('A traditional framework that guides the work. It does not replace medical care.', { y: s.safe.bottom - u * 5, size: u * 3.8, color: 'muted', at: '#care', maxWidth: s.safe.w * 0.8 });
  },
};

/** The Five Spirits, one column per Yin organ in the narration's order (Handbook 3.93). */
function spiritsScene(s, show, later) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'The Five Spirits', later ? -1 : 0);
  const sp = {
    heart: ['Heart', 'fire', 'Shen', 'spirit, personality', '#shen'],
    liver: ['Liver', 'wood', 'Hun', 'spiritual soul, right and wrong', '#hun'],
    spleen: ['Spleen', 'earth', 'Yi', 'the thinking mind', '#yi'],
    lung: ['Lung', 'metal', 'Po', 'animal soul, instinct', '#po'],
    kidney: ['Kidney', 'water', 'Zhi', 'willpower', '#zhi'],
  };
  columns(s, Object.keys(sp)).forEach(({ k: key, x }) => {
    const [organ, k, spirit, meaning, cue] = sp[key];
    const at = show.includes(key) ? cue : later && ['heart', 'liver', 'spleen'].includes(key) ? -1 : null;
    if (at === null) return;
    s.text(organ, { x, y: s.cy - u * 16, size: u * 4.2, color: PH[k].color, at });
    s.draw({ x, y: s.cy, at, ...(at === -1 ? {} : { dur: 1.4 }), box: { x: 0, y: 0, w: u * 20, h: u * 20, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 9, life.p, PH[k].hex, { alpha: 0.2, rings: 4 });
      enso(ctx, u * 8.5, life.p, { w: u * 0.9, color: PH[k].hex });
    });
    s.text(spirit, { x, y: s.cy, size: u * 5, font: 'display', at });
    s.text(meaning, { x, y: s.cy + u * 17, size: u * 3.6, color: 'muted', at, maxWidth: s.safe.w * 0.16 });
  });
}

/** The personality types, five columns; `when` maps a phase to its cue (Handbook 3.94-3.95). */
function typesScene(s, when) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Five personality types', -1);
  const ty = {
    wood: ['bold, decisive', 'can become aggressive'],
    fire: ['warm, generous', 'can become over-excited'],
    earth: ['the dependable friend', 'can become overprotective'],
    metal: ['disciplined, high ideals', 'can become rigid'],
    water: ['tough, strong-willed', 'can become fearful'],
  };
  columns(s, Object.keys(ty)).forEach(({ k, x }) => {
    const at = when[k];
    if (at === undefined) return;
    s.text(PH[k].name, { x, y: s.cy - u * 14, size: u * 6, font: 'display', color: PH[k].color, at });
    s.text(ty[k][0], { x, y: s.cy, size: u * 4, at, maxWidth: s.safe.w * 0.16 });
    s.text(ty[k][1], { x, y: s.cy + u * 14, size: u * 3.6, color: 'muted', at, maxWidth: s.safe.w * 0.16 });
  });
}

// Scenes for "The Eight Principles and Pain": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js, signs.js), copied into lib/ by
// tools/video/sync_shared.mjs.
import { TAU, CINNABAR, brush, enso, bloom, taiji, unit, heading } from './lib/ink.js';
import { figure, drawFigure, sidePanel, HEX } from './lib/trace.js';
import { sign, SIGN, COLD } from './lib/signs.js';

const PAIRS = [['Yin', 'Yang', '#yy'], ['Interior', 'Exterior', '#ie'], ['Cold', 'Hot', '#ch'], ['Deficient', 'Excess', '#de']];

/** Yin and Yang columns, one row per pair; `hi` highlights one row, `at` reveals all at once. */
function pairTable(s, { at = null, hi = null, top = null } = {}) {
  const u = unit(s);
  const lx = s.cx - s.safe.w * 0.16, rx = s.cx + s.safe.w * 0.16;
  const y0 = top ?? s.safe.top + u * 24;
  s.text('Yin side', { x: lx, y: y0, size: u * 3.8, color: 'blue', at: at ?? 0 });
  s.text('Yang side', { x: rx, y: y0, size: u * 3.8, color: 'red', at: at ?? 0 });
  PAIRS.forEach(([a, b, cue], i) => {
    const y = y0 + u * (12 + i * 11);
    const when = at ?? cue;
    const dim = hi !== null && hi !== i;
    s.text(a, { x: lx, y, size: u * 5.6, font: 'display', color: dim ? 'muted' : 'ink', at: when });
    s.text(b, { x: rx, y, size: u * 5.6, font: 'display', color: dim ? 'muted' : 'ink', at: when });
    s.draw({ at: when, ...(when === -1 ? {} : { dur: 0.6 }) }, (ctx, life) => brush(ctx, [[s.cx - u * 4, y], [s.cx + u * 4, y]], { p: life.p, w: u * 0.4, alpha: dim ? 0.3 : 0.8, seed: 5 + i }));
  });
}

/** A two-sided card: Yin on the left, Yang on the right, each with a drawing and lines. */
function pairCard(s, title, left, right) {
  const u = unit(s);
  s.camera([]);
  heading(s, title);
  [[left, s.cx - s.safe.w * 0.22, 'blue'], [right, s.cx + s.safe.w * 0.22, 'red']].forEach(([side, x, color]) => {
    const y = s.cy - u * 12;
    s.draw({ x, y, at: side.cue, dur: 1.4, box: { x: 0, y: 0, w: u * 26, h: u * 26, round: true } }, (ctx, life) => side.draw(ctx, u * 9, life.p));
    s.text(side.name, { x, y: y + u * 16, size: u * 6, font: 'display', color, at: side.cue });
    side.lines.forEach((l, i) => s.text(l, { x, y: y + u * (25 + i * 7.5), size: u * 4.2, at: side.cue }));
  });
}

const moon = (ctx, r, p) => {
  ctx.save(); ctx.globalAlpha = 0.85 * Math.min(1, p * 1.4); ctx.fillStyle = COLD;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(r * 0.45, -r * 0.2, r * 0.85, 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
};
const sun = (ctx, r, p) => {
  bloom(ctx, 0, 0, r * 0.8, p, CINNABAR, { alpha: 0.5, rings: 3 });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; brush(ctx, [[Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75], [Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05]], { p, w: r * 0.07, color: CINNABAR, seed: 10 + i }); }
};
/** Pressure on a hollow (deficient: welcome) or a mound (excess: tender). */
const press = (excess) => (ctx, r, p) => {
  const pts = [];
  for (let t = 0; t <= 1.001; t += 0.04) pts.push([-r * 1.3 + t * r * 2.6, (excess ? -1 : 1) * Math.sin(Math.PI * t) * r * 0.45]);
  brush(ctx, pts, { p, w: r * 0.1, color: excess ? CINNABAR : COLD, seed: excess ? 21 : 20 });
  const y = (excess ? -r * 0.45 : r * 0.45) - r * 0.25 - r * 0.6 * (1 - p);
  brush(ctx, [[0, y - r * 0.7], [0, y]], { w: r * 0.12, seed: 22 });
  brush(ctx, [[-r * 0.25, y - r * 0.25], [0, y], [r * 0.25, y - r * 0.25]], { w: r * 0.12, seed: 23 });
};

/** Pain over a day: Qi pain builds with activity, Blood pain eases once moving. */
function dayChart(s, at) {
  const u = unit(s);
  const x0 = s.cx - s.safe.w * 0.4, x1 = s.cx + s.safe.w * 0.02, y0 = s.cy + u * 22, h = u * 34;
  s.draw({ at: 0, dur: 1 }, (ctx, life) => {
    brush(ctx, [[x0, y0], [x0 + (x1 - x0) * life.p, y0]], { w: u * 0.4, seed: 30 });
    brush(ctx, [[x0, y0], [x0, y0 - h * life.p]], { w: u * 0.4, seed: 31 });
  });
  s.text('morning', { x: x0 + u * 6, y: y0 + u * 5, size: u * 3.4, color: 'muted', at: 0 });
  s.text('evening', { x: x1 - u * 6, y: y0 + u * 5, size: u * 3.4, color: 'muted', at: 0 });
  s.text('pain', { x: x0 - u * 5, y: y0 - h, size: u * 3.4, color: 'muted', at: 0 });
  const curve = (f) => { const pts = []; for (let t = 0; t <= 1.001; t += 0.03) pts.push([x0 + (x1 - x0) * t, y0 - h * f(t)]); return pts; };
  s.draw({ at: at.qi, dur: 2 }, (ctx, life) => brush(ctx, curve((t) => 0.15 + 0.7 * t * t), { p: life.p, w: u * 0.7, color: HEX.metal, seed: 32 }));
  s.text('Qi pain', { x: x1 + u * 2, y: y0 - h * 0.85, size: u * 4.2, color: 'gray', align: 'left', at: at.qi });
  s.draw({ at: at.blood, dur: 2 }, (ctx, life) => brush(ctx, curve((t) => 0.9 - 0.6 * Math.sqrt(t)), { p: life.p, w: u * 0.7, color: CINNABAR, seed: 33 }));
  s.text('Blood pain', { x: x1 + u * 2, y: y0 - h * 0.3, size: u * 4.2, color: 'red', align: 'left', at: at.blood });
}

export default {
  // ---------- What the Eight Principles do ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The Eight Principles');
    s.draw({ x: s.cx - s.safe.w * 0.22, y: s.cy + u * 4, at: '#sort', dur: 1.8, box: { x: 0, y: 0, w: u * 40, h: u * 40, round: true } }, (ctx, life) => taiji(ctx, u * 16, life.p));
    sidePanel(s, null, [['a way to sort a condition', '#sort'], ['ties the client’s signs to Yin and Yang', '#why'], ['shows the nature of the problem', '#why', 'red'], ['before you choose how to work', '#why']], { x: s.cx + s.safe.w * 0.04 });
  },

  pairs(s) {
    s.camera([]);
    heading(s, 'Four pairs', '#four');
    pairTable(s);
  },

  // ---------- The four pairs ----------
  yinyang(s) {
    pairCard(s, 'Yin and Yang', { name: 'Yin', cue: '#yin', draw: moon, lines: ['worse with rest, at night', 'swollen, heavy'] }, { name: 'Yang', cue: '#yang', draw: sun, lines: ['worse with activity', 'worse during the day'] });
  },

  interior(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Interior and exterior');
    const F0 = figure(s, s.cx - s.safe.w * 0.06, { scale: 0.82 });
    const dy = u * 13;
    const F = { ...F0, y: F0.y + dy, at: (gx, gy) => { const [x, y] = F0.at(gx, gy); return [x, y + dy]; } };
    drawFigure(s, F, 0);
    const [tx, ty] = F.at(150, 224);
    s.draw({ x: tx, y: ty, at: '#int', dur: 1.2 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.3 * life.p; ctx.fillStyle = COLD; ctx.beginPath(); ctx.ellipse(0, 0, 38 * F.K, 98 * F.K, 0, 0, TAU); ctx.fill(); ctx.restore(); });
    for (const [gx, gy, rx, ry, turn] of [[66, 240, 15, 105, 0.17], [234, 240, 15, 105, -0.17], [119, 480, 20, 125, 0], [181, 480, 20, 125, 0]]) {
      const [x, y] = F.at(gx, gy);
      s.draw({ x, y, at: '#ext', dur: 1.2 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.25 * life.p; ctx.fillStyle = CINNABAR; ctx.beginPath(); ctx.ellipse(0, 0, rx * F.K, ry * F.K, turn, 0, TAU); ctx.fill(); ctx.restore(); });
    }
    sidePanel(s, null, [['Interior', '#int', 'blue'], ['chronic · deep · on the torso', '#int']], { x: s.cx - s.safe.w * 0.46, width: 0.3 });
    sidePanel(s, null, [['Exterior', '#ext', 'red'], ['acute · near the surface · on the limbs', '#ext']], { x: s.cx + s.safe.w * 0.14, width: 0.32 });
  },

  coldhot(s) {
    pairCard(s, 'Cold and hot', { name: 'Cold', cue: '#cold', draw: SIGN.cold, lines: ['cold to the touch', 'worse with cold, eased by heat'] }, { name: 'Hot', cue: '#hot', draw: SIGN.heat, lines: ['hot to the touch', 'worse with heat, eased by cold'] });
  },

  defex(s) {
    const u = unit(s);
    pairCard(s, 'Deficient and excess', { name: 'Deficient', cue: '#def', draw: press(false), lines: ['better with pressure'] }, { name: 'Excess', cue: '#ex', draw: press(true), lines: ['worse with pressure'] });
    s.text('your hands are the test', { y: s.safe.bottom - u * 4, size: u * 4.6, font: 'display', at: '#touch' });
  },

  // ---------- Reading pain ----------
  clues(s) { cluesScene(s, 0); },
  'clues-2'(s) { cluesScene(s, 1); },

  // ---------- Six types of pain ----------
  six(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Six types of pain');
    const types = [['Qi', 'dull, achy', '#qi', 'qi'], ['Blood', 'sharp, fixed', '#blood', 'blood'], ['Wind', 'wanders', '#wind', 'wind'], ['Damp', 'heavy', '#damp', 'damp'], ['Cold', 'cramps, stabs', '#cold', 'cold'], ['Hot', 'burns', '#hot', 'heat']];
    const xs = s.row(3, { width: s.safe.w * 0.7 });
    types.forEach(([name, what, cue, kind], i) => {
      const x = xs[i % 3], y = s.safe.top + u * (34 + Math.floor(i / 3) * 34);
      s.draw({ x, y, at: cue, dur: 1.2, box: { x: 0, y: 0, w: u * 16, h: u * 16, round: true } }, (ctx, life) => pain(ctx, kind, u * 6, life.p));
      s.text(name, { x, y: y + u * 11, size: u * 5, font: 'display', at: cue });
      s.text(what, { x, y: y + u * 17, size: u * 4, color: 'muted', at: cue });
    });
  },

  // ---------- Qi pain and Blood pain ----------
  qiblood(s) {
    s.camera([]);
    heading(s, 'Qi pain and Blood pain');
    dayChart(s, { qi: '#qi', blood: '#blood' });
    sidePanel(s, null, [['Qi: dull, achy, sore', '#qi', 'gray'], ['worse with activity', '#qi'], ['better with rest', '#qi'], ['Blood: sharp, stabbing', '#blood', 'red'], ['fixed, stiff', '#blood', 'red'], ['worst on waking', '#blood'], ['better once moving', '#blood']], { x: s.cx + s.safe.w * 0.16, width: 0.32 });
  },

  'qiblood-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Healing moves toward Qi pain');
    s.text('Qi commands the Blood · Blood is the mother of Qi', { y: s.safe.top + u * 20, size: u * 4.4, color: 'muted', at: '#together' });
    const xs = s.row(3, { width: s.safe.w * 0.66 });
    const steps = [['Blood pain', 'blood', 'red'], ['Qi pain', 'qi', 'gray'], ['No pain', null, 'ink']];
    steps.forEach(([name, kind, color], i) => {
      const y = s.cy + u * 2;
      s.draw({ x: xs[i], y, at: '#recover', dur: 0.8 + i * 0.6, box: { x: 0, y: 0, w: u * 16, h: u * 16, round: true } }, (ctx, life) => (kind ? pain(ctx, kind, u * 6, life.p) : enso(ctx, u * 6, life.p, { w: u * 0.6 })));
      s.text(name, { x: xs[i], y: y + u * 12, size: u * 5, font: 'display', color, at: '#recover' });
      if (i < 2) s.draw({ at: '#recover', dur: 0.8 + i * 0.6 }, (ctx, life) => brush(ctx, [[xs[i] + u * 12, y], [xs[i] + u * 12 + (xs[i + 1] - xs[i] - u * 24) * life.p, y]], { w: u * 0.5, seed: 40 + i }));
    });
    s.text('sharp turning to an ache at the same level is progress', { y: s.safe.bottom - u * 5, size: u * 4.4, color: 'red', at: '#recover' });
  },

  others(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Four more');
    const rows = [['wind', 'Wind', 'moves around, comes and goes', '#wind'], ['damp', 'Damp', 'heavy, sluggish, swelling; worse when wet', '#damp'], ['cold', 'Cold', 'cold to touch, stiff, fixed; better with heat', '#cold'], ['heat', 'Hot', 'red, warm to touch; better with cold', '#hot']];
    rows.forEach(([kind, name, what, cue], i) => {
      const y = s.safe.top + u * (28 + i * 14);
      sign(s, kind, s.cx - s.safe.w * 0.36, y, u * 4.5, cue, 1);
      s.text(name, { x: s.cx - s.safe.w * 0.29, y, size: u * 5.2, font: 'display', align: 'left', at: cue });
      s.text(what, { x: s.cx - s.safe.w * 0.12, y, size: u * 4.4, align: 'left', at: cue });
    });
  },

  // ---------- How to work with each ----------
  treat(s) {
    pairCard(s, 'Deficient and excess at the table', { name: 'Deficient', cue: '#def', draw: press(false), lines: ['massage the spot directly', 'look nearby and opposite for excess'] }, { name: 'Excess', cue: '#ex', draw: press(true), lines: ['work around it first, above and below', 'the spot itself as the client allows'] });
  },

  'treat-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Yang and Yin problems');
    const depth = (x, down, color, at, seed) => s.draw({ at, dur: 2 }, (ctx, life) => {
      const y0 = s.cy - u * 14, y1 = s.cy + u * 16;
      for (let i = 0; i < 3; i++) brush(ctx, [[x - u * 12, y0 + i * u * 14], [x + u * 12, y0 + i * u * 14]], { w: u * 0.3, alpha: 0.35, seed: seed + i });
      const yy = down ? y0 + (y1 - y0) * life.p : y0 + (y1 - y0) * (1 - life.p);
      bloom(ctx, x, yy, u * (down ? 2 + life.p * 2 : 4 - life.p * 1.5), 1, color, { alpha: 0.85, rings: 2 });
    });
    const lx = s.cx - s.safe.w * 0.24, rx = s.cx + s.safe.w * 0.2;
    depth(lx, true, HEX.metal, '#yang', 50);
    depth(rx, false, CINNABAR, '#yin', 60);
    s.text('Yang, Qi', { x: lx, y: s.safe.top + u * 20, size: u * 5.6, font: 'display', at: '#yang' });
    s.text('surface first, deeper as tolerated, slowly', { x: lx, y: s.safe.bottom - u * 6, size: u * 4.2, at: '#yang' });
    s.text('Yin, Blood', { x: rx, y: s.safe.top + u * 20, size: u * 5.6, font: 'display', color: 'red', at: '#yin' });
    s.text('slow, firm pressure, then more briskly', { x: rx, y: s.safe.bottom - u * 6, size: u * 4.2, at: '#yin' });
  },

  'treat-3'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Cold, hot and flow');
    sign(s, 'cold', s.cx - s.safe.w * 0.25, s.cy - u * 10, u * 8, '#cold');
    s.text('warm it, move what is stuck', { x: s.cx - s.safe.w * 0.25, y: s.cy + u * 4, size: u * 4.4, at: '#cold' });
    sign(s, 'heat', s.cx + s.safe.w * 0.2, s.cy - u * 10, u * 8, '#hot');
    s.text('cool it;', { x: s.cx + s.safe.w * 0.2, y: s.cy + u * 4, size: u * 4.4, at: '#hot' });
    s.text('acute heat can be unwise to work', { x: s.cx + s.safe.w * 0.2, y: s.cy + u * 10, size: u * 4.4, at: '#hot' });
    const pts = [];
    for (let t = 0; t <= 1.001; t += 0.02) pts.push([s.cx - s.safe.w * 0.42 + t * s.safe.w * 0.84, s.cy + u * 20 + Math.sin(t * 9) * u * 2]);
    s.draw({ at: '#river', dur: 2.4 }, (ctx, life) => brush(ctx, pts, { p: life.p, w: u * 1.2, color: HEX.water, alpha: 0.7, seed: 70 }));
    s.text('where there is flow, there is no pain', { y: s.safe.bottom - u * 3, size: u * 5, font: 'display', at: '#river' });
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    pairTable(s, { at: '#pairs', top: s.safe.top + u * 18 });
    s.text('six pains: Qi · Blood · Wind · Damp · Cold · Hot', { y: s.safe.top + u * 76, size: u * 4.4, at: '#six' });
    s.text('pressure tells deficient from excess', { y: s.safe.top + u * 84, size: u * 4.4, at: '#press' });
    s.text('A traditional way of sorting pain, not a diagnosis. When in doubt, check it out.', { y: s.safe.bottom - u * 2, size: u * 3.8, color: 'red', at: '#care' });
  },

  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    pairTable(s, { at: -1, top: s.safe.top + u * 18 });
    s.text('Study site: pain questions in Quizzes, and Two Lenses', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', at: '#site' });
  },
};

/** A pain type's mark: Qi a dull haze, Blood a sharp red stab, the rest their pathogen signs. */
function pain(ctx, kind, r, p) {
  if (kind === 'qi') {
    bloom(ctx, 0, 0, r, p, HEX.metal, { alpha: 0.35, rings: 5 });
  } else if (kind === 'blood') {
    bloom(ctx, 0, 0, r * 0.5, p, CINNABAR, { alpha: 0.6, rings: 3 });
    for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.5; brush(ctx, [[Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1 - r * 0.3], [0, 0]], { p, w: r * 0.12, color: CINNABAR, seed: 80 + i }); }
  } else {
    SIGN[kind](ctx, r, p);
  }
}

/** The handbook's clues to a pain's pattern, two pages of rows. */
function cluesScene(s, page) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Clues in how pain behaves', page ? -1 : 0);
  const rows = page === 0
    ? [['eases after eating', 'deficient', '#eat'], ['worse after eating', 'excess', '#eat'], ['worse when humid, or heavy', 'Damp', '#humid'], ['moves from place to place', 'Wind or stuck Qi', '#moves']]
    : [['sharp, stabbing, fixed', 'stuck Blood', '#stab'], ['slight, with tiredness', 'deficient', '#tired'], ['on the trunk or abdomen', 'interior', '#where'], ['on the head or limbs', 'exterior', '#where']];
  rows.forEach(([what, means, cue], i) => {
    const y = s.safe.top + u * (28 + i * 13);
    s.text(what, { x: s.cx - s.safe.w * 0.04, y, size: u * 4.8, align: 'right', at: cue });
    s.draw({ at: cue, dur: 0.6 }, (ctx, life) => brush(ctx, [[s.cx, y], [s.cx + u * 8 * life.p, y]], { w: u * 0.4, seed: 90 + i }));
    s.text(means, { x: s.cx + s.safe.w * 0.1, y, size: u * 4.8, font: 'display', color: 'red', align: 'left', at: cue });
  });
}

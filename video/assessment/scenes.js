// Scenes for "Assessment and Treatment": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js, signs.js), copied into lib/ by
// tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, brush, enso, bloom, unit, heading } from './lib/ink.js';
import { figure, figurePair, drawFigure, sidePanel, HEX } from './lib/trace.js';
import { COLD } from './lib/signs.js';

// ---------- Small ink glyphs, drawn at 0, 0 with radius r and progress p ----------

const GLYPH = {
  look(ctx, r, p) {
    const top = [], bot = [];
    for (let t = 0; t <= 1.001; t += 0.05) { const x = -r + 2 * r * t, h = Math.sin(Math.PI * t) * r * 0.55; top.push([x, -h]); bot.push([x, h]); }
    brush(ctx, top, { p, w: r * 0.08, seed: 1 });
    brush(ctx, bot, { p, w: r * 0.08, seed: 2 });
    bloom(ctx, 0, 0, r * 0.3, p, INK, { alpha: 0.85, rings: 2 });
  },
  listen(ctx, r, p) {
    for (let i = 0; i < 3; i++) {
      const rr = r * (0.35 + i * 0.3), pts = [];
      for (let a = -0.8; a <= 0.8; a += 0.1) pts.push([Math.cos(a) * rr - r * 0.4, Math.sin(a) * rr]);
      brush(ctx, pts, { p, w: r * 0.07, seed: 3 + i });
    }
  },
  ask(ctx, r, p) {
    const pts = [];
    for (let a = Math.PI * 1.1; a <= Math.PI * 2.45; a += 0.12) pts.push([Math.cos(a) * r * 0.45, -r * 0.35 + Math.sin(a) * r * 0.45]);
    pts.push([0, r * 0.35]);
    brush(ctx, pts, { p, w: r * 0.11, seed: 7 });
    bloom(ctx, 0, r * 0.75, r * 0.1, p, INK, { alpha: 0.9, rings: 1 });
  },
  feel(ctx, r, p) {
    brush(ctx, [[-r * 0.45, r * 0.9], [-r * 0.5, 0], [-r * 0.3, -r * 0.2], [r * 0.3, -r * 0.2], [r * 0.5, 0], [r * 0.45, r * 0.9]], { p, w: r * 0.08, seed: 8 });
    [-0.35, -0.12, 0.12, 0.35].forEach((dx, i) => brush(ctx, [[dx * r, -r * 0.2], [dx * r, -r * (0.75 + (i === 1 || i === 2 ? 0.15 : 0))]], { p, w: r * 0.08, seed: 9 + i }));
    brush(ctx, [[-r * 0.5, 0], [-r * 0.85, -r * 0.35]], { p, w: r * 0.08, seed: 14 });
  },
};

const FOUR = [['look', 'Looking', '#look'], ['listen', 'Listening, smelling', '#listen'], ['ask', 'Asking', '#ask'], ['feel', 'Palpating', '#feel']];

/** The four ways to assess in a row; `hi` picks one to keep at full strength. */
function fourRow(s, { at = null, hi = null, y = null } = {}) {
  const u = unit(s);
  const xs = s.row(4, { width: s.safe.w * 0.8 });
  FOUR.forEach(([k, name, cue], i) => {
    const when = at ?? cue, yy = y ?? s.cy - u * 4;
    const dim = hi !== null && hi !== i;
    s.draw({ x: xs[i], y: yy, at: when, ...(when === -1 ? {} : { dur: 1 }), box: { x: 0, y: 0, w: u * 18, h: u * 18, round: true } }, (ctx, life) => { ctx.globalAlpha = dim ? 0.35 : 1; GLYPH[k](ctx, u * 7, life.p); });
    s.text(name, { x: xs[i], y: yy + u * 12, size: u * 4.8, font: 'display', color: dim ? 'muted' : 'ink', at: when });
  });
}

/** The tongue map: tip (Heart) at the bottom of the drawing, root at the top, as in the handbook figure. */
function tongueMap(s, x, y, at) {
  const u = unit(s);
  const W = u * 26, H = u * 50;
  const pts = [[-W, -H * 0.5]];
  for (let a = Math.PI; a >= 0; a -= 0.08) pts.push([Math.cos(a) * W, H * 0.25 + Math.sin(a) * W]);
  pts.push([W, -H * 0.5]);
  const zone = (cue, fn) => s.draw({ x, y, at: cue, dur: 0.9 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.28 * life.p; fn(ctx); ctx.restore(); });
  s.draw({ x, y, at: at.map, dur: 1.4 }, (ctx, life) => {
    ctx.save(); ctx.globalAlpha = 0.12 * life.p; ctx.fillStyle = '#c96f6a';
    ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill(); ctx.restore();
    brush(ctx, pts, { p: life.p, w: u * 0.5, seed: 30 });
    brush(ctx, [[-W * 1.25, -H * 0.5], [W * 1.25, -H * 0.5]], { p: life.p, w: u * 0.4, alpha: 0.5, seed: 31 });
  });
  zone(at.tip, (ctx) => { ctx.fillStyle = CINNABAR; ctx.beginPath(); ctx.ellipse(0, H * 0.25 + W * 0.78, W * 0.45, W * 0.2, 0, 0, TAU); ctx.fill(); });
  zone(at.lungs, (ctx) => { ctx.fillStyle = HEX.metal; ctx.beginPath(); ctx.ellipse(0, H * 0.25 + W * 0.42, W * 0.6, W * 0.17, 0, 0, TAU); ctx.fill(); });
  zone(at.center, (ctx) => { ctx.fillStyle = HEX.earth; ctx.beginPath(); ctx.ellipse(0, -H * 0.02, W * 0.5, H * 0.3, 0, 0, TAU); ctx.fill(); });
  zone(at.sides, (ctx) => { ctx.fillStyle = HEX.wood; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * W * 0.8, 0, W * 0.15, H * 0.32, 0, 0, TAU); ctx.fill(); } });
  zone(at.root, (ctx) => { ctx.fillStyle = HEX.water; ctx.beginPath(); ctx.ellipse(0, -H * 0.4, W * 0.75, H * 0.08, 0, 0, TAU); ctx.fill(); });
  const lab = (str, dx, dy, cue, color, align = 'center') => s.text(str, { x: x + dx, y: y + dy, size: u * 3.6, color, align, at: cue });
  lab('Heart', 0, H * 0.25 + W * 0.78, at.tip, 'red');
  lab('Lungs', 0, H * 0.25 + W * 0.42, at.lungs, 'gray');
  lab('Stomach, Spleen', 0, -H * 0.02, at.center, '#866923');
  lab('Liver, Gall Bladder', W * 1.2, 0, at.sides, 'green', 'left');
  lab('Kidneys, Bladder, Intestines', 0, -H * 0.58, at.root, 'blue');
  s.text('root', { x: x - W * 1.3, y: y - H * 0.4, size: u * 3.2, color: 'muted', align: 'right', at: at.map });
  s.text('tip', { x: x - W * 1.3, y: y + H * 0.25 + W * 0.8, size: u * 3.2, color: 'muted', align: 'right', at: at.map });
}

/** One wrist, drawn as a forearm band with three pulse positions. */
function wrist(s, x, y, side, names, at) {
  const u = unit(s);
  const len = u * 46, wd = u * 9;
  s.draw({ x, y, at: at.arm, dur: 1.2 }, (ctx, life) => {
    brush(ctx, [[-wd, -len * 0.55], [-wd, len * 0.45]], { p: life.p, w: u * 0.45, seed: 40 + side });
    brush(ctx, [[wd, -len * 0.55], [wd, len * 0.45]], { p: life.p, w: u * 0.45, seed: 42 + side });
    brush(ctx, [[-wd * 1.4, len * 0.45], [wd * 1.4, len * 0.45]], { p: life.p, w: u * 0.3, alpha: 0.4, seed: 44 + side });
  });
  s.text('hand', { x, y: y + len * 0.45 + u * 5, size: u * 3.2, color: 'muted', at: at.arm });
  names.forEach(([name, color], i) => {
    const py = y + len * 0.3 - i * u * 11;
    s.draw({ x: x + side * wd * 0.45, y: py, at: at.names, dur: 0.6 + i * 0.4 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.6, life.p, CINNABAR, { alpha: 0.9, rings: 2 }));
    s.text(name, { x: x + side * (wd + u * 4), y: py, size: u * 4.4, color, align: side > 0 ? 'left' : 'right', at: at.names });
  });
}

/** Three stages of injury on a timeline; `hi` (0-2) highlights one. */
function stages(s, { hi = null, at = -1 } = {}) {
  const u = unit(s);
  const x0 = s.cx - s.safe.w * 0.4, x1 = s.cx + s.safe.w * 0.4, y = s.safe.top + u * 38;
  const marks = [[0, 'injury'], [0.18, 'about a week'], [0.55, 'about 3 weeks'], [0.75, '1 month']];
  s.draw({ at, ...(at === -1 ? {} : { dur: 1.2 }) }, (ctx, life) => brush(ctx, [[x0, y], [x0 + (x1 - x0) * life.p, y]], { w: u * 0.5, seed: 50 }));
  marks.forEach(([t, str]) => s.text(str, { x: x0 + (x1 - x0) * t, y: y + u * 6, size: u * 3.2, color: 'muted', at }));
  const segs = [[0, 0.18, CINNABAR, 'First', 'cool it', 'red'], [0.18, 0.55, HEX.metal, 'Second', 'move it', 'gray'], [0.55, 1, COLD, 'Third', 'warm it', 'blue']];
  segs.forEach(([a, b, color, name, what, text], i) => {
    const dim = hi !== null && hi !== i;
    const xa = x0 + (x1 - x0) * a, xb = x0 + (x1 - x0) * b;
    s.draw({ at, ...(at === -1 ? {} : { dur: 1 }) }, (ctx, life) => { ctx.save(); ctx.globalAlpha = (dim ? 0.12 : 0.35) * life.p; ctx.fillStyle = color; ctx.fillRect(xa + u, y - u * 9, xb - xa - u * 2, u * 7); ctx.restore(); });
    s.text(name, { x: (xa + xb) / 2, y: y - u * 14, size: u * 4.6, font: 'display', color: dim ? 'muted' : text, at });
    s.text(what, { x: (xa + xb) / 2, y: y - u * 5.5, size: u * 3.6, color: dim ? 'muted' : 'ink', at });
  });
}

/** Lines under the stage timeline. */
function stageRows(s, rows) {
  const u = unit(s);
  rows.forEach(([str, cue, c], i) => s.text(str, { x: s.cx - s.safe.w * 0.4, y: s.safe.top + u * (56 + i * 9), size: u * 4.2, align: 'left', color: c || 'ink', at: cue }));
}

/** Pressure on a hollow (Bu) or a mound (Xie). */
function pressGlyph(ctx, r, p, excess) {
  const pts = [];
  for (let t = 0; t <= 1.001; t += 0.04) pts.push([-r * 1.3 + t * r * 2.6, (excess ? -1 : 1) * Math.sin(Math.PI * t) * r * 0.45]);
  brush(ctx, pts, { p, w: r * 0.1, color: excess ? CINNABAR : COLD, seed: excess ? 61 : 60 });
  if (!excess) bloom(ctx, 0, r * 0.1, r * 0.35 * p, 1, HEX.earth, { alpha: 0.5, rings: 3 });
  else for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.4; brush(ctx, [[Math.cos(a) * r * 0.5, -r * 0.45 + Math.sin(a) * r * 0.5], [Math.cos(a) * r * (0.5 + 0.5 * p), -r * 0.45 + Math.sin(a) * r * (0.5 + 0.5 * p)]], { w: r * 0.06, color: CINNABAR, seed: 62 + i }); }
}

export default {
  // ---------- Four ways to assess ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Four ways to assess', '#four');
    s.text('read the inside from the outside', { y: s.safe.top + u * 16, size: u * 4.4, color: 'muted', at: '#outside' });
    fourRow(s);
  },

  // ---------- Looking ----------
  look(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    const [hx, hy] = F.at(150, 45);
    s.draw({ x: hx, y: hy, at: '#look', dur: 1.2 }, (ctx, life) => enso(ctx, u * 9, life.p, { w: u * 0.4, color: CINNABAR }));
    s.draw({ x: s.cx - s.safe.w * 0.42, y: s.safe.top + u * 10, at: '#look', dur: 1 }, (ctx, life) => GLYPH.look(ctx, u * 5, life.p));
    sidePanel(s, 'Looking', [['the face, eyes and ears', '#look'], ['the body', '#look'], ['the spirit and manner', '#look'], ['and the tongue', '#tongue', 'red']], { x: s.cx + s.safe.w * 0.02 });
  },

  tongue(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The tongue map', 0);
    tongueMap(s, s.cx - s.safe.w * 0.12, s.cy + u * 4, { map: '#map', tip: '#tip', lungs: '#lungs', center: '#center', sides: '#sides', root: '#root' });
    s.text('Handbook 3.59, Figure 21', { x: s.cx + s.safe.w * 0.42, y: s.safe.bottom - u * 3, size: u * 3.2, color: 'muted', align: 'right', at: '#map' });
  },

  // ---------- Listening and asking ----------
  listen(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx - s.safe.w * 0.24, y: s.cy, at: 0, dur: 1.4, box: { x: 0, y: 0, w: u * 40, h: u * 40, round: true } }, (ctx, life) => GLYPH.listen(ctx, u * 16, life.p));
    sidePanel(s, 'Listening, smelling', [['the voice and breath', '#listen'], ['a cough or hiccups', '#listen'], ['sounds from the belly', '#listen'], ['odors', '#listen']], { x: s.cx + s.safe.w * 0.02 });
  },

  ask(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Asking');
    s.text('how it began · life, surroundings, emotions, family', { y: s.safe.top + u * 17, size: u * 4.2, at: '#ask' });
    s.text('goal: find the cause, then remove or reduce it together', { y: s.safe.top + u * 25, size: u * 4.2, color: 'red', at: '#goal' });
    const qs = ['chills and fever', 'sweating', 'head and body', 'chest and abdomen', 'appetite and taste', 'stools and urine', 'sleep', 'eyes and ears', 'thirst', 'pain', 'medical history'];
    qs.forEach((q, i) => {
      const col = i < 6 ? 0 : 1, row = i < 6 ? i : i - 6;
      s.text(q, { x: s.cx + (col ? s.safe.w * 0.06 : -s.safe.w * 0.3), y: s.safe.top + u * (38 + row * 8.5), size: u * 4.4, align: 'left', at: '#ten' });
    });
  },

  // ---------- Palpating ----------
  feel(s) {
    const u = unit(s);
    s.camera([]);
    const F = figurePair(s);
    const [lx, ly] = F.front.at(205, 440);
    s.draw({ x: lx, y: ly, at: '#local', dur: 1 }, (ctx, life) => bloom(ctx, 0, 0, u * 3.5, life.p, CINNABAR, { alpha: 0.5, rings: 3 }));
    for (const gy of [175, 215, 255, 290]) {
      const [x, y] = F.front.at(150 + (gy > 250 ? 0 : 30), gy);
      s.draw({ x, y, at: '#mushu', dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.2, life.p, HEX.earth, { alpha: 0.9, rings: 2 }));
    }
    for (let gy = 150; gy <= 330; gy += 22) for (const sd of [-1, 1]) {
      const [x, y] = F.back.at(150 + sd * 18, gy);
      s.draw({ x, y, at: '#mushu', dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 1, life.p, HEX.water, { alpha: 0.9, rings: 2 }));
    }
    const [wx, wy] = F.front.at(255, 395);
    s.draw({ x: wx, y: wy, at: '#pulse', dur: 1 }, (ctx, life) => enso(ctx, u * 3, life.p, { w: u * 0.35, color: CINNABAR }));
    sidePanel(s, 'Palpating', [['a painful, swollen or hot area', '#local', 'red'], ['Mu points on the front', '#mushu', '#866923'], ['Shu points on the back', '#mushu', 'blue'], ['the pulse at the wrist', '#pulse', 'red']]);
  },

  pulse(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Three positions on each wrist', '#three');
    wrist(s, s.cx - s.safe.w * 0.16, s.cy + u * 6, -1, [['Lungs', 'gray'], ['Spleen', '#866923'], ['Kidney', 'blue']], { arm: '#three', names: '#right' });
    wrist(s, s.cx + s.safe.w * 0.16, s.cy + u * 6, 1, [['Heart', 'red'], ['Liver', 'green'], ['Kidney', 'blue']], { arm: '#three', names: '#left' });
    s.text('right wrist', { x: s.cx - s.safe.w * 0.16, y: s.safe.top + u * 18, size: u * 4.4, font: 'display', at: '#right' });
    s.text('left wrist', { x: s.cx + s.safe.w * 0.16, y: s.safe.top + u * 18, size: u * 4.4, font: 'display', at: '#left' });
  },

  // ---------- Bu and Xie ----------
  buxie(s) { buxieCard(s); },
  'buxie-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Bu and Xie');
    const rows = [['deficient, hollow', 'excess'], ['tonify', 'sedate'], ['call Qi to the point', 'empty the point'], ['bring Yang', 'bring Yin'], ['raise activity', 'calm activity'], ['mild stimulation', 'strong stimulation']];
    const lx = s.cx - s.safe.w * 0.2, rx = s.cx + s.safe.w * 0.2;
    s.text('Bu', { x: lx, y: s.safe.top + u * 20, size: u * 7, font: 'display', color: 'blue', at: '#bu' });
    s.text('Xie', { x: rx, y: s.safe.top + u * 20, size: u * 7, font: 'display', color: 'red', at: '#xie' });
    rows.forEach(([a, b], i) => {
      const y = s.safe.top + u * (33 + i * 9);
      s.text(a, { x: lx, y, size: u * 4.4, at: '#bu' });
      s.text(b, { x: rx, y, size: u * 4.4, at: '#xie' });
    });
  },
  'buxie-3'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Moving Qi between the layers');
    const top = s.cy - u * 18, bot = s.cy + u * 18;
    s.draw({ at: '#depth', dur: 1.2 }, (ctx, life) => {
      brush(ctx, [[s.cx - s.safe.w * 0.35, top], [s.cx + s.safe.w * 0.35, top]], { p: life.p, w: u * 0.5, seed: 70 });
      brush(ctx, [[s.cx - s.safe.w * 0.35, bot], [s.cx + s.safe.w * 0.35, bot]], { p: life.p, w: u * 0.5, alpha: 0.4, seed: 71 });
    });
    s.text('surface (Wei Qi)', { x: s.cx + s.safe.w * 0.36, y: top - u * 4, size: u * 3.6, color: 'muted', align: 'right', at: '#depth' });
    s.text('interior', { x: s.cx + s.safe.w * 0.36, y: bot + u * 5, size: u * 3.6, color: 'muted', align: 'right', at: '#depth' });
    const arrow = (x, down, color, cue, seed) => s.draw({ at: cue, dur: 1.4 }, (ctx, life) => {
      const y0 = down ? top + u * 3 : bot - u * 3, y1 = y0 + (down ? 1 : -1) * (bot - top - u * 6) * life.p;
      brush(ctx, [[x, y0], [x, y1]], { w: u * 0.8, color, seed });
      if (life.p > 0.95) brush(ctx, [[x - u * 2.5, y1 - (down ? 1 : -1) * u * 3], [x, y1], [x + u * 2.5, y1 - (down ? 1 : -1) * u * 3]], { w: u * 0.8, color, seed: seed + 1 });
    });
    arrow(s.cx - s.safe.w * 0.15, true, COLD, '#bu', 72);
    arrow(s.cx + s.safe.w * 0.1, false, CINNABAR, '#xie', 74);
    s.text('Bu: inward', { x: s.cx - s.safe.w * 0.15, y: s.safe.bottom - u * 8, size: u * 5, font: 'display', color: 'blue', at: '#bu' });
    s.text('Xie: outward', { x: s.cx + s.safe.w * 0.1, y: s.safe.bottom - u * 8, size: u * 5, font: 'display', color: 'red', at: '#xie' });
    s.text('fill it up · empty it out', { y: s.safe.bottom - u * 1, size: u * 4.2, color: 'muted', at: '#fill' });
  },

  // ---------- Jinshang ----------
  jinshang(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Jinshang');
    s.text('injury to ligaments, tendons and muscles', { y: s.safe.top + u * 15, size: u * 4.4, color: 'muted', at: '#name' });
    stages(s, { at: '#name' });
  },
  'jinshang-2'(s) {
    s.camera([]);
    heading(s, 'Jinshang', -1);
    stages(s, { hi: null });
    stageRows(s, [['First: 4 to 7 days (2 to 3 if light)', '#one', 'red'], ['swelling, pain, redness; cooling liniments and topicals only', '#one'], ['Second: up to about 3 weeks', '#two', 'gray'], ['milder; Qi and Blood stuck; massage, steam, soaks, compresses', '#two']]);
  },
  'jinshang-3'(s) {
    s.camera([]);
    heading(s, 'Jinshang', -1);
    stages(s, { hi: 2 });
    stageRows(s, [['Third: from about a month', '#three', 'blue'], ['swelling and redness gone; aching and stiffness remain, worse in the cold', '#three'], ['move Qi, warm away cold and damp, soothe the sinews', '#tools'], ['massage, moxibustion, plasters, steams, soaks', '#tools']]);
  },

  // ---------- Moxibustion and food ----------
  moxa(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx - s.safe.w * 0.24, y = s.cy;
    s.draw({ x, y, at: '#moxa', dur: 2, box: { x: 0, y: 0, w: u * 40, h: u * 50, round: false } }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#8a7a5c'; ctx.fillRect(-u * 2.2, -u * 22, u * 4.4, u * 22); ctx.restore();
      bloom(ctx, 0, u * 1, u * 2.5, life.p, CINNABAR, { alpha: 0.9, rings: 2 });
      for (let i = 0; i < 3; i++) { const pts = []; for (let t = 0; t <= 1; t += 0.1) pts.push([Math.sin(t * 6 + i * 2) * u * 1.5, -u * 23 - t * u * 10 * life.p - i * u]); brush(ctx, pts, { w: u * 0.25, alpha: 0.3, seed: 80 + i }); }
      bloom(ctx, 0, u * 16, u * 9 * life.p, 1, CINNABAR, { alpha: 0.25, rings: 4 });
      brush(ctx, [[-u * 18, u * 16], [u * 18, u * 16]], { p: life.p, w: u * 0.5, seed: 84 });
    });
    s.text('skin', { x: x + u * 20, y: y + u * 16, size: u * 3.4, color: 'muted', align: 'left', at: '#moxa' });
    sidePanel(s, 'Moxibustion', [['heat, applied directly or indirectly', '#moxa'], ['Yang', '#yang', 'red'], ['warms, tonifies, disperses', '#yang'], ['suits Bu: deficient conditions', '#yang', 'blue']], { x: s.cx + s.safe.w * 0.02 });
  },

  food(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Food');
    const natures = [['hot', CINNABAR, 'red'], ['warm', '#c98a5a', '#9a5a2a'], ['neutral', HEX.earth, '#866923'], ['cool', '#6f8fb0', 'blue'], ['cold', COLD, 'blue']];
    const xs = s.row(5, { width: s.safe.w * 0.6 });
    natures.forEach(([n, c, t], i) => {
      s.draw({ x: xs[i], y: s.safe.top + u * 22, at: '#natures', dur: 0.5 + i * 0.2 }, (ctx, life) => bloom(ctx, 0, 0, u * 3, life.p, c, { alpha: 0.7, rings: 3 }));
      s.text(n, { x: xs[i], y: s.safe.top + u * 29, size: u * 4, color: t, at: '#natures' });
    });
    s.text('if it is cold, warm it; if it is hot, cool it', { y: s.safe.top + u * 38, size: u * 4.6, font: 'display', at: '#rule' });
    const tastes = [['salty', 'Kidney', 'blue'], ['sour', 'Liver', 'green'], ['bitter', 'Heart', 'red'], ['sweet', 'Spleen', '#866923'], ['pungent', 'Lungs', 'gray']];
    tastes.forEach(([tst, org, c], i) => {
      s.text(tst, { x: xs[i], y: s.safe.top + u * 51, size: u * 4.4, font: 'display', color: c, at: '#tastes' });
      s.text(org, { x: xs[i], y: s.safe.top + u * 58, size: u * 4, at: '#tastes' });
    });
    s.text('Qi moves up · down · outward · inward', { y: s.safe.top + u * 72, size: u * 4.2, color: 'muted', at: '#move' });
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    fourRow(s, { at: '#four', y: s.safe.top + u * 26 });
    s.text('Bu fills what is deficient · Xie empties what is in excess', { y: s.safe.top + u * 54, size: u * 4.6, at: '#buxie' });
    s.text('injuries: cool, then move, then warm', { y: s.safe.top + u * 64, size: u * 4.6, at: '#stages' });
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    fourRow(s, { at: -1, y: s.safe.top + u * 26 });
    s.text('A traditional framework for bodywork, not a medical diagnosis. When in doubt, check it out.', { y: s.safe.top + u * 58, size: u * 4, color: 'red', at: '#care' });
    s.text('Study site: questions on all of these in the Study tab', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', at: '#site' });
  },
};

/** Bu and Xie side by side: a hollow filled, a mound emptied. */
function buxieCard(s) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Bu and Xie', '#principles');
  const lx = s.cx - s.safe.w * 0.2, rx = s.cx + s.safe.w * 0.2, y = s.cy - u * 4;
  s.draw({ x: lx, y, at: '#principles', dur: 1.4, box: { x: 0, y: 0, w: u * 28, h: u * 20, round: false } }, (ctx, life) => pressGlyph(ctx, u * 9, life.p, false));
  s.draw({ x: rx, y, at: '#principles', dur: 1.4, box: { x: 0, y: 0, w: u * 28, h: u * 20, round: false } }, (ctx, life) => pressGlyph(ctx, u * 9, life.p, true));
  s.text('Bu · tonify', { x: lx, y: y + u * 14, size: u * 6, font: 'display', color: 'blue', at: '#principles' });
  s.text('Xie · sedate', { x: rx, y: y + u * 14, size: u * 6, font: 'display', color: 'red', at: '#principles' });
  s.text('knowing them keeps you from making a condition worse', { y: s.safe.bottom - u * 6, size: u * 4.4, color: 'muted', at: '#why' });
}

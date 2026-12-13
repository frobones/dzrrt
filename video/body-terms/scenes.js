// Scenes for "Body Terms": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js), copied into lib/ by
// tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, brush, bloom, unit, heading } from './lib/ink.js';
import { figure, drawFigure, traceChannel, sidePanel, HEX, chText } from './lib/trace.js';

const BLUE = '#3c5f8f';

/** A straight arrow from a to b, drawn in on `at`. */
function arrow(s, a, b, { at = 0, color = INK, w = 0.6, seed = 1, both = false, dur = 1 } = {}) {
  const u = unit(s);
  const head = (ctx, [x0, y0], [x1, y1]) => {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    brush(ctx, [[x1 - ux * u * 3 - uy * u * 2, y1 - uy * u * 3 + ux * u * 2], [x1, y1], [x1 - ux * u * 3 + uy * u * 2, y1 - uy * u * 3 - ux * u * 2]], { w: u * w, color, seed: seed + 1 });
  };
  s.draw({ at, ...(at === -1 ? {} : { dur }) }, (ctx, life) => {
    const m = [a[0] + (b[0] - a[0]) * life.p, a[1] + (b[1] - a[1]) * life.p];
    brush(ctx, [a, m], { w: u * w, color, seed });
    if (life.p > 0.95) { head(ctx, a, b); if (both) head(ctx, b, a); }
  });
}

/**
 * A joint demo: a fixed segment from the joint at angle `base`, and a moving segment that
 * sweeps from angle a0 to a1 (radians, 0 = right, clockwise positive since y points down).
 * The start position stays as a faint ghost, with an arc showing the path.
 */
function jointDemo(s, x, y, { base, a0, a1, at, color = CINNABAR, len = 14, len2 = null, label = null, seed = 1 }) {
  const u = unit(s);
  const L1 = u * len, L2 = u * (len2 ?? len);
  s.draw({ x, y, at, dur: 2, box: { x: 0, y: 0, w: u * (len + (len2 ?? len)) * 2.2, h: u * (len + (len2 ?? len)) * 2.2, round: true } }, (ctx, life) => {
    const p = Math.min(1, life.p * 1.15);
    const a = a0 + (a1 - a0) * p;
    brush(ctx, [[Math.cos(base) * L1, Math.sin(base) * L1], [0, 0]], { w: u * 1.4, seed });
    brush(ctx, [[0, 0], [Math.cos(a0) * L2, Math.sin(a0) * L2]], { w: u * 1.4, alpha: 0.18, seed: seed + 1 });
    brush(ctx, [[0, 0], [Math.cos(a) * L2, Math.sin(a) * L2]], { w: u * 1.4, color, seed: seed + 2 });
    bloom(ctx, 0, 0, u * 1.3, 1, INK, { alpha: 0.9, rings: 2 });
    const arc = [];
    const n = 16;
    for (let i = 0; i <= n; i++) { const t = a0 + ((a - a0) * i) / n; arc.push([Math.cos(t) * L2 * 0.6, Math.sin(t) * L2 * 0.6]); }
    if (Math.abs(a - a0) > 0.05) brush(ctx, arc, { w: u * 0.35, color, alpha: 0.7, seed: seed + 3 });
  });
  if (label) s.text(label, { x, y: y + u * (len + 6), size: u * 4.4, font: 'display', color: color === CINNABAR ? 'red' : 'blue', at });
}

/** A pair of joint demos side by side, with their names and a heading. */
function movePair(s, title, left, right, { at = 0 } = {}) {
  const u = unit(s);
  heading(s, title, at);
  jointDemo(s, s.cx - s.safe.w * 0.22, s.cy, { ...left, color: CINNABAR, seed: 10 });
  jointDemo(s, s.cx + s.safe.w * 0.22, s.cy, { ...right, color: BLUE, seed: 20 });
  s.text(left.name, { x: s.cx - s.safe.w * 0.22, y: s.cy + u * 26, size: u * 5.4, font: 'display', color: 'red', at: left.at });
  s.text(right.name, { x: s.cx + s.safe.w * 0.22, y: s.cy + u * 26, size: u * 5.4, font: 'display', color: 'blue', at: right.at });
  if (left.what) s.text(left.what, { x: s.cx - s.safe.w * 0.22, y: s.cy + u * 33, size: u * 3.8, color: 'muted', at: left.at });
  if (right.what) s.text(right.what, { x: s.cx + s.safe.w * 0.22, y: s.cy + u * 33, size: u * 3.8, color: 'muted', at: right.at });
}

const D = Math.PI / 180;

export default {
  // ---------- Why the words matter ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    const words = [['superior', 150, -10], ['inferior', 150, 655], ['medial', 150, 300], ['lateral', 275, 300], ['proximal', 250, 210], ['distal', 262, 400]];
    words.forEach(([w, gx, gy], i) => { const [x, y] = F.at(gx, gy); s.text(w, { x: x + (gx > 200 ? u * 4 : 0), y, size: u * 3.4, color: i % 2 ? 'blue' : 'red', align: gx > 200 ? 'left' : 'center', at: '#lang' }); });
    sidePanel(s, 'Body Terms', [['anatomy’s language for place and movement', '#lang'], ['on the anatomy exam', '#exam', 'red'], ['the worksheets ask you to define it', '#exam'], ['every word starts from one pose', '#start']], { x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },

  // ---------- Anatomical position ----------
  position(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    for (const sd of [-1, 1]) { const [x, y] = F.at(150 + sd * 112, 395); s.draw({ x, y, at: '#arms', dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 2.2, life.p, CINNABAR, { alpha: 0.5, rings: 3 })); }
    const [rx, ry] = F.at(15, 120), [lx] = F.at(285, 120);
    s.text('client’s right', { x: rx, y: ry, size: u * 3.6, color: 'red', align: 'right', at: '#right' });
    s.text('client’s left', { x: lx, y: ry, size: u * 3.6, color: 'blue', align: 'left', at: '#right' });
    sidePanel(s, 'Anatomical position', [['upright, facing forward', '#stand'], ['arms at the sides, palms forward', '#arms', 'red'], ['legs together, feet forward', '#legs'], ['every direction is read from this pose', '#always'], ['right and left are the client’s', '#right', 'red']], { x: s.cx + s.safe.w * 0.04, width: 0.44 });
  },

  tam(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx - s.safe.w * 0.24, top = s.safe.top + u * 14, bot = s.safe.bottom - u * 8;
    s.draw({ x, y: 0, at: '#up', dur: 1.6 }, (ctx, life) => {
      const hy = top + u * 22;
      bloom(ctx, 0, hy, u * 4.5, life.p, INK, { alpha: 0.9, rings: 2 });
      brush(ctx, [[0, hy + u * 5], [0, hy + u * 36]], { p: life.p, w: u * 1.2, seed: 1 });
      brush(ctx, [[-u * 10, top], [-u * 7, hy - u * 2], [0, hy + u * 9]], { p: life.p, w: u * 1.1, seed: 2 });
      brush(ctx, [[u * 10, top], [u * 7, hy - u * 2], [0, hy + u * 9]], { p: life.p, w: u * 1.1, seed: 3 });
      brush(ctx, [[0, hy + u * 36], [-u * 7, bot]], { p: life.p, w: u * 1.1, seed: 4 });
      brush(ctx, [[0, hy + u * 36], [u * 7, bot]], { p: life.p, w: u * 1.1, seed: 5 });
    });
    arrow(s, [x - u * 22, bot], [x - u * 22, top], { at: '#flow', color: BLUE, seed: 10, dur: 1.6 });
    arrow(s, [x + u * 22, top], [x + u * 22, bot], { at: '#flow', color: CINNABAR, seed: 12, dur: 1.6 });
    s.text('heaven', { x, y: top - u * 6, size: u * 4, color: 'muted', at: '#up' });
    s.text('earth', { x, y: bot + u * 6, size: u * 4, color: 'muted', at: '#up' });
    sidePanel(s, 'Asian medicine’s pose', [['hands raised above the head', '#up'], ['Yin channels flow up, earth to heaven', '#flow', 'blue'], ['Yang channels flow down', '#flow', 'red']], { x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },

  // ---------- Planes ----------
  planes(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    const K = F.K;
    const plane = (cue, color, pts) => s.draw({ x: F.x, y: F.y, at: cue, dur: 1.2 }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = 0.22 * life.p; ctx.fillStyle = color;
      ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * K, py * K) : ctx.moveTo(px * K, py * K))); ctx.closePath(); ctx.fill(); ctx.restore();
      brush(ctx, pts.concat([pts[0]]).map(([px, py]) => [px * K, py * K]), { p: life.p, w: u * 0.3, color, alpha: 0.7, seed: 30 });
    });
    plane('#sag', HEX.wood, [[-12, -340], [12, -320], [12, 340], [-12, 320]]);
    plane('#front', HEX.water, [[-190, -300], [170, -300], [190, 300], [-170, 300]]);
    plane('#trans', CINNABAR, [[-170, -40], [150, -40], [170, 20], [-150, 20]]);
    sidePanel(s, 'Three planes', [['sagittal: left from right', '#sag', 'green'], ['median plane: down the exact middle', '#sag'], ['frontal (coronal): front from back', '#front', 'blue'], ['transverse: upper from lower', '#trans', 'red']], { x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },

  // ---------- Directions ----------
  directions(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    const [sx, sy] = F.at(-20, 60), [ix, iy] = F.at(-20, 580);
    arrow(s, [sx, (sy + iy) / 2], [sx, sy], { at: '#sup', color: CINNABAR, seed: 1 });
    arrow(s, [ix, (sy + iy) / 2], [ix, iy], { at: '#sup', color: BLUE, seed: 3 });
    s.text('superior', { x: sx, y: sy - u * 4, size: u * 3.6, color: 'red', at: '#sup' });
    s.text('inferior', { x: ix, y: iy + u * 4, size: u * 3.6, color: 'blue', at: '#sup' });
    const [mx, my] = F.at(150, 250), [lx2] = F.at(330, 250);
    arrow(s, [(mx + lx2) / 2, my], [mx + u * 2, my], { at: '#med', color: CINNABAR, seed: 5 });
    arrow(s, [(mx + lx2) / 2, my], [lx2, my], { at: '#med', color: BLUE, seed: 7 });
    s.text('medial', { x: mx + u * 3, y: my - u * 7, size: u * 3.6, color: 'red', at: '#med' });
    s.text('lateral', { x: lx2, y: my - u * 4, size: u * 3.6, color: 'blue', at: '#med' });
    sidePanel(s, 'Directions', [['superior: toward the head', '#sup', 'red'], ['inferior: toward the feet', '#sup', 'blue'], ['anterior: the front', '#ant', 'red'], ['posterior: the back', '#ant', 'blue'], ['medial: toward the midline', '#med', 'red'], ['lateral: away from it', '#med', 'blue']], { x: s.cx + s.safe.w * 0.04, width: 0.44 });
  },

  'directions-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.32);
    drawFigure(s, F, 0);
    const [px, py] = F.at(218, 175), [dx, dy] = F.at(262, 400);
    arrow(s, [(px + dx) / 2 + u * 6, (py + dy) / 2], [px + u * 6, py], { at: '#prox', color: CINNABAR, seed: 1 });
    arrow(s, [(px + dx) / 2 + u * 6, (py + dy) / 2], [dx + u * 6, dy], { at: '#prox', color: BLUE, seed: 3 });
    s.text('proximal', { x: px + u * 9, y: py, size: u * 3.6, color: 'red', align: 'left', at: '#prox' });
    s.text('distal', { x: dx + u * 9, y: dy, size: u * 3.6, color: 'blue', align: 'left', at: '#prox' });
    const bx = s.cx - s.safe.w * 0.05, by = s.cy - u * 10, bw = u * 30;
    const layers = [['skin', '#d9b8a0'], ['muscle', '#c97a6a'], ['bone', '#e8e0cc']];
    layers.forEach(([name, color], i) => {
      s.draw({ at: '#sup', dur: 0.6 + i * 0.3 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.8 * life.p; ctx.fillStyle = color; ctx.fillRect(bx, by + i * u * 8, bw, u * 8); ctx.restore(); });
      s.text(name, { x: bx + bw + u * 3, y: by + i * u * 8 + u * 4, size: u * 3.6, align: 'left', at: '#sup' });
    });
    s.text('superficial', { x: bx + bw / 2, y: by - u * 4, size: u * 3.8, color: 'red', at: '#sup' });
    s.text('deep', { x: bx + bw / 2, y: by + u * 29, size: u * 3.8, color: 'blue', at: '#sup' });
    sidePanel(s, null, [['proximal: nearer the trunk', '#prox', 'red'], ['distal: farther from it', '#prox', 'blue'], ['elbow: proximal to the wrist', '#prox'], ['superficial: near the skin', '#sup', 'red'], ['deep: farther below it', '#sup', 'blue']], { x: s.cx + s.safe.w * 0.2, width: 0.3 });
  },

  'directions-3'(s) {
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F, 0);
    const figs = { front: F };
    for (const k of ['SP', 'LV']) traceChannel(s, figs, k, { at: '#yin', dur: 3, w: 0.7 });
    for (const k of ['ST', 'GB']) traceChannel(s, figs, k, { at: '#yang', dur: 3, w: 0.7 });
    sidePanel(s, 'Words on the channels', [['Yin channels: medial side of the limbs', '#yin', 'blue'], ['Yang channels: lateral and back', '#yang', 'red'], ['Spleen, Liver: medial lower leg', '#ex', chText('SP')], ['Stomach, Gall Bladder: lateral', '#ex', chText('GB')]], { sub: 'general TCM, outside the course material', at: '#channels', x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },

  // ---------- Movements ----------
  moves(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Movements at the joints', '#joints');
    jointDemo(s, s.cx - s.safe.w * 0.32, s.cy, { base: -90 * D, a0: 90 * D, a1: -60 * D, at: '#flex', color: CINNABAR, seed: 10 });
    jointDemo(s, s.cx - s.safe.w * 0.12, s.cy, { base: -90 * D, a0: -60 * D, a1: 90 * D, at: '#flex', color: BLUE, seed: 20 });
    jointDemo(s, s.cx + s.safe.w * 0.12, s.cy - u * 10, { base: 180 * D, a0: 90 * D, a1: 0, at: '#abd', color: CINNABAR, seed: 30 });
    jointDemo(s, s.cx + s.safe.w * 0.32, s.cy - u * 10, { base: 180 * D, a0: 0, a1: 90 * D, at: '#abd', color: BLUE, seed: 40 });
    const lab = [['Flexion', -0.32, 'red', '#flex'], ['Extension', -0.12, 'blue', '#flex'], ['Abduction', 0.12, 'red', '#abd'], ['Adduction', 0.32, 'blue', '#abd']];
    lab.forEach(([n, dx, c, cue]) => s.text(n, { x: s.cx + s.safe.w * dx, y: s.cy + u * 24, size: u * 5, font: 'display', color: c, at: cue }));
    s.text('angle smaller · angle larger', { x: s.cx - s.safe.w * 0.22, y: s.cy + u * 32, size: u * 3.8, color: 'muted', at: '#flex' });
    s.text('away from the midline · toward it', { x: s.cx + s.safe.w * 0.22, y: s.cy + u * 32, size: u * 3.8, color: 'muted', at: '#abd' });
  },

  'moves-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Rotation, circles, lifting', 0);
    const cols = [-0.3, 0, 0.3].map((d) => s.cx + s.safe.w * d);
    s.draw({ x: cols[0], y: s.cy, at: '#rot', dur: 2 }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 2, 1, INK, { alpha: 0.9, rings: 2 });
      const a = -Math.PI / 2 + life.p * 1.2;
      brush(ctx, [[0, 0], [Math.cos(a) * u * 14, Math.sin(a) * u * 14]], { w: u * 1.3, color: CINNABAR, seed: 1 });
      brush(ctx, [[0, 0], [0, -u * 14]], { w: u * 1.3, alpha: 0.18, seed: 2 });
      const arc = []; for (let t = -Math.PI / 2; t <= a; t += 0.06) arc.push([Math.cos(t) * u * 9, Math.sin(t) * u * 9]);
      if (arc.length > 1) brush(ctx, arc, { w: u * 0.35, color: CINNABAR, seed: 3 });
    });
    s.text('seen from above', { x: cols[0], y: s.cy + u * 8, size: u * 3.2, color: 'muted', at: '#rot' });
    s.draw({ x: cols[1], y: s.cy, at: '#circ', dur: 2 }, (ctx, life) => {
      brush(ctx, [[0, -u * 16], [Math.sin(life.p * TAU) * u * 8, Math.cos(life.p * TAU) * u * 3 - u * 1]], { w: u * 1.2, color: BLUE, seed: 5 });
      const ring = []; for (let t = 0; t <= life.p * TAU; t += 0.1) ring.push([Math.sin(t) * u * 8, Math.cos(t) * u * 3 - u * 1]);
      if (ring.length > 1) brush(ctx, ring, { w: u * 0.4, color: BLUE, seed: 6 });
      bloom(ctx, 0, -u * 16, u * 1.6, 1, INK, { alpha: 0.9, rings: 2 });
    });
    s.draw({ x: cols[2], y: s.cy, at: '#elev', dur: 2 }, (ctx, life) => {
      const lift = Math.sin(life.p * Math.PI) * u * 4;
      bloom(ctx, 0, -u * 12, u * 4, 1, INK, { alpha: 0.85, rings: 2 });
      brush(ctx, [[-u * 14, -u * 2 - lift], [-u * 3, -u * 6], [u * 3, -u * 6], [u * 14, -u * 2 - lift]], { w: u * 1.2, seed: 7 });
    });
    arrow(s, [cols[2] + u * 18, s.cy + u * 2], [cols[2] + u * 18, s.cy - u * 8], { at: '#elev', color: CINNABAR, seed: 8 });
    const lab = [['Lateral · medial', 'rotation', cols[0], '#rot'], ['Circumduction', 'the end traces a circle', cols[1], '#circ'], ['Elevation · depression', 'a shrug lifts, then lowers', cols[2], '#elev']];
    lab.forEach(([n, w, x, cue]) => { s.text(n, { x, y: s.cy + u * 20, size: u * 4.8, font: 'display', at: cue }); s.text(w, { x, y: s.cy + u * 27, size: u * 3.8, color: 'muted', at: cue }); });
  },

  'moves-3'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Forearm, ankle, foot, shoulder blades', 0);
    const xs = [-0.33, -0.11, 0.11, 0.33].map((d) => s.cx + s.safe.w * d);
    const palm = (ctx, flip, color) => {
      const w = u * 6 * Math.abs(Math.cos(flip)), face = Math.cos(flip) > 0;
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = face ? color : '#b9ad98';
      ctx.beginPath(); ctx.ellipse(0, 0, Math.max(u * 0.6, w), u * 8, 0, 0, TAU); ctx.fill(); ctx.restore();
    };
    s.draw({ x: xs[0], y: s.cy, at: '#pro', dur: 2.4 }, (ctx, life) => palm(ctx, life.p * Math.PI, CINNABAR));
    s.text('palm forward ↔ back', { x: xs[0], y: s.cy + u * 13, size: u * 3.6, color: 'muted', at: '#pro' });
    jointDemo(s, xs[1], s.cy - u * 6, { base: -90 * D, a0: 0, a1: -30 * D, at: '#dorsi', color: CINNABAR, len: 12, len2: 9, seed: 50 });
    s.draw({ x: xs[2], y: s.cy, at: '#inv', dur: 2 }, (ctx, life) => {
      const a = Math.sin(life.p * TAU) * 0.35;
      ctx.save(); ctx.rotate(a);
      brush(ctx, [[-u * 7, 0], [u * 7, 0]], { w: u * 1.6, color: BLUE, seed: 60 });
      ctx.restore();
      brush(ctx, [[0, -u * 14], [0, -u * 2]], { w: u * 1.3, seed: 61 });
    });
    s.text('sole in ↔ out', { x: xs[2], y: s.cy + u * 13, size: u * 3.6, color: 'muted', at: '#inv' });
    s.draw({ x: xs[3], y: s.cy, at: '#prot', dur: 2 }, (ctx, life) => {
      const d = u * (3 + Math.sin(life.p * Math.PI) * 4);
      bloom(ctx, 0, -u * 6, u * 3, 1, INK, { alpha: 0.6, rings: 2 });
      for (const sd of [-1, 1]) brush(ctx, [[sd * d, -u * 2], [sd * (d + u * 6), u * 6]], { w: u * 1.3, color: CINNABAR, seed: 62 + sd });
    });
    s.text('blades apart ↔ together', { x: xs[3], y: s.cy + u * 13, size: u * 3.6, color: 'muted', at: '#prot' });
    const lab = [['Supination · pronation', xs[0], '#pro'], ['Dorsiflexion · plantarflexion', xs[1], '#dorsi'], ['Inversion · eversion', xs[2], '#inv'], ['Protraction · retraction', xs[3], '#prot']];
    lab.forEach(([n, x, cue]) => s.text(n, { x, y: s.cy + u * 22, size: u * 3.8, font: 'display', at: cue, maxWidth: s.safe.w * 0.2 }));
  },

  // ---------- Recap ----------
  recap(s) { recapScene(s, false); },
  closing(s) { recapScene(s, true); },
};

/** The recap list, with the site pointer on the closing scene. */
function recapScene(s, closing) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Recap', closing ? -1 : '#recap');
  const rows = [['start from the anatomical position', '#pose'], ['the client’s right and left', '#pose'], ['planes: sagittal · frontal · transverse', '#planes'], ['directions in pairs', '#pairs'], ['movements in opposite pairs', '#moves']];
  rows.forEach(([str, cue], i) => s.text(str, { y: s.safe.top + u * (24 + i * 10), size: u * 4.8, at: closing ? -1 : cue }));
  if (closing) s.text('Study site: the Body Terms tab animates every movement', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', color: 'red', at: '#site' });
}

// Scenes for "Bodywork Traditions and DZRRT": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js), copied into lib/ by
// tools/video/sync_shared.mjs.
import { CINNABAR, brush, enso, bloom, unit, heading } from './lib/ink.js';
import { figure, figurePair, drawFigure, traceChannel, markPoint, sidePanel, HEX } from './lib/trace.js';

/** Three brushed pillars with their names; `hi` keeps one at full strength. */
function pillars(s, { at = null, hi = null } = {}) {
  const u = unit(s);
  const xs = s.row(3, { width: s.safe.w * 0.6 });
  const names = [['Herbs', '#herbs', HEX.wood], ['Bodywork', '#body', CINNABAR], ['Acupuncture', '#needles', HEX.water]];
  const top = s.safe.top + u * 22, bot = s.safe.bottom - u * 18;
  s.draw({ at: at ?? '#pillars', ...(at === -1 ? {} : { dur: 1 }) }, (ctx, life) => brush(ctx, [[xs[0] - u * 14, top - u * 2], [xs[2] + u * 14, top - u * 2]], { p: life.p, w: u * 1.4, seed: 1 }));
  names.forEach(([n, cue, color], i) => {
    const when = at ?? cue, dim = hi !== null && hi !== i;
    s.draw({ at: when, ...(when === -1 ? {} : { dur: 1.2 }) }, (ctx, life) => brush(ctx, [[xs[i], top], [xs[i], top + (bot - top) * life.p]], { w: u * 3, color, alpha: dim ? 0.25 : 0.85, seed: 2 + i }));
    s.text(n, { x: xs[i], y: bot + u * 7, size: u * 5.4, font: 'display', color: dim ? 'muted' : 'ink', at: when });
  });
}

/** A small bottle glyph for a topical. */
function bottle(s, x, y, at, color) {
  const u = unit(s);
  s.draw({ x, y, at, dur: 0.8 }, (ctx, life) => {
    brush(ctx, [[-u * 1.2, -u * 4], [-u * 1.2, -u * 2.6], [-u * 2.6, -u * 1.4], [-u * 2.6, u * 3.4], [u * 2.6, u * 3.4], [u * 2.6, -u * 1.4], [u * 1.2, -u * 2.6], [u * 1.2, -u * 4]], { p: life.p, w: u * 0.35, seed: 9 });
    ctx.save(); ctx.globalAlpha = 0.45 * life.p; ctx.fillStyle = color; ctx.fillRect(-u * 2.3, 0, u * 4.6, u * 3.2); ctx.restore();
  });
}

/** Rows of a bottle, a name and what it is for. */
function topicalRows(s, rows) {
  const u = unit(s);
  rows.forEach(([name, what, cue, color], i) => {
    const y = s.safe.top + u * (30 + i * 14);
    bottle(s, s.cx - s.safe.w * 0.4, y, cue, color);
    s.text(name, { x: s.cx - s.safe.w * 0.35, y, size: u * 5, font: 'display', align: 'left', at: cue });
    s.text(what, { x: s.cx - s.safe.w * 0.08, y, size: u * 4.2, align: 'left', at: cue, maxWidth: s.safe.w * 0.5 });
  });
}

/** Two titled columns of lines. */
function columns(s, left, right) {
  const u = unit(s);
  [[left, s.cx - s.safe.w * 0.22], [right, s.cx + s.safe.w * 0.2]].forEach(([col, x]) => {
    s.text(col.title, { x, y: s.safe.top + u * 20, size: u * 6, font: 'display', color: col.color, at: col.cue });
    col.lines.forEach(([str, cue], i) => s.text(str, { x, y: s.safe.top + u * (32 + i * 9), size: u * 4.3, at: cue ?? col.cue }));
  });
}

/** Arrows along an arm and leg of the figure: toward the heart (`toward`) or away from it. */
function flowArrows(s, F, toward, at, color) {
  const u = unit(s);
  const limbs = [[[225, 390], [205, 190]], [[178, 600], [168, 360]], [[75, 390], [95, 190]], [[122, 600], [132, 360]]];
  limbs.forEach(([a, b], i) => {
    const [from, to] = toward ? [a, b] : [b, a];
    const p0 = F.at(...from), p1 = F.at(...to);
    s.draw({ at, dur: 1.4 }, (ctx, life) => {
      const x = p0[0] + (p1[0] - p0[0]) * life.p, y = p0[1] + (p1[1] - p0[1]) * life.p;
      brush(ctx, [p0, [x, y]], { w: u * 0.7, color, seed: 20 + i });
      if (life.p > 0.95) {
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        brush(ctx, [[x - ux * u * 3 - uy * u * 2, y - uy * u * 3 + ux * u * 2], [x, y], [x - ux * u * 3 + uy * u * 2, y - uy * u * 3 - ux * u * 2]], { w: u * 0.7, color, seed: 30 + i });
      }
    });
  });
  const [hx, hy] = F.at(158, 175);
  s.draw({ x: hx, y: hy, at, dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 2.2, life.p, CINNABAR, { alpha: 0.8, rings: 2 }));
}

export default {
  // ---------- The Three Pillars ----------
  opening(s) {
    s.camera([]);
    heading(s, 'The Three Pillars', '#pillars');
    pillars(s);
  },
  herbs(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Herbs', -1);
    pillars(s, { at: -1, hi: 0 });
    const hx = s.row(3, { width: s.safe.w * 0.6 })[0] - u * 5;
    s.text('internal: formulas', { x: hx, y: s.cy - u * 12, size: u * 4.4, align: 'right', at: '#inside' });
    s.text('external: topicals', { x: hx, y: s.cy - u * 2, size: u * 4.4, align: 'right', at: '#outside', color: 'red' });
    s.text('compresses, salves,', { x: hx, y: s.cy + u * 5, size: u * 3.8, align: 'right', color: 'muted', at: '#outside' });
    s.text('liniments', { x: hx, y: s.cy + u * 11, size: u * 3.8, align: 'right', color: 'muted', at: '#outside' });
    s.text('topicals are where herbs meet DZRRT', { y: s.safe.bottom - u * 2, size: u * 4.2, color: 'red', at: '#dzrrt' });
  },

  // ---------- Topicals ----------
  topicals(s) {
    s.camera([]);
    heading(s, 'Topicals', '#list');
    topicalRows(s, [['Dit Da Jiao', 'clears stuck Qi and Blood; clears heat', '#ditda', HEX.wood], ['Zheng Gu Shui', 'clears stagnation, soothes pain; acute bone, ligament, tendon injury', '#zheng', HEX.earth], ['Po Sum On', 'Blood pain', '#posum', CINNABAR]]);
  },
  'topicals-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Topicals', -1);
    topicalRows(s, [['Tiger Balm', 'handbook: white for warm conditions, red for cold', '#tiger', '#c9a24a'], ['Okazaki oil', 'massage oil', '#oil', '#b38b5a']]);
    s.text('in class: Dit Da Jiao for swelling and bruising, Zheng Gu Shui for the bones', { y: s.safe.bottom - u * 8, size: u * 4, color: 'muted', at: '#class' });
  },

  // ---------- Acupuncture and other treatments ----------
  needles(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx - s.safe.w * 0.26, y = s.cy;
    s.draw({ x, y, at: '#needles', dur: 1.6, box: { x: 0, y: 0, w: u * 30, h: u * 40, round: false } }, (ctx, life) => {
      brush(ctx, [[-u * 14, u * 8], [u * 14, u * 8]], { p: life.p, w: u * 0.5, seed: 40 });
      for (let i = 0; i < 3; i++) brush(ctx, [[(i - 1) * u * 7, u * 6], [(i - 1) * u * 7 + u * 2, -u * 16 * life.p]], { w: u * 0.25, seed: 41 + i });
      for (let i = 0; i < 3; i++) bloom(ctx, (i - 1) * u * 7, u * 8, u * 1.4, life.p, CINNABAR, { alpha: 0.8, rings: 2 });
    });
    sidePanel(s, 'Acupuncture', [['needles at the points', '#needles'], ['with moxibustion, acts on Qi and Blood', '#needles'], ['reduce excess, fill deficiency,', '#what', 'red'], ['warm cold, cool heat, move stuck', '#what', 'red'], ['also: cupping, gua sha, moxibustion, Qi Gong', '#other']], { x: s.cx + s.safe.w * 0.0, width: 0.46 });
  },

  // ---------- Asian bodywork styles ----------
  styles(s) {
    s.camera([]);
    heading(s, 'Asian bodywork styles');
    columns(s,
      { title: 'China', color: 'red', cue: '#china', lines: [['Amma · everyday'], ['Tuina · medical'], ['Do-In · self-treatment']] },
      { title: 'Japan', color: 'blue', cue: '#japan', lines: [['Anma · everyday'], ['Shiatsu · medical, thumbs, fingers, palms']] });
  },
  'styles-2'(s) {
    s.camera([]);
    heading(s, 'Asian bodywork styles', -1);
    columns(s,
      { title: 'Japan', color: 'blue', cue: -1, lines: [['Anma · everyday', -1], ['Shiatsu · medical', -1], ['Ampuku · the abdomen', '#more'], ['Jin Shin Jitsu · energy balancing', '#more']] },
      { title: 'in Danzan Ryu', color: 'red', cue: '#dz', lines: [['Seifukujitsu · restorative'], ['Kappo · resuscitation'], ['Seigotsu · bone-setting']] });
  },
  words(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Three more words');
    s.text('not defined in the handbook · general usage, outside the course material', { y: s.safe.top + u * 15, size: u * 3.8, color: 'muted', at: '#words' });
    const rows = [['hara', 'the belly, the body’s center', '#hara'], ['Ashi points', 'tender spots, not on a channel', '#ashi'], ['tsubo', 'Japanese for a point', '#tsubo']];
    rows.forEach(([w, what, cue], i) => {
      const y = s.safe.top + u * (34 + i * 14);
      s.text(w, { x: s.cx - s.safe.w * 0.06, y, size: u * 5.6, font: 'display', align: 'right', at: cue });
      s.text(what, { x: s.cx + s.safe.w * 0.0, y, size: u * 4.6, align: 'left', at: cue });
    });
  },

  // ---------- Two views of bodywork ----------
  effects(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Two views of bodywork');
    columns(s,
      { title: 'Asian', color: 'red', cue: '#east', lines: [['primary goal: restore balance', '#east'], ['regulates Qi', '#list'], ['balances Yin and Yang', '#list'], ['relaxes tendons and muscles', '#list'], ['smooths the channels', '#list'], ['moves Qi and Blood; eases pain', '#list']] },
      { title: 'Western', color: 'blue', cue: -1, lines: [] });
    s.draw({ x: s.cx + s.safe.w * 0.2, y: s.cy + u * 6, at: 0, dur: 1 }, (ctx, life) => enso(ctx, u * 8, life.p, { w: u * 0.4, alpha: 0.25 }));
  },
  'effects-2'(s) {
    s.camera([]);
    heading(s, 'Two views of bodywork', -1);
    columns(s,
      { title: 'Asian', color: 'red', cue: -1, lines: [['primary goal: restore balance'], ['regulates Qi'], ['balances Yin and Yang'], ['relaxes tendons and muscles'], ['smooths the channels'], ['moves Qi and Blood; eases pain']] },
      { title: 'Western', color: 'blue', cue: '#west', lines: [['moves blood and lymph'], ['stretches tense muscles'], ['loosens scar tissue'], ['speeds recovery of tired muscles'], ['eases stress'], ['Swedish: toward the heart', '#swedish']] });
  },

  // ---------- Lomi Lomi ----------
  lomi(s) {
    const u = unit(s);
    s.camera([]);
    const F1 = figure(s, s.cx - s.safe.w * 0.4);
    const F2 = figure(s, s.cx - s.safe.w * 0.1);
    drawFigure(s, F1); drawFigure(s, F2);
    flowArrows(s, F1, true, 0, HEX.water);
    flowArrows(s, F2, false, '#away', CINNABAR);
    s.text('Swedish', { x: F1.x - u * 8, y: F1.at(150, 30)[1], size: u * 4, color: 'blue', align: 'right', at: 0 });
    s.text('Lomi Lomi', { x: F2.x - u * 8, y: F2.at(150, 30)[1], size: u * 4, color: 'red', align: 'right', at: '#away' });
    sidePanel(s, 'Lomi Lomi', [['traditional Hawaiian bodywork', '#lomi'], ['break down, let the body rebuild', '#lomi'], ['works away from the heart', '#away', 'red'], ['uses the forearm and elbow', '#forearm']], { x: s.cx + s.safe.w * 0.1, width: 0.38 });
  },

  // ---------- DZRRT ----------
  dzrrt(s) { dzrrtScene(s, false); },
  'dzrrt-2'(s) { dzrrtScene(s, true); },

  // ---------- Long Life points ----------
  longlife(s) {
    s.camera([]);
    const F = figurePair(s);
    for (const [id, label, cue] of [['LI4', 'LI 4', '#li4'], ['SI11', 'SI 11', '#si11'], ['ST36', 'ST 36', '#st36'], ['KD1', 'KD 1', '#kd1'], ['GB20', 'GB 20', '#gb20']]) markPoint(s, F, id, { at: cue, label, ring: true });
    sidePanel(s, 'Long Life points', [['LI 4, Hegu · step 32', '#li4'], ['SI 11, Tian Zong · step 6', '#si11'], ['ST 36, Zu San Li · step 40', '#st36'], ['KD 1, Yong Quan · step 24', '#kd1'], ['GB 20, Feng Chi · step 2 (kata)', '#gb20'], ['none pressed in pregnancy', '#preg', 'red']], { sub: 'four in the homework, five in the kata', at: '#five' });
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    pillars(s, { at: '#pillars' });
    s.text('Swedish toward the heart · Lomi Lomi away, with forearm and elbow', { y: s.safe.bottom - u * 2, size: u * 3.8, color: 'muted', at: '#ways' });
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    pillars(s, { at: -1 });
    s.text('Study site: the Two Lenses tab sets the two views side by side', { y: s.safe.bottom - u * 2, size: u * 4.2, font: 'display', at: '#site' });
  },
};

/** The figure with myofascial channels flowing, and DZRRT's properties or benefits. */
function dzrrtScene(s, second) {
  const F = figure(s, s.cx - s.safe.w * 0.28);
  drawFigure(s, F);
  const figs = { front: F };
  const at = second ? -1 : '#props';
  for (const k of ['LU', 'PC', 'HT', 'ST', 'SP', 'LV', 'KD', 'GB']) traceChannel(s, figs, k, { at, dur: 3, w: 0.6, alpha: 0.7, head: !second });
  const lines = second
    ? [['moves the Qi', '#benefits'], ['lengthens life', '#benefits'], ['improves circulation', '#benefits'], ['moves the bones', '#benefits'], ['relieves pain, restores balance', '#benefits', 'red'], ['works the myofascial channels most', '#channels', 'red']]
    : [['Okazaki: Lomi Lomi + Seifukujitsu', '#okazaki'], ['regulates and balances Qi', '#props'], ['increases circulation', '#props'], ['works the myofascial channels', '#props', 'red'], ['with the channels: head to toe,', '#moves'], ['medial to lateral, deep, forearm rock', '#moves']];
  sidePanel(s, second ? 'DZRRT benefits' : 'DZRRT', lines, { x: s.cx - s.safe.w * 0.04, width: 0.5 });
}

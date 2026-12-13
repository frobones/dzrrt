// Scenes for "Zang and Fu": one function per scene in script.md.
// The look is ink-wash (../_shared/look.json); the brush, bloom and ensō helpers come from
// ../_shared/ink.js, copied into lib/ by tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, brush, enso, bloom, unit, inkBody, heading } from './lib/ink.js';

// ---------- Phases and organs ----------

/** Phase colors: `text` for words (Earth's yellow is too light for text), `hex` for ink. */
const PH = {
  wood: { name: 'Wood', text: 'green', hex: '#3f6e4f' },
  fire: { name: 'Fire', text: 'red', hex: '#a8322a' },
  earth: { name: 'Earth', text: '#866923', hex: '#b08a2e' },
  metal: { name: 'Metal', text: 'gray', hex: '#8a8478' },
  water: { name: 'Water', text: 'blue', hex: '#2f4f6b' },
};

/**
 * Each organ on the study site's 300 x 640 front figure: where it sits (schematic, the
 * client's right on the viewer's left), its size, its phase, and whether it is Zang (solid)
 * or Fu (hollow). Handbook 3.38 and 3.41-3.45.
 */
const ORG = {
  lu: { name: 'Lung', ph: 'metal', zang: true, pts: [[127, 186], [173, 186]], r: 17 },
  ht: { name: 'Heart', ph: 'fire', zang: true, pts: [[156, 204]], r: 10 },
  pc: { name: 'Pericardium', ph: 'fire', zang: true, pts: [[156, 204]], r: 16, halo: true },
  lv: { name: 'Liver', ph: 'wood', zang: true, pts: [[131, 240]], r: 16 },
  sp: { name: 'Spleen', ph: 'earth', zang: true, pts: [[185, 236]], r: 8 },
  kd: { name: 'Kidney', ph: 'water', zang: true, pts: [[134, 266], [166, 266]], r: 8 },
  gb: { name: 'Gall Bladder', ph: 'wood', zang: false, pts: [[142, 255]], r: 6 },
  st: { name: 'Stomach', ph: 'earth', zang: false, pts: [[166, 241]], r: 12 },
  li: { name: 'Large Intestine', ph: 'metal', zang: false, pts: [[150, 298]], r: 28 },
  si: { name: 'Small Intestine', ph: 'fire', zang: false, pts: [[150, 296]], r: 13 },
  ub: { name: 'Urinary Bladder', ph: 'water', zang: false, pts: [[150, 341]], r: 8 },
};
const ZANG = ['ht', 'pc', 'sp', 'lu', 'kd', 'lv'];
const FU = ['si', 'sj', 'st', 'li', 'ub', 'gb'];
const PAIRS = [['ht', 'si'], ['pc', 'sj'], ['sp', 'st'], ['lu', 'li'], ['kd', 'ub'], ['lv', 'gb']];
const NAME = { ...Object.fromEntries(Object.entries(ORG).map(([k, o]) => [k, o.name])), sj: 'Triple Burner' };
const PHASE = { ...Object.fromEntries(Object.entries(ORG).map(([k, o]) => [k, o.ph])), sj: 'fire' };

/** A solid Zang disc or a hollow Fu ring, `r` across, drawn with progress `p`. */
function organMark(ctx, k, r, p, { dim = false, seed = 1 } = {}) {
  const c = dim ? '#cfc7b8' : PH[PHASE[k]].hex;
  ctx.save();
  if (k !== 'sj' && ORG[k].zang) {
    bloom(ctx, 0, 0, r * 1.15, p, c, { alpha: 0.55, rings: 4 });
    ctx.globalAlpha = 0.75 * Math.min(1, p * 1.4);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.fill();
  } else {
    enso(ctx, r, p, { w: Math.max(3, r * 0.22), color: c, start: -2.2 + seed });
  }
  ctx.restore();
}

// ---------- The torso figure ----------

/** The figure's placement: `x` is the body's midline; grid y 250 sits at the frame's middle. */
function fig(s, x) {
  const u = unit(s);
  const K = (u * 150 * 1.3) / 640;
  const fx = x, fy = s.safe.top + 300 * K;
  return { K, fx, fy, at: (gx, gy) => [fx + (gx - 150) * K, fy + (gy - 320) * K] };
}

/**
 * The torso with its organs. `show` lists the organs drawn, `hi` the one to highlight, `at`
 * when the figure appears (-1: already there), `back` labels it as a back view.
 */
function torso(s, F, { show = Object.keys(ORG), hi = null, hiAt = 0, at = -1, back = false } = {}) {
  const u = unit(s);
  s.draw({ x: F.fx, y: F.fy, at, ...(at === -1 ? {} : { dur: 1.8 }) }, (ctx, life) => inkBody(ctx, F.K * 640, life.p, { wash: 0.06 }));
  if (back) {
    return;
  }
  for (const k of show) {
    const o = ORG[k];
    const dim = Boolean(hi && hi !== k);
    for (const [i, [gx, gy]] of o.pts.entries()) {
      const [x, y] = F.at(gx, gy);
      if (o.halo) {
        s.draw({ x, y, at: hi === k ? hiAt : at, ...(hi === k ? { dur: 1.2 } : {}) }, (ctx, life) => {
          enso(ctx, o.r * F.K, life.p, { w: u * 0.6, color: hi && hi !== k ? '#cfc7b8' : PH.fire.hex, start: 0.5 });
        });
        continue;
      }
      s.draw({ x, y, at, ...(at === -1 ? {} : { dur: 1.2 }) }, (ctx, life) => organMark(ctx, k, o.r * F.K, life.p, { dim, seed: i }));
    }
  }
  if (hi && hi !== 'pc') {
    for (const [gx, gy] of ORG[hi].pts) {
      const [x, y] = F.at(gx, gy);
      s.draw({ x, y, at: hiAt, dur: 1.2 }, (ctx, life) => enso(ctx, ORG[hi].r * F.K * 1.5, life.p, { w: u * 0.5, color: CINNABAR, start: 1.2 }));
    }
  }
}

/** The organ's name and kind at the top of the panel, then its facts, each on its cue. */
function organPanel(s, k, lines, { kind = null, at = 0 } = {}) {
  const u = unit(s);
  const x = s.cx - s.safe.w * 0.02;
  const zang = k === 'sj' ? false : ORG[k].zang;
  s.text(NAME[k], { x, y: s.safe.top + u * 8, size: u * 8, font: 'display', color: PH[PHASE[k]].text, align: 'left', at });
  s.text(kind || (zang ? 'Zang · Yin · solid' : 'Fu · Yang · hollow'), { x, y: s.safe.top + u * 17, size: u * 3.8, color: 'muted', align: 'left', at });
  lines.forEach(([str, cue, color], i) => {
    s.text(str, { x, y: s.safe.top + u * (31 + i * 10), size: u * 4.4, align: 'left', color: color || 'ink', at: cue, maxWidth: s.safe.w * 0.56 });
  });
}

/** One organ's scene: the torso with that organ highlighted, and its panel. */
function organScene(s, k, lines, opts = {}) {
  s.camera([]);
  const F = fig(s, s.cx - s.safe.w * 0.26);
  torso(s, F, { hi: k, hiAt: opts.hiAt ?? 0 });
  organPanel(s, k, lines, opts);
}

/** Two columns: the six Zang (solid) and the six Fu (hollow), each row on its cue. */
function columnsZangFu(s, { zangAt, fuAt, y0 = null }) {
  const u = unit(s);
  const lx = s.cx - s.safe.w * 0.2, rx = s.cx + s.safe.w * 0.2;
  const top = y0 ?? s.safe.top + u * 26;
  [[ZANG, lx, zangAt], [FU, rx, fuAt]].forEach(([list, x, at]) => {
    list.forEach((k, i) => {
      const y = top + i * u * 10.5;
      const when = Array.isArray(at) ? at[i] : at;
      s.draw({ x: x - u * 16, y, at: when, ...(when === -1 ? {} : { dur: 0.8 }) }, (ctx, life) => organMark(ctx, k, u * 3, life.p, { seed: i }));
      s.text(NAME[k], { x: x - u * 10, y, size: u * 4.4, color: PH[PHASE[k]].text, align: 'left', at: when });
    });
  });
  return { lx, rx, top };
}

export default {
  // ---------- 1. Organs as functions ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx, y = s.cy - u * 2;
    s.draw({ x, y, at: '#name', dur: 1.6, box: { x: 0, y: 0, w: u * 22, h: u * 22, round: true } }, (ctx, life) => organMark(ctx, 'ht', u * 9, life.p));
    s.text('Heart', { x, y: y + u * 15, size: u * 6, font: 'display', color: 'red', at: '#name' });
    const sats = [['blood vessels', 'blood'], ['tongue', 'tongue'], ['complexion', 'complexion'], ['the mind', 'mind']];
    sats.forEach(([label, cue], i) => {
      const a = -Math.PI * 0.75 + (i * Math.PI) / 2;
      const r1 = u * 13, r2 = u * 27;
      s.draw({ x, y, at: cue, dur: 0.8 }, (ctx, life) => {
        brush(ctx, [[Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a) * r2, Math.sin(a) * r2]], { p: life.p, w: u * 0.6, seed: 20 + i });
      });
      s.text(label, { x: x + Math.cos(a) * u * 36, y: y + Math.sin(a) * u * 31, size: u * 4.4, at: cue });
    });
    s.text('stores · moves · shows on the outside', { y: s.safe.bottom - u * 4, size: u * 4, color: 'muted', at: '#function' });
  },

  roadmap(s) {
    const u = unit(s);
    const stops = [['Zang and Fu', '#two'], ['Each organ', '#tour'], ['Neither group', '#extra'], ['The table', '#table']];
    const xs = s.row(4, { width: s.safe.w * 0.8 });
    const y = s.cy;
    s.draw({ at: '#two', dur: 2.4, box: { x: s.cx, y, w: s.safe.w * 0.86, h: u * 10 } }, (ctx, life) => {
      const pts = [];
      for (let x = xs[0]; x <= xs[3]; x += 8) pts.push([x, y + Math.sin(x / 140) * u * 3]);
      brush(ctx, pts, { p: life.p, w: u * 1.4, dry: 0.08, seed: 9 });
    });
    stops.forEach(([label, at], i) => {
      s.draw({ x: xs[i], y: y + Math.sin(xs[i] / 140) * u * 3, at, dur: 0.8 }, (ctx, life) => {
        bloom(ctx, 0, 0, u * 4, life.p, i === 3 ? CINNABAR : INK, { alpha: 0.5, rings: 3 });
      });
      s.text(label, { x: xs[i], y: y + (i % 2 ? u * 12 : -u * 11), size: u * 5, color: i === 3 ? 'red' : 'ink', at });
    });
  },

  // ---------- 2. Zang and Fu ----------
  zangfu(s) { zangFuIntro(s, false); },
  'zangfu-2'(s) { zangFuIntro(s, true); },

  pairs(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Six linked pairs');
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.08, px = s.cx + s.safe.w * 0.34;
    const cues = ['Small', 'Triple', 'Stomach', 'Large', 'Urinary', 'Gall'];
    s.text('Yin · Zang', { x: lx, y: s.safe.top + u * 17, size: u * 3.6, color: 'muted', at: '#six' });
    s.text('Yang · Fu', { x: rx, y: s.safe.top + u * 17, size: u * 3.6, color: 'muted', at: '#six' });
    s.text('Phase', { x: px, y: s.safe.top + u * 17, size: u * 3.6, color: 'muted', at: '#phases' });
    PAIRS.forEach(([a, b], i) => {
      const y = s.safe.top + u * (28 + i * 11);
      s.text(NAME[a], { x: lx, y, size: u * 4.6, font: 'display', at: cues[i] });
      s.draw({ x: s.cx - s.safe.w * 0.07, y, at: cues[i], dur: 0.7 }, (ctx, life) => {
        brush(ctx, [[-u * 6, 0], [u * 6, 0]], { p: life.p, w: u * 0.5, seed: 30 + i });
      });
      s.text(NAME[b], { x: rx, y, size: u * 4.6, font: 'display', at: cues[i] });
      s.text(PH[PHASE[a]].name, { x: px, y, size: u * 4.6, font: 'display', color: PH[PHASE[a]].text, at: '#phases' });
    });
  },

  // ---------- 3. The Zang organs ----------
  heart(s) {
    organScene(s, 'ht', [['governs the Blood', '#heart'], ['controls the blood vessels', '#heart'], ['houses the Shen, the mind', '#shen'], ['complexion · tongue · sweat', '#shows']]);
  },
  pericardium(s) {
    organScene(s, 'pc', [['protects the Heart', '#pc'], ['invigorates or cools the Blood', '#acts'], ['stimulates or calms the mind', '#acts'], ['shares most of the Heart’s functions', '#share']]);
  },
  spleen(s) {
    organScene(s, 'sp', [['transformation and transportation', '#tt'], ['controls the Blood, muscles, four limbs', '#controls'], ['raises the Qi', '#controls'], ['mouth · lips · saliva · the Yi', '#shows']]);
  },
  lung(s) {
    organScene(s, 'lu', [['governs Qi and breathing', '#lung'], ['spreads Qi out, sends it down', '#disperse'], ['regulates the water passages', '#disperse'], ['skin and hair · nose · the Po', '#shows']]);
  },
  kidney(s) {
    organScene(s, 'kd', [['foundation of Yin and Yang', '#foundation'], ['stores Jing: birth, growth, reproduction, development', '#jing'], ['governs water · receives Qi', '#water'], ['makes marrow, fills the brain', '#water']], { kind: 'Zang · Yin · solid · at the back' });
  },
  'kidney-2'(s) {
    organScene(s, 'kd', [['bones · ears · hair', '#shows'], ['spittle · the two lower openings', '#orifices'], ['houses the Zhi, willpower', '#zhi'], ['the Life Gate, Ming Men', '#gate', 'red']], { kind: 'Zang · Yin · solid · at the back', at: -1, hiAt: -1 });
  },
  liver(s) {
    organScene(s, 'lv', [['stores the Blood', '#liver'], ['keeps the Qi flowing smoothly', '#flow'], ['sinews · nails · eyes · the Hun', '#shows'], ['regulates menstruation', '#menses']]);
  },

  // ---------- 4. The Fu organs ----------
  si(s) { organScene(s, 'si', [['receives and transforms', '#si'], ['separates the pure from the turbid', '#pure']]); },
  stomach(s) { organScene(s, 'st', [['rotting and ripening', '#rot'], ['sends food essences onward', '#down'], ['sends its Qi downward', '#down'], ['the origin of fluids', '#fluids']]); },
  li(s) { organScene(s, 'li', [['separates the pure from the turbid', '#li'], ['forms feces · reabsorbs fluids', '#feces'], ['passage and conduction', '#feces']]); },
  ub(s) { organScene(s, 'ub', [['stores and excretes urine', '#ub'], ['removes water by Qi transformation', '#qi']]); },
  gb(s) { organScene(s, 'gb', [['stores and excretes bile', '#bile'], ['judgement · decisiveness', '#judgement'], ['the sinews, with the Liver', '#judgement']]); },

  // ---------- 5. The Triple Burner ----------
  sanjiao(s) { burnerScene(s, 0); },
  'sanjiao-2'(s) { burnerScene(s, 1); },
  'sanjiao-3'(s) { burnerScene(s, 2); },

  // ---------- 6. The extraordinary organs ----------
  extra(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Six extraordinary organs');
    const items = [['Uterus', 'uterus'], ['Brain', 'brain'], ['Marrow', 'marrow'], ['Bones', 'bones'], ['Blood vessels', 'vessels'], ['Gall Bladder', 'Gall#1']];
    const xs = s.row(3, { width: s.safe.w * 0.7 });
    items.forEach(([name, cue], i) => {
      const x = xs[i % 3], y = s.cy - u * 8 + Math.floor(i / 3) * u * 20;
      s.text(name, { x, y, size: u * 5.4, font: 'display', color: name === 'Gall Bladder' ? 'green' : 'ink', at: cue });
    });
    s.text('neither Zang nor Fu', { y: s.safe.top + u * 17, size: u * 4, color: 'muted', at: '#six' });
    const [gx, gy] = [xs[2], s.cy + u * 12];
    s.draw({ at: '#both', dur: 1 }, (ctx, life) => brush(ctx, [[gx - u * 13, gy + u * 5], [gx + u * 13, gy + u * 4.4]], { p: life.p, w: u * 0.7, color: CINNABAR, seed: 60 }));
    s.text('also a Fu organ', { x: gx, y: gy + u * 11, size: u * 4, color: 'red', at: '#both' });
  },

  'extra-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Why the Gall Bladder is on both lists');
    const x = s.cx - s.safe.w * 0.2, y = s.cy;
    s.draw({ x, y, at: '#why', dur: 1.6, box: { x: 0, y: 0, w: u * 30, h: u * 30, round: true } }, (ctx, life) => {
      enso(ctx, u * 13, life.p, { w: u * 1.6, color: PH.wood.hex });
      bloom(ctx, 0, 0, u * 7, life.p, PH.wood.hex, { alpha: 0.45, rings: 3 });
    });
    const px = s.cx + s.safe.w * 0.02;
    [['hollow, like a Fu organ', '#why'], ['stores a clean fluid, bile,', 'bile'], ['as a Zang organ stores', 'bile'], ['exam: a Fu organ, paired with the Liver', '#exam', 'red']].forEach(([str, at, color], i) => {
      s.text(str, { x: px, y: s.cy - u * 16 + i * u * 10, size: u * 4.6, align: 'left', color: color || 'ink', at });
    });
    s.text('general TCM, outside the course material', { x: px, y: s.safe.bottom - u * 3, size: u * 3.2, color: 'muted', align: 'left', at: '#why' });
  },

  // ---------- 7. Life Gate and Premier Fire ----------
  lifegate(s) {
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    torso(s, F, { show: ['kd'], at: 0 });
    flame(s, F, '#gate');
    organPanel(s, 'kd', [['Premier Fire: the origin of life', '#chuden'], ['keep it strong:', '#strong'], ['good breathing · meditative exercise', '#strong'], ['supportive food', '#strong'], ['work that does not burn it out', '#strong']], { kind: 'Life Gate · Ming Men' });
  },
  'lifegate-2'(s) {
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    torso(s, F, { show: ['kd'] });
    flame(s, F, -1);
    organPanel(s, 'kd', [['moving Qi and Blood strengthens it:', '#circulation'], ['massage · Qi Gong', '#circulation'], ['weak Premier Fire:', '#weak', 'red'], ['feels cold · needs a layer · cold low back', '#weak']], { kind: 'Life Gate · Ming Men', at: -1 });
  },

  // ---------- 8. Back to the table ----------
  table(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    torso(s, F, { show: [], at: 0 });
    const MU = [[122, 168], [178, 168], [150, 206], [150, 222], [133, 230], [167, 230], [150, 248], [150, 268], [131, 284], [169, 284], [150, 306], [150, 324]];
    MU.forEach(([gx, gy], i) => {
      const [x, y] = F.at(gx, gy);
      s.draw({ x, y, at: '#points', dur: 0.4 + i * 0.08 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.6, life.p, CINNABAR, { alpha: 0.8, rings: 2 }));
    });
    const px = s.cx - s.safe.w * 0.02;
    s.text('Back to the table', { x: px, y: s.safe.top + u * 8, size: u * 8, font: 'display', align: 'left', at: 0 });
    [['bodywork coordinates the Zang and Fu', '#coordinates'], ['Mu points on the front', '#points', 'red'], ['Shu points on the back', '#points'], ['positions here are schematic', '#points', 'muted']].forEach(([str, at, color], i) => {
      s.text(str, { x: px, y: s.safe.top + u * (31 + i * 10), size: u * 4.4, align: 'left', color: color || 'ink', at });
    });
  },
  'table-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = fig(s, s.cx - s.safe.w * 0.26);
    torso(s, F, { back: true, at: 0 });
    for (const side of [-1, 1]) {
      const pts = [];
      for (let gy = 140; gy <= 360; gy += 4) pts.push(F.at(150 + side * 13, gy));
      s.draw({ at: '#kata', dur: 2.6 }, (ctx, life) => brush(ctx, pts, { p: life.p, w: u * 0.7, color: PH.water.hex, seed: side + 50 }));
      for (let gy = 172, i = 0; gy <= 332; gy += 20, i++) {
        const [x, y] = F.at(150 + side * 13, gy);
        s.draw({ x, y, at: '#reach', dur: 0.4 + i * 0.1 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.5, life.p, CINNABAR, { alpha: 0.85, rings: 2 }));
      }
    }
    const px = s.cx - s.safe.w * 0.02;
    s.text('Back line 2', { x: px, y: s.safe.top + u * 8, size: u * 8, font: 'display', align: 'left', at: '#kata' });
    s.text('back view · prone', { x: px, y: s.safe.top + u * 17, size: u * 3.8, color: 'muted', align: 'left', at: '#kata' });
    [['the medial Urinary Bladder line', '#kata', 'blue'], ['the Shu points sit along it', '#reach', 'red'], ['points the handbook ties to the organs', '#reach']].forEach(([str, at, color], i) => {
      s.text(str, { x: px, y: s.safe.top + u * (31 + i * 10), size: u * 4.4, align: 'left', color: color || 'ink', at });
    });
    s.text('A traditional framework for the work. It does not replace medical care.', { x: px, y: s.safe.bottom - u * 4, size: u * 3.6, color: 'muted', align: 'left', at: '#care', maxWidth: s.safe.w * 0.5 });
  },

  // ---------- 9. Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    const { lx, rx, top } = columnsZangFu(s, { zangAt: '#zang', fuAt: '#fu' });
    s.text('Zang · Yin · solid · store', { x: lx, y: top - u * 10, size: u * 3.8, color: 'muted', at: '#zang' });
    s.text('Fu · Yang · hollow · pass through', { x: rx, y: top - u * 10, size: u * 3.8, color: 'muted', at: '#fu' });
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    const { lx, rx, top } = columnsZangFu(s, { zangAt: -1, fuAt: -1 });
    s.text('Zang · Yin · solid · store', { x: lx, y: top - u * 10, size: u * 3.8, color: 'muted', at: -1 });
    s.text('Fu · Yang · hollow · pass through', { x: rx, y: top - u * 10, size: u * 3.8, color: 'muted', at: -1 });
    PAIRS.forEach(([a, b], i) => {
      const y = top + ZANG.indexOf(a) * u * 10.5, y2 = top + FU.indexOf(b) * u * 10.5;
      s.draw({ at: '#pairs', dur: 0.6 + i * 0.15 }, (ctx, life) => {
        brush(ctx, [[lx + u * 18, y], [rx - u * 19, y2]], { p: life.p, w: u * 0.45, color: PH[PHASE[a]].hex, alpha: 0.7, seed: 70 + i });
      });
    });
    s.text('Study site: each organ’s channel and points in the Atlas', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', at: '#site' });
  },
};

/** The Zang and Fu side by side: a solid disc and a hollow ring, with what each does. */
function zangFuIntro(s, second) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Zang and Fu', second ? -1 : 0);
  const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22, y = s.cy - u * 12;
  const zAt = second ? -1 : '#zang', fAt = second ? -1 : '#fu';
  s.draw({ x: lx, y, at: zAt, ...(second ? {} : { dur: 1.4 }), box: { x: 0, y: 0, w: u * 22, h: u * 22, round: true } }, (ctx, life) => {
    bloom(ctx, 0, 0, u * 10, life.p, INK, { alpha: 0.5, rings: 4 });
    ctx.globalAlpha = 0.85 * Math.min(1, life.p * 1.4); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, u * 7, 0, TAU); ctx.fill();
  });
  s.draw({ x: rx, y, at: fAt, ...(second ? {} : { dur: 1.4 }), box: { x: 0, y: 0, w: u * 22, h: u * 22, round: true } }, (ctx, life) => enso(ctx, u * 9, life.p, { w: u * 1.6 }));
  s.text('Zang · Yin', { x: lx, y: y + u * 17, size: u * 6, font: 'display', at: zAt });
  s.text('solid · stores the five substances', { x: lx, y: y + u * 25, size: u * 3.8, color: 'muted', at: zAt });
  s.text('Fu · Yang', { x: rx, y: y + u * 17, size: u * 6, font: 'display', at: fAt });
  s.text('hollow · receives, transforms, moves, excretes', { x: rx, y: y + u * 25, size: u * 3.8, color: 'muted', at: fAt, maxWidth: s.safe.w * 0.4 });
  if (second) {
    s.text('they keep', { x: lx, y: y + u * 36, size: u * 5, color: 'red', at: 'keep' });
    s.text('they pass things through', { x: rx, y: y + u * 36, size: u * 5, color: 'red', at: 'pass' });
    s.text('Exam: name which organs are Zang and which are Fu', { y: s.safe.bottom - u * 3, size: u * 4.2, font: 'display', at: '#exam' });
  }
}

/** The Triple Burner: the torso with its three divisions, built up over three scenes. */
function burnerScene(s, step) {
  const u = unit(s);
  s.camera([]);
  const F = fig(s, s.cx - s.safe.w * 0.26);
  torso(s, F, { show: [] });
  const bands = [
    { y0: 150, y1: 214, name: 'Upper', fluid: 'mist · head and chest · sweat', cue: '#upper', flow: 'receives, does not excrete', fcue: '#receive' },
    { y0: 214, y1: 276, name: 'Middle', fluid: 'foam · above the navel · rots and ripens', cue: '#middle', flow: 'transforms', fcue: '#transform' },
    { y0: 276, y1: 356, name: 'Lower', fluid: 'ditch · below the navel · urine', cue: '#lower', flow: 'excretes, does not receive', fcue: '#excrete' },
  ];
  bands.forEach((b, i) => {
    const [x0, y0] = F.at(106, b.y0), [x1, y1] = F.at(194, b.y1);
    const at = step === 0 ? '#cavities' : -1;
    s.draw({ at, ...(at === -1 ? {} : { dur: 0.8 + i * 0.3 }) }, (ctx, life) => {
      ctx.save();
      ctx.globalAlpha = (0.1 + i * 0.05) * Math.min(1, life.p * 1.5);
      ctx.fillStyle = PH.fire.hex;
      ctx.fillRect(x0, y0 + 2, x1 - x0, y1 - y0 - 4);
      ctx.restore();
      brush(ctx, [[x0 - u * 2, y1], [x1 + u * 2, y1]], { p: life.p, w: u * 0.35, color: PH.fire.hex, alpha: 0.6, seed: 80 + i });
    });
    const [lx, ly] = F.at(222, (b.y0 + b.y1) / 2);
    s.text(b.name, { x: lx + u * 3, y: ly, size: u * 3.8, font: 'display', color: 'red', align: 'left', at: step === 0 ? '#cavities' : -1 });
  });
  organPanel(s, 'sj', step === 0
    ? [['a system of the body’s cavities', '#cavities'], ['in three divisions', '#cavities'], ['moves the Original Qi, Yuan Qi', '#yuan'], ['the official in charge of irrigation', '#yuan']]
    : step === 1
      ? bands.map((b) => [`${b.name}: ${b.fluid}`, b.cue])
      : bands.map((b) => [`${b.name}: ${b.flow}`, b.fcue]),
  { kind: 'San Jiao · Fu · Yang', at: step === 0 ? 0 : -1 });
  if (step === 2) {
    const [ax, ay0] = F.at(150, 152), [, ay1] = F.at(150, 352);
    s.draw({ at: '#flow', dur: 2 }, (ctx, life) => {
      brush(ctx, [[ax, ay0], [ax, ay1]], { p: life.p, w: u * 1, color: INK, seed: 90 });
      if (life.p > 0.97) {
        brush(ctx, [[ax - u * 3, ay1 - u * 4], [ax, ay1]], { w: u * 0.9, seed: 91 });
        brush(ctx, [[ax + u * 3, ay1 - u * 4], [ax, ay1]], { w: u * 0.9, seed: 92 });
      }
    });
  }
}

/** The Life Gate's fire between the kidneys. */
function flame(s, F, at) {
  const u = unit(s);
  const [x, y] = F.at(150, 262);
  s.draw({ x, y, at, ...(at === -1 ? {} : { dur: 1.6 }) }, (ctx, life) => {
    bloom(ctx, 0, 0, u * 7, life.p, CINNABAR, { alpha: 0.35, rings: 4 });
    [-0.3, 0, 0.3].forEach((dx, i) => {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.06) pts.push([u * (dx * 4 + Math.sin(t * 5 + i) * 0.6 * (1 - t)), u * (3 - t * (6 + i % 2 * 2))]);
      brush(ctx, pts, { p: life.p * 1.4 - i * 0.15, w: u * 1.1, color: CINNABAR, dry: 0.4, seed: 95 + i });
    });
  });
}

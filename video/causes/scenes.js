// Scenes for "Causes of Disease": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js) and the point data from the study site,
// all copied into lib/ by tools/video/sync_shared.mjs.
import { TAU, INK, CINNABAR, brush, enso, bloom, unit, heading } from './lib/ink.js';
import { figure, drawFigure, markPoint, sidePanel, HEX } from './lib/trace.js';
import { sign } from './lib/signs.js';

/** A pathogen scene: its sign large on the left and its points on the right. */
function pathogen(s, kind, title, lines, { at = 0, sub = null } = {}) {
  const u = unit(s);
  s.camera([]);
  sign(s, kind, s.cx - s.safe.w * 0.24, s.cy, u * 20, at, 1.8);
  sidePanel(s, title, lines, { sub, at, x: s.cx + s.safe.w * 0.02, width: 0.44 });
}

/** The three causes as three columns. */
function threeCauses(s, second, still = false) {
  const u = unit(s);
  s.camera([]);
  heading(s, 'Three causes of disease', second || still ? -1 : '#three');
  const xs = s.row(3, { width: s.safe.w * 0.78 });
  const cols = [['External', '#ext', 'the six pathogens', 'wind'], ['Internal', '#int', 'the seven emotions', null], ['Miscellaneous', '#misc', 'diet, work, rest, injury', null]];
  cols.forEach(([name, cue, what, kind], i) => {
    const y = s.cy - u * 8;
    const at = second || still ? -1 : cue;
    if (kind) sign(s, kind, xs[i], y, u * 8, at);
    else if (i === 1) s.draw({ x: xs[i], y, at, ...(second ? {} : { dur: 1.2 }) }, (ctx, life) => { bloom(ctx, 0, 0, u * 8, life.p, CINNABAR, { alpha: 0.35, rings: 4 }); enso(ctx, u * 5, life.p, { w: u * 0.5, color: CINNABAR }); });
    else s.draw({ x: xs[i], y, at, ...(second ? {} : { dur: 1.2 }) }, (ctx, life) => { for (let j = 0; j < 3; j++) bloom(ctx, (j - 1) * u * 6, (j % 2) * u * 3, u * 3, life.p, INK, { alpha: 0.4, rings: 3 }); });
    s.text(name, { x: xs[i], y: y + u * 14, size: u * 6, font: 'display', at });
    if (second) s.text(what, { x: xs[i], y: y + u * 23, size: u * 4.4, color: 'muted', at: still ? -1 : cue });
  });
  if (!second) s.text('health is balance, and balance differs for each person', { y: s.safe.bottom - u * 4, size: u * 4.2, color: 'muted', at: '#balance' });
}

/** The emotions around a ring, each with an arrow for what it does to Qi. */
const EMO = [
  { name: 'Anger', organ: 'Liver', fx: 'rise', cue: '#anger', color: HEX.wood, text: 'green' },
  { name: 'Joy', organ: 'Heart', fx: 'slow', cue: '#joy', color: HEX.fire, text: 'red' },
  { name: 'Pensiveness', organ: 'Spleen', fx: 'knot', cue: '#pensive', color: HEX.earth, text: '#866923' },
  { name: 'Worry', organ: 'Lungs, Spleen', fx: 'knot', cue: '#worry', color: HEX.metal, text: 'gray' },
  { name: 'Fear', organ: 'Kidneys', fx: 'sink', cue: '#fear', color: HEX.water, text: 'blue' },
];

/** A small mark showing what an emotion does to Qi: rise, slow, knot, sink, scatter or dissolve. */
function qiMark(ctx, fx, r, p, color) {
  if (fx === 'rise' || fx === 'sink') {
    const d = fx === 'rise' ? -1 : 1;
    brush(ctx, [[0, -d * r], [0, d * r]], { p, w: r * 0.16, color, seed: 70 });
    if (p > 0.9) brush(ctx, [[-r * 0.4, d * r * 0.55], [0, d * r], [r * 0.4, d * r * 0.55]], { w: r * 0.16, color, seed: 71 });
  } else if (fx === 'slow') {
    const pts = [];
    for (let t = 0; t <= 1; t += 0.04) pts.push([-r + t * 2 * r, Math.sin(t * 6) * r * 0.2 * (1 - t)]);
    brush(ctx, pts, { p, w: r * 0.14, color, seed: 72 });
  } else if (fx === 'knot') {
    const pts = [];
    for (let a = 0; a <= TAU * 2; a += 0.25) pts.push([Math.cos(a) * r * (0.3 + a * 0.05) - r * 0.2, Math.sin(a) * r * (0.3 + a * 0.05)]);
    brush(ctx, pts, { p, w: r * 0.12, color, seed: 73 });
  } else if (fx === 'scatter') {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; bloom(ctx, Math.cos(a) * r * p, Math.sin(a) * r * p, r * 0.15, 1, color, { alpha: 0.8, rings: 2 }); }
  } else {
    bloom(ctx, 0, 0, r * (0.5 + 0.7 * p), 1, color, { alpha: 0.4 - 0.15 * p, rings: 6 });
  }
}

export default {
  // ---------- Three causes ----------
  opening(s) { threeCauses(s, false); },
  'opening-2'(s) { threeCauses(s, true); },

  // ---------- The six external pathogens ----------
  external(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Six external pathogens');
    const kinds = [['wind', 'Wind'], ['cold', 'Cold'], ['heat', 'Heat'], ['damp', 'Damp'], ['dry', 'Dryness'], ['summer', 'Summer Heat']];
    const xs = s.row(6, { width: s.safe.w * 0.86 });
    kinds.forEach(([k, name], i) => {
      sign(s, k, xs[i], s.cy - u * 4, u * 7, '#six', 0.9 + i * 0.25);
      s.text(name, { x: xs[i], y: s.cy + u * 9, size: u * 4.6, font: 'display', at: '#six' });
    });
    s.text('each tied to the weather and a season', { y: s.safe.bottom - u * 6, size: u * 4.4, color: 'muted', at: '#season' });
  },

  'external-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F);
    s.draw({ x: F.x, y: F.y, at: '#weak', dur: 1.6 }, (ctx, life) => {
      ctx.save(); ctx.setLineDash([u * 1.2, u * 1.6]); ctx.globalAlpha = 0.6 * life.p; ctx.strokeStyle = HEX.metal; ctx.lineWidth = u * 0.4;
      ctx.beginPath(); ctx.ellipse(0, 0, F.K * 190, F.K * 345, 0, 0, TAU); ctx.stroke(); ctx.restore();
    });
    const [nx, ny] = F.at(150, 70);
    sign(s, 'wind', nx - u * 26, ny, u * 6, '#enter');
    s.draw({ at: '#enter', dur: 1.6 }, (ctx, life) => brush(ctx, [[nx - u * 18, ny], [nx - u * 18 + u * 15 * life.p, ny]], { w: u * 0.5, color: CINNABAR, seed: 80 }));
    sidePanel(s, 'How they get in', [['only when the body is weakened', '#weak', 'red'], ['especially weak Wei Qi', '#weak'], ['between skin and muscle', '#enter'], ['through the nose and mouth', '#enter'], ['alone or together', '#combo']]);
  },

  wind(s) { pathogen(s, 'wind', 'Wind', [['the leading cause of disease', '#lead', 'red'], ['always moving, changing', '#moves'], ['sudden onset; comes and goes', '#moves'], ['carries Cold or Heat with it', '#carry']]); },
  'wind-2'(s) { pathogen(s, 'wind', 'Wind', [['like a common cold:', '#signs'], ['cough, stuffy or runny nose', '#signs'], ['sneezing, headache, dizziness', '#signs'], ['inner Wind: spasms, stiffness,', '#inner', 'red'], ['blurry vision, weakness, fainting', '#inner']], { at: -1 }); },
  cold(s) { pathogen(s, 'cold', 'Cold', [['Yin; harms warming Yang Qi', '#yin'], ['contracts, congeals, sticks', '#contract'], ['stabbing or cramping pain', '#contract'], ['feels cold, better with warmth', '#contract', 'blue']]); },
  'cold-2'(s) { pathogen(s, 'cold', 'Cold', [['surface: dislike of cold, fever,', '#surface'], ['headache, body pains', '#surface'], ['channels: cramps, stiff joints', '#channel'], ['organs: abdominal pain,', '#organ'], ['vomiting, diarrhea', '#organ']], { at: -1, sub: 'three depths' }); },
  heat(s) { pathogen(s, 'heat', 'Heat and Fire', [['Yang; rises', '#yang'], ['uses up Qi, dries fluids', '#burns'], ['stirs the Blood, can make Wind', '#burns'], ['red, inflamed, better with cool', '#signs', 'red'], ['Fire: a more intense Heat', '#fire']]); },
  damp(s) { pathogen(s, 'damp', 'Damp', [['Yin; heavy and sticky', '#heavy'], ['sinks, slows the Qi', '#sinks'], ['swelling, heavy chest, aching joints', '#signs'], ['worse in rain and humidity', '#signs', 'blue'], ['hard to clear', '#hard']]); },
  dry(s) { pathogen(s, 'dry', 'Dryness', [['dries and puckers', '#dry'], ['harms the Lungs first', '#dry'], ['dry skin, hair and mouth', '#signs'], ['cracked lips, dry cough, hard stools', '#signs']]); },
  summer(s) { pathogen(s, 'summer', 'Summer Heat', [['the heat of the hot season', '#summer'], ['often with Damp', '#summer', 'blue'], ['heavy sweating, parched mouth', '#signs'], ['headache, nausea, palpitations', '#signs']]); },

  // ---------- The seven emotions ----------
  emotions(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The emotions');
    const x = s.cx - s.safe.w * 0.22, y = s.cy + u * 4;
    s.draw({ x, y, at: '#heart', dur: 1.4, box: { x: 0, y: 0, w: u * 20, h: u * 20, round: true } }, (ctx, life) => bloom(ctx, 0, 0, u * 9, life.p, CINNABAR, { alpha: 0.45, rings: 4 }));
    s.text('Heart', { x, y: y + u * 14, size: u * 5, font: 'display', color: 'red', at: '#heart' });
    EMO.forEach((e, i) => {
      const a = -Math.PI / 2 + (i / 5) * TAU, r = u * 32;
      s.text(e.name, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, size: u * 4, color: e.text, at: '#heart' });
    });
    sidePanel(s, null, [['normal to feel', '#normal'], ['harmful when intense or long', '#normal', 'red'], ['all affect the Heart', '#heart'], ['strain: stuck Qi, stagnant Blood, heat', '#strain']], { x: s.cx + s.safe.w * 0.08 });
  },

  'emotions-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Five emotions and their organs');
    EMO.forEach((e, i) => {
      const y = s.safe.top + u * (28 + i * 13);
      s.text(e.name, { x: s.cx - s.safe.w * 0.36, y, size: u * 5, font: 'display', color: e.text, align: 'left', at: e.cue });
      s.text(e.organ, { x: s.cx - s.safe.w * 0.08, y, size: u * 4.6, align: 'left', at: e.cue });
      s.draw({ x: s.cx + s.safe.w * 0.2, y, at: e.cue, dur: 1.2 }, (ctx, life) => qiMark(ctx, e.fx, u * 4, life.p, e.color));
      s.text(`Qi ${e.fx === 'knot' ? 'knots' : e.fx === 'slow' ? 'slows' : e.fx === 'rise' ? 'rises' : 'sinks'}`, { x: s.cx + s.safe.w * 0.27, y, size: u * 4.2, align: 'left', color: 'muted', at: e.cue });
    });
  },

  'emotions-3'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Two more');
    const rows = [['Shock', 'Heart', 'scatter', 'scatters the Qi', '#shock'], ['Sadness', 'Lungs and Heart', 'dissolve', 'dissolves the Qi', '#sad']];
    rows.forEach(([n, o, fx, what, cue], i) => {
      const y = s.safe.top + u * (30 + i * 16);
      s.text(n, { x: s.cx - s.safe.w * 0.36, y, size: u * 5.4, font: 'display', align: 'left', at: cue });
      s.text(o, { x: s.cx - s.safe.w * 0.12, y, size: u * 4.6, align: 'left', at: cue });
      s.draw({ x: s.cx + s.safe.w * 0.16, y, at: cue, dur: 1.4 }, (ctx, life) => qiMark(ctx, fx, u * 4.5, life.p, i ? HEX.metal : CINNABAR));
      s.text(what, { x: s.cx + s.safe.w * 0.24, y, size: u * 4.2, align: 'left', color: 'muted', at: cue });
    });
    s.text('handout: grief · Metal · Lungs', { x: s.cx - s.safe.w * 0.12, y: s.safe.top + u * 55, size: u * 3.8, color: 'muted', align: 'left', at: '#sad' });
    s.text('Study guide 3.6 prints “Heart” among the emotions; the 3.55 chart shows it should be Shock', { y: s.safe.bottom - u * 4, size: u * 3.6, color: 'red', at: '#guide' });
  },

  // ---------- What the hands can do ----------
  treat(s) { treatScene(s, false); },
  'treat-2'(s) { treatScene(s, true); },

  // ---------- Miscellaneous causes ----------
  misc(s) {
    s.camera([]);
    heading(s, 'Miscellaneous causes');
    miscList(s, [['Diet', 'too little, too much, poor quality,', '#diet'], ['', 'too much cold, sweet, hot or greasy', '#diet'], ['Overwork', 'long hours for years, no rest: drains Yin', '#work']]);
  },
  'misc-2'(s) {
    s.camera([]);
    heading(s, 'Miscellaneous causes', -1);
    miscList(s, [['Exercise', 'too much: drains Spleen and Liver', '#activity'], ['', 'too little: weak or stuck Qi, Damp', '#activity'], ['Rest and sleep', '', '#sleep'], ['Injury', 'light: stuck Qi · severe: stagnant Blood', '#trauma'], ['Epidemics', '', '#pest']]);
  },

  // ---------- Recap ----------
  recap(s) { threeCauses(s, true); },
  closing(s) {
    const u = unit(s);
    threeCauses(s, true, true);
    s.text('A traditional framework, not a diagnosis. When in doubt, check it out.', { y: s.safe.bottom - u * 12, size: u * 4.4, color: 'red', at: '#care' });
    s.text('Study site: Treatment questions in the Study tab', { y: s.safe.bottom - u * 3, size: u * 4.4, font: 'display', at: '#site' });
  },
};

/** Rows of a heading word and its detail. */
function miscList(s, rows) {
  const u = unit(s);
  rows.forEach(([name, what, cue], i) => {
    const y = s.safe.top + u * (28 + i * 11);
    if (name) s.text(name, { x: s.cx - s.safe.w * 0.36, y, size: u * 5, font: 'display', align: 'left', at: cue });
    if (what) s.text(what, { x: s.cx - s.safe.w * 0.1, y, size: u * 4.4, align: 'left', at: cue });
  });
}

/** The handout's zones and points for each emotion, on the figure. */
function treatScene(s, second) {
  const u = unit(s);
  s.camera([]);
  const front = figure(s, s.cx - s.safe.w * 0.37, { view: 'front' });
  const back = figure(s, s.cx - s.safe.w * 0.13, { view: 'back' });
  drawFigure(s, front); drawFigure(s, back);
  const F = { front, back };
  const zone = (Fg, gx, gy, rx, ry, at, color) => {
    const [x, y] = Fg.at(gx, gy);
    s.draw({ x, y, at, dur: 1.2 }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = 0.28 * life.p; ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, 0, rx * Fg.K, ry * Fg.K, 0, 0, TAU); ctx.fill(); ctx.restore();
    });
  };
  if (!second) {
    zone(back, 108, 132, 26, 10, '#anger', HEX.wood); zone(back, 192, 132, 26, 10, '#anger', HEX.wood);
    markPoint(s, F, 'LV3', { at: '#anger', label: 'LV 3' });
    zone(front, 122, 62, 7, 12, '#joy', HEX.fire); zone(front, 178, 62, 7, 12, '#joy', HEX.fire);
    markPoint(s, F, 'YINTANG', { at: '#joy', label: 'Yintang' });
    markPoint(s, F, 'KD1', { at: '#joy', label: 'KD 1' });
    zone(front, 150, 280, 34, 36, '#pensive', HEX.earth);
    sidePanel(s, 'The handout’s zones', [['anger: shoulders, LV 3; Qi outward', '#anger', 'green'], ['joy: the ears, Yintang, KD 1; settle', '#joy', 'red'], ['overthinking: the abdomen; breathe', '#pensive', '#866923']], { x: s.cx + s.safe.w * 0.06, width: 0.42 });
  } else {
    zone(front, 120, 180, 24, 20, '#grief', HEX.metal); zone(front, 180, 180, 24, 20, '#grief', HEX.metal);
    markPoint(s, F, 'LU1', { at: '#grief', label: 'LU 1' });
    for (const side of [-1, 1]) {
      const pts = [];
      for (let gy = 130; gy <= 360; gy += 6) pts.push(back.at(150 + side * 6, gy));
      s.draw({ at: '#fear', dur: 2 }, (ctx, life) => brush(ctx, pts, { p: life.p, w: u * 0.8, color: HEX.water, seed: 90 + side }));
    }
    markPoint(s, F, 'KD1', { at: '#fear', label: 'KD 1' });
    sidePanel(s, 'The handout’s zones', [['grief: chest muscles, LU 1', '#grief', 'gray'], ['start calm, build, leave invigorated', '#grief'], ['fear: the spine, back line 1 (HTJJ)', '#fear', 'blue'], ['and KD 1', '#fear']], { x: s.cx + s.safe.w * 0.06, width: 0.42 });
  }
}

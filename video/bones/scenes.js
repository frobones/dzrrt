// Scenes for "Bones and Landmarks": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js), copied into lib/ by
// tools/video/sync_shared.mjs, with the study site's landmark positions (lib/anatomy.js).
import { TAU, INK, CINNABAR, brush, bloom, unit, heading } from './lib/ink.js';
import { figure, figurePair, drawFigure, sidePanel, HEX } from './lib/trace.js';
import { LANDMARKS } from './lib/anatomy.js';

const BLUE = '#3c5f8f';
const BONE = '#8a7d66';

/** Palpable landmarks (Handbook 4.64) and the view that shows each. */
const LM = {
  eop: 'back', mastoid: 'back', scap_spine: 'back', acromion: 'back', infra_fossa: 'back',
  med_epi: 'front', lat_epi: 'front', olecranon: 'back', ulnar_styloid: 'back',
  iliac_crest: 'back', asis: 'front', psis: 'back', isch_tub: 'back', gr_troch: 'front',
  tib_tub: 'front', med_mall: 'front', lat_mall: 'front',
};

/** The landmarks whose number sits on their right; the others' would touch the outline there. */
const NUMBER_RIGHT = ['mastoid', 'acromion', 'lat_epi', 'lat_mall', 'psis', 'isch_tub'];
/** Grid distances from the midline for the numbers that fit on neither side of their mark, set outside the limb. */
const NUMBER_OUT = { olecranon: 104, ulnar_styloid: 122, tib_tub: 60 };

/**
 * Mark landmarks on the figure pair, on the figure's right-hand side of the screen, each
 * with a small number that the panel's numbered lines name. Numbers start at `n`.
 */
function marks(s, F, ids, at, { n = null } = {}) {
  const u = unit(s);
  ids.forEach((id, k) => {
    const view = LM[id], [dx, y] = LANDMARKS[id].at;
    const [x, yy] = F[view].at(150 + dx, y);
    s.draw({ x, y: yy, at, dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.4, life.p, CINNABAR, { alpha: 0.95, rings: 2 }));
    const left = !NUMBER_RIGHT.includes(id);
    const out = NUMBER_OUT[id];
    const nx = out ? F[view].at(150 + out, y)[0] : x + (left ? -u * 2.6 : u * 2.6);
    if (n !== null) s.text(String(n + k), { x: nx, y: yy, size: u * 3, color: 'red', align: left && !out ? 'right' : 'left', at });
  });
}

/** The bones of the limbs as ink strokes on the front figure, measured from the site's 3D bones. */
const LIMB_BONES = {
  arm: [['clavicle', [[156, 130], [199, 118]]], ['humerus', [[208, 128], [223, 233]]], ['radius', [[236, 238], [251, 318]]], ['ulna', [[228, 232], [237, 318]]]],
  leg: [['hip bone', [[152, 318], [160, 284], [180, 268], [194, 286], [186, 308], [176, 332], [160, 328], [152, 320]]], ['femur', [[184, 314], [198, 326], [179, 466]]], ['patella', [[180, 462], [181, 470]]], ['tibia', [[177, 476], [170, 594]]], ['fibula', [[193, 480], [186, 602]]]],
};

function limbBones(s, F, which, at) {
  const u = unit(s);
  LIMB_BONES[which].forEach(([name, pts], i) => {
    const P = pts.map(([gx, gy]) => F.at(gx, gy));
    s.draw({ at, dur: 0.6 + i * 0.35 }, (ctx, life) => brush(ctx, P, { p: life.p, w: u * (name === 'patella' ? 2.2 : 1.2), color: BONE, alpha: 1, seed: 40 + i }));
  });
}

/** A simple ink skull in profile: brain case and face, with a mandible. */
function skull(s, x, y, at) {
  const u = unit(s);
  const r = u * 16;
  s.draw({ x, y, at: at.draw, dur: 1.6, box: { x: 0, y: 0, w: r * 3, h: r * 3, round: true } }, (ctx, life) => {
    const vault = [];
    for (let a = Math.PI * 0.95; a <= Math.PI * 2.15; a += 0.06) vault.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]);
    brush(ctx, vault, { p: life.p, w: u * 0.7, seed: 1 });
    brush(ctx, [[r * 0.93, r * 0.35], [r * 1.02, r * 0.7], [r * 0.85, r * 0.95], [r * 0.55, r * 1.05]], { p: life.p, w: u * 0.7, seed: 2 });
    brush(ctx, [[-r * 0.95, r * 0.25], [-r * 0.6, r * 0.55]], { p: life.p, w: u * 0.7, seed: 3 });
    bloom(ctx, r * 0.55, r * 0.15, r * 0.16, life.p, INK, { alpha: 0.55, rings: 2 });
  });
  s.draw({ x, y, at: at.face, dur: 1 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.2 * life.p; ctx.fillStyle = HEX.earth; ctx.beginPath(); ctx.ellipse(r * 0.6, r * 0.55, r * 0.45, r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); });
  s.draw({ x, y, at: at.face, dur: 1 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.18 * life.p; ctx.fillStyle = BLUE; ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.25, r * 0.85, r * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore(); });
  s.draw({ x, y, at: at.jaw, dur: 1.2 }, (ctx, life) => brush(ctx, [[-r * 0.45, r * 0.55], [-r * 0.4, r * 1.25], [r * 0.6, r * 1.35], [r * 0.85, r * 1.15]], { p: life.p, w: u * 0.9, color: CINNABAR, seed: 4 }));
  s.text('brain case', { x: x - r * 0.1, y: y - r * 1.25, size: u * 3.6, color: 'blue', at: at.face });
  s.text('face', { x: x + r * 1.5, y: y + r * 0.5, size: u * 3.6, color: '#866923', align: 'left', at: at.face });
  s.text('mandible', { x: x - r * 0.6, y: y + r * 1.6, size: u * 3.6, color: 'red', at: at.jaw });
}

/** A side-view spine as stacked vertebrae, colored by region. */
const REGIONS = [['cervical', 7, HEX.wood, '#c', 'green'], ['thoracic', 12, CINNABAR, '#t', 'red'], ['lumbar', 5, HEX.earth, '#l', '#866923'], ['sacrum', 5, HEX.water, '#s', 'blue']];
function spine(s, x, top, bot, { at = null, curves = false } = {}) {
  const u = unit(s);
  const total = 29 + 1;
  const curveX = (t) => Math.sin(t * Math.PI * 2.1 - 0.4) * u * 5;
  let i = 0;
  REGIONS.forEach(([name, n, color, cue, text]) => {
    const when = at ?? cue;
    const start = i;
    for (let k = 0; k < n; k++, i++) {
      const t = i / total, y = top + (bot - top) * t, h = ((bot - top) / total) * (name === 'sacrum' ? 0.95 : 0.78);
      const cx = x + (curves ? curveX(t) : 0);
      s.draw({ at: when, ...(when === -1 ? {} : { dur: 0.3 + k * 0.05 }) }, (ctx, life) => {
        ctx.save(); ctx.globalAlpha = 0.75 * life.p; ctx.fillStyle = color;
        const w = u * (name === 'cervical' ? 3.2 : name === 'thoracic' ? 4 : name === 'lumbar' ? 5.2 : 4.6 - k * 0.5);
        ctx.fillRect(cx - w, y, w * 2, h); ctx.restore();
      });
    }
    const ymid = top + (bot - top) * ((start + n / 2) / total);
    s.text(`${n} ${name}`, { x: x + u * 12, y: ymid, size: u * 4, color: text, align: 'left', at: when });
  });
  const ty = top + (bot - top) * (i / total);
  s.draw({ at: at ?? '#s', ...(at === -1 ? {} : { dur: 0.6 }) }, (ctx, life) => bloom(ctx, x + (curves ? curveX(i / total) : 0), ty + u * 2, u * 1.2, life.p, INK, { alpha: 0.8, rings: 2 }));
  s.text('coccyx', { x: x + u * 12, y: ty + u * 2, size: u * 4, color: 'muted', align: 'left', at: at ?? '#s' });
}

/** A front view of the right knee: bones, menisci, collaterals and crossing cruciates. */
function knee(s, x, y, at) {
  const u = unit(s);
  const W = u * 16;
  s.draw({ x, y, at: at.bones, dur: 1.4, box: { x: 0, y: 0, w: W * 3.2, h: u * 80, round: false } }, (ctx, life) => {
    brush(ctx, [[-W * 0.55, -u * 36], [-W * 0.6, -u * 8], [-W, -u * 3], [-W * 0.9, u * 1], [W * 0.9, u * 1], [W, -u * 3], [W * 0.6, -u * 8], [W * 0.55, -u * 36]], { p: life.p, w: u * 0.7, color: BONE, seed: 1 });
    brush(ctx, [[-W * 0.55, u * 36], [-W * 0.6, u * 10], [-W, u * 6], [W * 0.95, u * 6], [W * 0.7, u * 10], [W * 0.6, u * 36]], { p: life.p, w: u * 0.7, color: BONE, seed: 2 });
    brush(ctx, [[W * 1.15, u * 9], [W * 1.05, u * 36]], { p: life.p, w: u * 1.2, color: BONE, seed: 3 });
  });
  s.text('femur', { x: x, y: y - u * 30, size: u * 3.6, color: 'muted', at: at.bones });
  s.text('tibia', { x: x - u * 2, y: y + u * 30, size: u * 3.6, color: 'muted', at: at.bones });
  s.text('fibula', { x: x + W * 1.35, y: y + u * 28, size: u * 3.4, color: 'muted', align: 'left', at: at.bones });
  s.draw({ x, y, at: at.patella, dur: 0.8 }, (ctx, life) => { ctx.save(); ctx.globalAlpha = 0.35 * life.p; ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(0, -u * 9, W * 0.35, u * 5.5, 0, 0, TAU); ctx.fill(); ctx.restore(); });
  s.text('patella (in front)', { x: x - W * 1.3, y: y - u * 14, size: u * 3.4, color: 'muted', align: 'right', at: at.patella });
  if (at.coll !== null) {
  s.draw({ x, y, at: at.coll, dur: 1 }, (ctx, life) => {
    brush(ctx, [[-W * 1.02, -u * 10], [-W * 0.98, u * 14]], { p: life.p, w: u * 1, color: BLUE, seed: 5 });
    brush(ctx, [[W * 1.02, -u * 10], [W * 1.12, u * 12]], { p: life.p, w: u * 1, color: BLUE, seed: 6 });
  });
  s.text('tibial collateral', { x: x - W * 1.2, y: y + u * 4, size: u * 3.4, color: 'blue', align: 'right', at: at.coll });
  s.text('fibular collateral', { x: x + W * 1.35, y: y - u * 2, size: u * 3.4, color: 'blue', align: 'left', at: at.coll });
  }
  if (at.cruc !== null) {
  s.draw({ x, y, at: at.cruc, dur: 1 }, (ctx, life) => {
    brush(ctx, [[-W * 0.25, u * 5], [W * 0.25, -u * 6]], { p: life.p, w: u * 0.9, color: CINNABAR, seed: 7 });
    brush(ctx, [[W * 0.15, u * 5], [-W * 0.25, -u * 6]], { p: life.p, w: u * 0.9, color: CINNABAR, alpha: 0.6, seed: 8 });
  });
  s.text('cruciates', { x: x + u * 1, y: y - u * 18, size: u * 3.4, color: 'red', at: at.cruc });
  }
  if (at.men !== null) {
  s.draw({ x, y, at: at.men, dur: 1 }, (ctx, life) => {
    for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.45 * life.p; ctx.fillStyle = HEX.earth; ctx.beginPath(); ctx.ellipse(sd * W * 0.55, u * 3.5, W * 0.35, u * 1.3, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  });
  s.text('menisci', { x: x - W * 1.2, y: y + u * 11, size: u * 3.4, color: '#866923', align: 'right', at: at.men });
  }
  s.text('medial', { x: x - W * 0.8, y: y + u * 42, size: u * 3.2, color: 'muted', at: at.bones });
  s.text('lateral', { x: x + W * 0.8, y: y + u * 42, size: u * 3.2, color: 'muted', at: at.bones });
}

export default {
  // ---------- What the exam asks ----------
  opening(s) {
    s.camera([]);
    const F = figurePair(s);
    limbBones(s, F.front, 'arm', '#exam');
    limbBones(s, F.front, 'leg', '#exam');
    marks(s, F, Object.keys(LM), '#land');
    sidePanel(s, 'Bones and landmarks', [['skull, spine, limbs', '#exam'], ['not the small bones of hands and feet', '#skip'], ['landmarks you feel in bodywork', '#land', 'red'], ['the knee', '#knee']], { x: s.cx + s.safe.w * 0.1, width: 0.38 });
  },

  // ---------- The skull ----------
  skull(s) {
    s.camera([]);
    skull(s, s.cx - s.safe.w * 0.24, s.cy - unit(s) * 4, { draw: '#two', face: '#two', jaw: '#jaw' });
    sidePanel(s, 'The skull', [['brain case and face', '#two'], ['22 bones: 8 cranial, 14 facial', '#count', 'red'], ['sutures: fixed fibrous joints', '#sutures'], ['TMJ: hinges and glides', '#jaw']], { x: s.cx + s.safe.w * 0.02 });
  },

  // ---------- The spine ----------
  spine(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The spine: 33 vertebrae', '#regions');
    spine(s, s.cx - s.safe.w * 0.1, s.safe.top + u * 18, s.safe.bottom - u * 6);
    s.text('each with a pair of ribs', { x: s.cx + s.safe.w * 0.12, y: s.safe.top + u * 44, size: u * 3.4, color: 'muted', align: 'left', at: '#t' });
  },
  'spine-2'(s) {
    const u = unit(s);
    s.camera([]);
    spine(s, s.cx - s.safe.w * 0.34, s.safe.top + u * 8, s.safe.bottom - u * 6, { at: -1, curves: true });
    sidePanel(s, 'From the side', [['primary curves: thoracic, sacral', '#curves', 'red'], ['secondary: cervical, lumbar', '#curves', 'blue'], ['form as the infant holds up its head and stands', '#curves'], ['discs: soft center, tough ring', '#disc'], ['neck most mobile; ribs stiffen the thorax', '#mobile']], { x: s.cx - s.safe.w * 0.02, width: 0.48 });
  },

  // ---------- The limbs ----------
  limbs(s) {
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F);
    limbBones(s, F, 'arm', '#girdle');
    sidePanel(s, 'The arm', [['shoulder girdle: clavicle, scapula', '#girdle', 'red'], ['the clavicle: only bony link to the trunk', '#girdle'], ['humerus', '#arm'], ['radius: thumb side', '#arm'], ['ulna: little finger side', '#arm']], { x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },
  'limbs-2'(s) {
    s.camera([]);
    const F = figure(s, s.cx - s.safe.w * 0.26);
    drawFigure(s, F);
    limbBones(s, F, 'leg', '#hip');
    sidePanel(s, 'The leg', [['hip bone: ilium, ischium, pubis', '#hip', 'red'], ['femur', '#leg'], ['patella, the kneecap', '#leg'], ['tibia: bears the weight', '#leg'], ['fibula: thin, beside it', '#leg']], { x: s.cx + s.safe.w * 0.02, width: 0.46 });
  },

  // ---------- Palpable landmarks ----------
  landmarks(s) {
    s.camera([]);
    const F = figurePair(s);
    marks(s, F, ['eop', 'mastoid'], '#head', { n: 1 });
    marks(s, F, ['scap_spine', 'acromion', 'infra_fossa'], '#shoulder', { n: 3 });
    sidePanel(s, 'Palpable landmarks', [['1 external occipital protuberance', '#head'], ['2 mastoid process', '#head'], ['3 spine of the scapula', '#shoulder'], ['4 acromion', '#shoulder'], ['5 infraspinous fossa', '#shoulder']], { sub: 'Handbook 4.64', at: '#list', x: s.cx + s.safe.w * 0.14, width: 0.34 });
  },
  'landmarks-2'(s) {
    s.camera([]);
    const F = figurePair(s);
    marks(s, F, ['med_epi', 'lat_epi', 'olecranon'], '#elbow', { n: 1 });
    marks(s, F, ['ulnar_styloid'], '#wrist', { n: 4 });
    sidePanel(s, 'Elbow and wrist', [['1 medial epicondyle', '#elbow'], ['2 lateral epicondyle', '#elbow'], ['3 olecranon: point of the elbow', '#elbow'], ['4 ulnar styloid: little finger side', '#wrist']], { x: s.cx + s.safe.w * 0.14, width: 0.34 });
  },
  'landmarks-3'(s) {
    s.camera([]);
    const F = figurePair(s);
    marks(s, F, ['iliac_crest', 'asis', 'psis'], '#pelvis', { n: 1 });
    marks(s, F, ['isch_tub'], '#sit', { n: 4 });
    marks(s, F, ['gr_troch'], '#troch', { n: 5 });
    sidePanel(s, 'Pelvis and hip', [['1 iliac crest', '#pelvis'], ['2 ASIS', '#pelvis'], ['3 PSIS', '#pelvis'], ['4 ischial tuberosity: you sit on it', '#sit'], ['5 greater trochanter', '#troch']], { x: s.cx + s.safe.w * 0.14, width: 0.34 });
  },
  'landmarks-4'(s) {
    s.camera([]);
    const F = figurePair(s);
    marks(s, F, ['tib_tub'], '#knee', { n: 1 });
    marks(s, F, ['med_mall', 'lat_mall'], '#ankle', { n: 2 });
    sidePanel(s, 'Knee and ankle', [['1 tibial tuberosity', '#knee'], ['2 medial malleolus (tibia)', '#ankle'], ['3 lateral malleolus (fibula)', '#ankle'], ['also listed: maxillary sinus,', '#more', 'muted'], ['calcaneal spur (abnormal)', '#more', 'muted']], { x: s.cx + s.safe.w * 0.14, width: 0.34 });
  },

  // ---------- The knee ----------
  knee(s) { kneeScene(s, 0); },
  'knee-2'(s) { kneeScene(s, 1); },
  'knee-3'(s) { kneeScene(s, 2); },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    const rows = [['spine: 7 cervical · 12 thoracic · 5 lumbar · sacrum · coccyx', '#spine'], ['limbs hang from the shoulder and hip girdles', '#limbs'], ['know where to feel each landmark', '#land'], ['knee: 2 collaterals · 2 cruciates · 2 menisci', '#knee']];
    rows.forEach(([str, cue], i) => s.text(str, { y: s.safe.top + u * (26 + i * 11), size: u * 4.6, at: cue }));
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    const rows = ['spine: 7 cervical · 12 thoracic · 5 lumbar · sacrum · coccyx', 'limbs hang from the shoulder and hip girdles', 'know where to feel each landmark', 'knee: 2 collaterals · 2 cruciates · 2 menisci'];
    rows.forEach((str, i) => s.text(str, { y: s.safe.top + u * (26 + i * 11), size: u * 4.6, at: -1 }));
    s.text('Study site: the Anatomy page, in 3D', { y: s.safe.bottom - u * 4, size: u * 4.6, font: 'display', color: 'red', at: '#site' });
  },
};

/** The knee diagram and the panel for one of the three knee scenes. */
function kneeScene(s, part) {
  s.camera([]);
  const x = s.cx - s.safe.w * 0.22, y = s.cy + unit(s) * 2;
  const cues = [
    { bones: '#joint', patella: '#joint', coll: null, cruc: null, men: null },
    { bones: -1, patella: -1, coll: '#outside', cruc: '#inside', men: '#menisci' },
    { bones: -1, patella: -1, coll: -1, cruc: -1, men: -1 },
  ][part];
  knee(s, x, y, cues);
  const lines = [
    [['femur meets tibia', '#joint'], ['patella glides in front,', '#joint'], ['inside the quadriceps tendon', '#joint'], ['full extension: femur turns in, locks', '#lock', 'red']],
    [['outside the capsule:', '#outside', 'muted'], ['tibial and fibular collaterals', '#outside', 'blue'], ['patellar ligament to tibial tuberosity', '#outside'], ['inside: anterior, posterior cruciates', '#inside', 'red'], ['two C-shaped menisci cushion it', '#menisci', '#866923']],
    [['an ACL injury often comes with', '#triad', 'red'], ['a tibial collateral or medial meniscus tear', '#triad', 'red'], ['the tibial collateral attaches', '#triad'], ['to the medial meniscus', '#triad'], ['bursae above, in front, below the kneecap', '#bursae']],
  ][part];
  sidePanel(s, ['The knee', 'Its ligaments', 'Injuries and bursae'][part], lines, { x: s.cx + s.safe.w * 0.06, width: 0.42 });
}

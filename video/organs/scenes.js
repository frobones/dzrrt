// Scenes for "Organs and Systems": one function per scene in script.md. The organs are
// simple ink shapes on the site figure, zoomed to the trunk, colored by system. Their
// places are simplified from the site's 3D organs (docs/models/organs.glb), on the same body.
import { TAU, CINNABAR, brush, bloom, unit, heading } from './lib/ink.js';
import { figurePair, drawFigure, sidePanel, HEX } from './lib/trace.js';

const SYS = {
  nervous: ['#7a5c8a', '#7a5c8a'],
  cardio: [CINNABAR, 'red'],
  resp: [HEX.metal, 'gray'],
  digest: [HEX.earth, '#866923'],
  urinary: [HEX.water, 'blue'],
  endocrine: [HEX.wood, 'green'],
  immune: ['#6b6b3a', '#6b6b3a'],
};

/** Organs: system, ellipses as [gx, gy, rx, ry] on the 300 x 640 grid (front view), label side. */
const ORGANS = {
  brain: ['nervous', [[150, 41, 20, 18]], 'brain', 1],
  lungs: ['resp', [[127, 162, 19, 44], [174, 162, 19, 44]], 'lungs', -1],
  heart: ['cardio', [[157, 166, 14, 17]], 'heart', 1],
  liver: ['digest', [[138, 204, 28, 18]], 'liver', -1],
  gallbladder: ['digest', [[134, 220, 5, 7]], 'gallbladder', -1],
  stomach: ['digest', [[165, 208, 16, 17]], 'stomach', 1],
  spleen: ['immune', [[182, 211, 7, 11]], 'spleen', 1],
  pancreas: ['digest', [[155, 228, 20, 5]], 'pancreas', 1],
  small: ['digest', [[152, 270, 25, 24]], 'small\nintestine', 1],
  kidneys: ['urinary', [[129, 235, 9, 18], [172, 228, 9, 18]], 'kidneys', -1],
  bladder: ['urinary', [[150, 320, 12, 8]], 'bladder', -1],
  thyroid: ['endocrine', [[150, 101, 8, 5]], 'thyroid', -1],
  thymus: ['endocrine', [[154, 147, 8, 9]], 'thymus', 1],
  adrenals: ['endocrine', [[133, 216, 5, 4], [167, 209, 6, 4]], 'adrenals', 1],
};

/** The front figure, zoomed so the trunk fills the frame, with its midline at `x`. */
function trunk(s, x) {
  const K = (s.safe.h * 0.97 * 1.55) / 640;
  const y = s.cy + (320 - 228) * K;
  return { K, x, y, view: 'front', at: (gx, gy) => [x + (gx - 150) * K, y + (gy - 320) * K] };
}

const FX = (s) => s.cx - s.safe.w * 0.24;

/** The grid distance from the midline at which a label clears the arm at height `gy`. */
const clearOfArm = (gy) => (gy < 120 ? 64 : 92 + (gy - 150) * 0.19);

/** Draw organ `key` on figure F at cue `at`, labelled outside the body unless `label` is false. */
function organ(s, F, key, at, { label = true, alpha = 0.55 } = {}) {
  const u = unit(s);
  const [sys, shapes, name, side] = ORGANS[key];
  const [color, text] = SYS[sys];
  const timing = at === -1 ? {} : { dur: 1 };
  shapes.forEach(([gx, gy, rx, ry]) => {
    const [x, y] = F.at(gx, gy);
    s.draw({ x, y, at, ...timing }, (ctx, life) => {
      ctx.save(); ctx.globalAlpha = alpha * life.p; ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, 0, rx * F.K, ry * F.K, 0, 0, TAU); ctx.fill(); ctx.restore();
    });
  });
  if (!label) return;
  const [gx, gy] = shapes[side < 0 ? 0 : shapes.length - 1];
  const [ox, oy] = F.at(gx + side * shapes[0][2] * 0.6, gy);
  const lx = F.at(150 + side * clearOfArm(gy), gy)[0];
  s.draw({ at, ...timing }, (ctx, life) => brush(ctx, [[ox, oy], [ox + (lx - ox) * life.p, oy]], { w: u * 0.2, alpha: 0.5, seed: 5 }));
  s.text(name, { x: lx + side * u * 1, y: oy, size: u * 3.4, color: text, align: side < 0 ? 'right' : 'left', at });
}

/** The large intestine as a frame around the small intestine, cecum to rectum. */
function colon(s, F, at, { label = true } = {}) {
  const u = unit(s);
  const P = [[121, 290], [117, 262], [123, 230], [150, 242], [180, 222], [187, 250], [180, 290], [164, 300], [152, 314], [150, 330]].map(([gx, gy]) => F.at(gx, gy));
  s.draw({ at, ...(at === -1 ? {} : { dur: 1.6 }) }, (ctx, life) => brush(ctx, P, { p: life.p, w: u * 2.2, color: HEX.earth, alpha: 0.5, seed: 8 }));
  if (label) {
    const [ox, oy] = F.at(117, 262);
    const lx = F.at(150 - clearOfArm(262), 262)[0];
    s.draw({ at, ...(at === -1 ? {} : { dur: 1 }) }, (ctx, life) => brush(ctx, [[ox, oy], [ox + (lx - ox) * life.p, oy]], { w: u * 0.2, alpha: 0.5, seed: 6 }));
    s.text('large\nintestine', { x: lx - u, y: oy, size: u * 3.4, color: '#866923', align: 'right', at });
  }
}

/** A line between grid points on F, for tubes such as the trachea and ureters. */
function tube(s, F, pts, at, color, w = 1) {
  const u = unit(s);
  const P = pts.map(([gx, gy]) => F.at(gx, gy));
  s.draw({ at, ...(at === -1 ? {} : { dur: 1 }) }, (ctx, life) => brush(ctx, P, { p: life.p, w: u * w, color, alpha: 0.7, seed: 9 }));
}

function body(s) {
  const F = trunk(s, FX(s));
  drawFigure(s, F);
  return F;
}

const PANEL = (s) => ({ x: s.cx + s.safe.w * 0.06, width: 0.42 });

export default {
  // ---------- What the exam asks ----------
  opening(s) {
    s.camera([]);
    const F = body(s);
    for (const k of Object.keys(ORGANS)) organ(s, F, k, '#exam', { label: false, alpha: 0.45 });
    colon(s, F, '#exam', { label: false });
    sidePanel(s, 'Organs and systems', [['the name of each major organ', '#exam'], ['where it sits', '#exam'], ['which system it belongs to', '#system', 'red'], ['what lies under your hands', '#why']], { sub: 'Handbook 4.54', at: '#exam', ...PANEL(s) });
  },

  // ---------- The body's systems ----------
  systems(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The systems', '#list');
    const cols = [s.cx - s.safe.w * 0.22, s.cx + s.safe.w * 0.18];
    const rows = [
      [['skeletal', '#frame'], ['muscular', '#frame'], ['cardiovascular', '#flow', 'red'], ['lymphatic', '#flow'], ['nervous', '#control', '#7a5c8a'], ['endocrine', '#control', 'green']],
      [['integument (skin)', '#skin'], ['respiratory', '#take', 'gray'], ['digestive', '#take', '#866923'], ['urinary', '#out', 'blue'], ['immune', '#out']],
    ];
    rows.forEach((col, c) => col.forEach(([str, cue, color], i) => s.text(str, { x: cols[c], y: s.safe.top + u * (26 + i * 9), size: u * 5, color: color || 'ink', at: cue })));
    s.text('reproduction: know where the prostate, testes, uterus and ovaries sit', { y: s.safe.bottom - u * 6, size: u * 4, color: 'muted', at: '#repro' });
  },

  // ---------- Skin and nerves ----------
  skin(s) {
    s.camera([]);
    const F = body(s);
    const u = unit(s);
    s.draw({ x: F.x, y: F.y, at: '#largest', dur: 1.2 }, (ctx, life) => bloom(ctx, 0, F.K * (225 - 320), u * 4, life.p, CINNABAR, { alpha: 0.12, rings: 3 }));
    organ(s, F, 'brain', '#nerves');
    tube(s, F, [[150, 60], [150, 235]], '#nerves', SYS.nervous[0], 1.2);
    sidePanel(s, 'Skin and nerves', [['skin: the largest organ', '#largest', 'red'], ['epidermis, dermis, fat below', '#largest'], ['protects, cools, senses', '#largest'], ['central: brain and spinal cord', '#nerves', '#7a5c8a'], ['peripheral: nerves branching out', '#nerves']], PANEL(s));
  },

  // ---------- Heart and vessels ----------
  heart(s) {
    s.camera([]);
    const F = body(s);
    organ(s, F, 'lungs', '#heart', { alpha: 0.3 });
    organ(s, F, 'heart', '#heart');
    sidePanel(s, 'The heart', [['in the chest, between the lungs', '#heart'], ['pulmonary: right side, lungs, left', '#pulm', 'blue'], ['systemic: left side, body, right', '#sys', 'red'], ['arteries: away from the heart', '#vessels'], ['veins: back to it', '#vessels']], PANEL(s));
  },
  'heart-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = figurePair(s);
    const pulses = [['front', [-101, 318], 'wrist'], ['front', [-30, 312], 'groin'], ['back', [30, 466], 'behind the knee'], ['front', [-15, 582], 'above the inner ankle'], ['front', [-30, 608], 'top of the foot']];
    pulses.forEach(([v, [dx, gy]], i) => {
      const [x, y] = F[v].at(150 + dx, gy);
      s.draw({ x, y, at: '#pulse', dur: 0.6 + i * 0.2 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.4, life.p, CINNABAR, { alpha: 0.95, rings: 2 }));
    });
    sidePanel(s, 'Valves and pulses', [['tricuspid: right side', '#valves'], ['mitral: left side', '#valves'], ['pulmonary, aortic: outflow', '#semi'], ['pulses: wrist, groin, knee,', '#pulse', 'red'], ['inner ankle, top of foot', '#pulse', 'red']], { x: s.cx + s.safe.w * 0.14, width: 0.34 });
  },

  // ---------- Respiratory ----------
  breath(s) {
    s.camera([]);
    const F = body(s);
    tube(s, F, [[150, 105], [150, 142], [138, 156]], '#path', HEX.metal, 1.2);
    tube(s, F, [[150, 142], [162, 156]], '#path', HEX.metal, 1.2);
    organ(s, F, 'lungs', '#path');
    sidePanel(s, 'Respiratory', [['nose and sinuses, pharynx,', '#path'], ['larynx, trachea, bronchi,', '#path'], ['alveoli in the lungs', '#path', 'gray'], ['filters and humidifies air', '#jobs'], ['exchanges oxygen and CO2', '#jobs'], ['voice and smell', '#jobs']], PANEL(s));
  },

  // ---------- Digestive ----------
  digest(s) {
    s.camera([]);
    const F = body(s);
    tube(s, F, [[150, 103], [152, 160], [157, 200]], '#tube', HEX.earth, 0.8);
    organ(s, F, 'stomach', '#tube');
    organ(s, F, 'small', '#small');
    colon(s, F, '#large');
    sidePanel(s, 'Digestive', [['a tube about 25 feet long', '#tube'], ['mouth, pharynx, esophagus,', '#tube'], ['stomach', '#tube', '#866923'], ['small: duodenum, jejunum, ileum', '#small'], ['large: cecum, colon, rectum,', '#large'], ['anal canal', '#large']], PANEL(s));
  },
  'digest-2'(s) {
    s.camera([]);
    const F = body(s);
    organ(s, F, 'stomach', -1, { label: false, alpha: 0.2 });
    organ(s, F, 'liver', '#liver');
    organ(s, F, 'gallbladder', '#gall');
    organ(s, F, 'pancreas', '#pancreas');
    organ(s, F, 'spleen', '#spleen');
    sidePanel(s, 'Glands of digestion', [['liver: largest solid organ', '#liver', '#866923'], ['gallbladder: stores bile', '#gall'], ['pancreas: behind the stomach', '#pancreas'], ['digestive and endocrine', '#pancreas', 'green'], ['spleen: lymphatic, immune', '#spleen', '#6b6b3a']], PANEL(s));
  },

  // ---------- Urinary ----------
  urinary(s) {
    s.camera([]);
    const F = body(s);
    organ(s, F, 'kidneys', '#kidneys');
    tube(s, F, [[134, 246], [138, 280], [145, 312]], '#ureters', HEX.water, 0.5);
    tube(s, F, [[167, 240], [164, 280], [155, 312]], '#ureters', HEX.water, 0.5);
    organ(s, F, 'bladder', '#ureters');
    tube(s, F, [[150, 328], [150, 345]], '#urethra', HEX.water, 0.5);
    sidePanel(s, 'Urinary', [['kidneys: high on the back wall', '#kidneys', 'blue'], ['filter the blood, make urine', '#kidneys'], ['ureters down to the bladder', '#ureters'], ['bladder: front of the pelvis', '#ureters'], ['urethra carries it out', '#urethra']], PANEL(s));
  },

  // ---------- Endocrine ----------
  endocrine(s) {
    s.camera([]);
    const F = body(s);
    const u = unit(s);
    const [hx, hy] = F.at(150, 54);
    s.draw({ x: hx, y: hy, at: '#glands', dur: 0.8 }, (ctx, life) => bloom(ctx, 0, 0, u * 1.5, life.p, HEX.wood, { alpha: 0.9, rings: 2 }));
    s.text('pituitary', { x: F.at(230, 54)[0], y: hy, size: u * 3.4, color: 'green', align: 'left', at: '#glands' });
    for (const k of ['thyroid', 'thymus', 'adrenals']) organ(s, F, k, '#glands');
    organ(s, F, 'pancreas', '#glands', { label: false });
    sidePanel(s, 'Endocrine', [['hormones through the blood', '#hormones'], ['to targets far away', '#hormones'], ['head: hypothalamus, pituitary', '#glands', 'green'], ['neck: thyroid, parathyroids', '#glands'], ['chest: thymus', '#glands'], ['adrenals, pancreas, ovaries, testes', '#glands']], PANEL(s));
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    RECAP.forEach(([str, cue], i) => s.text(str, { y: s.safe.top + u * (26 + i * 10), size: u * 4.4, at: cue }));
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    RECAP.forEach(([str], i) => s.text(str, { y: s.safe.top + u * (26 + i * 10), size: u * 4.4, at: -1 }));
    s.text('Study site: the Organs tab in Anatomy, in 3D', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', color: 'red', at: '#site' });
  },
};

const RECAP = [
  ['heart: two loops, lungs and body', '#heart'],
  ['air: nose to alveoli', '#lungs'],
  ['food: mouth to anal canal, with liver, gallbladder, pancreas', '#gut'],
  ['kidneys filter the blood, high on the back wall', '#kidney'],
  ['each organ: its name, its place, its system', '#system'],
];

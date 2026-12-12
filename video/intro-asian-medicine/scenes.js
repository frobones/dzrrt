// Scenes for "An Introduction to Asian Medicine": one function per scene in script.md.
// The look is ink-wash (look.json); the brush, bloom and ensō helpers below paint with the
// canvas so strokes swell and dry out like a brush, the same way on every render.

const TAU = Math.PI * 2;
const INK = '#1c1a17';
const CINNABAR = '#a8322a';

/** A repeatable wobble in about -1..1, so strokes look hand-made but render identically. */
const wob = (i, k = 1) => Math.sin(i * 12.9898 * k) * 0.5 + Math.sin(i * 3.17 + k * 1.3) * 0.5;

/** Points along a polyline, spaced about `step` pixels apart. */
function resample(pts, step = 2) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 0; k < n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Ink a brush stroke along `pts`, revealed up to `p` (0 to 1). The stroke swells from a
 * fine start, and its last `dry` share breaks up like a brush running out of ink.
 */
function brush(ctx, pts, { p = 1, w = 18, color = INK, alpha = 0.92, dry = 0.22, seed = 1 } = {}) {
  const path = resample(pts);
  const upto = Math.floor(path.length * Math.min(1, Math.max(0, p)));
  ctx.save();
  ctx.fillStyle = color;
  for (let k = 0; k < upto; k++) {
    const t = k / (path.length - 1);
    const swell = Math.sin(Math.PI * Math.min(1, 0.08 + t)) ** 0.55;
    const r = w * 0.5 * (0.3 + 0.7 * swell) * (1 + 0.14 * wob(k, seed));
    const dryness = t > 1 - dry ? (t - (1 - dry)) / dry : 0;
    ctx.globalAlpha = alpha * (1 - dryness * (0.55 + 0.45 * Math.abs(wob(k * 7, seed + 2))));
    ctx.beginPath();
    ctx.arc(path[k][0], path[k][1], r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The ensō: a single brushed circle that stops short of closing, with a dry tail. */
function enso(ctx, r, p, { w = 30, color = INK, start = -2.2 } = {}) {
  const pts = [];
  for (let a = 0; a <= 0.93; a += 0.005) {
    const ang = start + a * TAU;
    const rr = r * (1 + 0.025 * Math.sin(a * 9) + 0.015 * wob(a * 40));
    pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]);
  }
  brush(ctx, pts, { p, w, color, dry: 0.3, seed: 3 });
}

/** An ink bloom spreading in water: soft rings that grow with `p`. */
function bloom(ctx, x, y, r, p, color = INK, { rings = 5, alpha = 0.16 } = {}) {
  const e = 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
  ctx.save();
  for (let i = 0; i < rings; i++) {
    const rr = r * e * (0.45 + 0.55 * ((i + 1) / rings)) * (1 + 0.05 * wob(i, 4));
    const ox = wob(i, 5) * r * 0.06, oy = wob(i, 6) * r * 0.06;
    const g = ctx.createRadialGradient(x + ox, y + oy, rr * 0.1, x + ox, y + oy, rr);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * (1 - i / (rings + 1));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + ox, y + oy, rr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The taiji (Yin-Yang) figure, its dividing curve drawn with progress `p`. */
function taiji(ctx, r, p, { fill = 1 } = {}) {
  ctx.save();
  if (fill > 0) {
    ctx.globalAlpha = 0.85 * fill;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true);
    ctx.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2, false);
    ctx.fill();
    ctx.fillStyle = '#f4efe3';
    ctx.beginPath(); ctx.arc(0, -r / 2, r * 0.13, 0, TAU); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(0, r / 2, r * 0.13, 0, TAU); ctx.fill();
  }
  ctx.restore();
  /* The S-curve between the halves: two half circles of radius r/2, top then bottom. */
  const sCurve = [];
  for (let a = 0; a <= 1; a += 0.01) {
    const y = -r + 2 * r * a;
    const x = (a < 0.5 ? -1 : 1) * Math.sqrt(Math.max(0, (r / 2) ** 2 - (y - (a < 0.5 ? -r / 2 : r / 2)) ** 2));
    sCurve.push([x, y]);
  }
  brush(ctx, sCurve, { p, w: r * 0.05, dry: 0.15, seed: 7 });
}

/** A text size unit: a hundredth of the short side of the content area. */
const unit = (s) => Math.min(s.safe.w, s.safe.h) / 100;

/**
 * Left half of the body outline from the study site's figure (docs/js/body.js, HALF), on its
 * 300 x 640 grid. The video can't load the site's classic scripts, so the points are copied.
 */
const BODY_HALF = [
  [150, 16], [134, 20], [123, 34], [119, 56], [120, 78], [126, 94], [136, 104], [141, 116], [139, 125], [118, 131],
  [99, 137], [89, 149], [84, 175], [80, 215], [76, 255], [72, 292], [68, 330], [64, 354], [60, 372], [58, 395],
  [62, 412], [70, 411], [74, 393], [77, 372], [80, 356], [86, 320], [92, 280], [96, 240], [100, 207], [104, 192],
  [106, 216], [108, 256], [110, 290], [106, 326], [104, 362], [106, 402], [110, 442], [114, 482], [116, 522],
  [118, 562], [121, 591], [114, 609], [116, 622], [140, 624], [142, 610], [138, 592], [136, 560], [134, 520],
  [136, 482], [140, 442], [144, 402], [148, 380], [150, 378],
];

/** The closed outline as points centred on 0, 0 and `h` pixels tall. */
function bodyOutline(h) {
  const k = h / 640;
  const right = BODY_HALF.slice(1, -1).reverse().map(([x, y]) => [300 - x, y]);
  return BODY_HALF.concat(right).map(([x, y]) => [(x - 150) * k, (y - 320) * k]);
}

/** A grid point of the site figure (300 x 640) mapped onto a body drawn `h` pixels tall at 0, 0. */
const bodyAt = (h, x, y) => [(x - 150) * (h / 640), (y - 320) * (h / 640)];

/** An ink-wash body: a pale wash and a brushed outline, the outline drawn with progress `p`. */
function inkBody(ctx, h, p, { wash = 0.1 } = {}) {
  const pts = bodyOutline(h);
  ctx.save();
  ctx.globalAlpha = wash * Math.min(1, p * 2);
  ctx.fillStyle = INK;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  brush(ctx, pts.concat([pts[0]]), { p, w: h * 0.007, dry: 0.05, alpha: 0.8, seed: 21 });
}

/** A scene title along the top of the content area. */
function heading(s, str, at = 0) {
  const u = unit(s);
  return s.text(str, { y: s.safe.top + u * 5, size: u * 7.5, font: 'display', at });
}

// ---------- The map of the types of Qi, built up over chapter 6 ----------

/** Node positions as fractions of the frame, with the scene that first draws each. */
const QI_NODES = {
  gu: { x: 0.15, y: 0.25, label: 'Gu Qi', note: 'Food Qi · Stomach, Spleen', scene: 'gu-kong', at: '#gu' },
  kong: { x: 0.15, y: 0.5, label: 'Kong Qi', note: 'Air Qi · Lungs', scene: 'gu-kong', at: '#kong' },
  jing: { x: 0.15, y: 0.78, label: 'Jing Qi', note: 'prenatal · Kidneys', scene: 'jing-yuan', at: '#jingqi' },
  yuan: { x: 0.4, y: 0.78, label: 'Yuan Qi', note: 'Original · source points', scene: 'jing-yuan', at: '#yuan' },
  zong: { x: 0.4, y: 0.37, label: 'Zong Qi', note: 'Gathering · chest', scene: 'zong', at: '#zong' },
  zhen: { x: 0.63, y: 0.57, label: 'Zhen Qi · True', note: '', scene: 'zhen', at: '#zhen' },
  ying: { x: 0.86, y: 0.4, label: 'Ying Qi', note: 'Nutritive · inside · Yin', scene: 'ying-wei', at: '#ying', above: true },
  wei: { x: 0.86, y: 0.75, label: 'Wei Qi', note: 'Protective · outside · Yang', scene: 'ying-wei', at: '#wei' },
};
const QI_LINKS = [['jing', 'yuan'], ['gu', 'zong'], ['kong', 'zong'], ['zong', 'zhen'], ['yuan', 'zhen'], ['zhen', 'ying'], ['zhen', 'wei']];
const QI_ORDER = ['types', 'jing-yuan', 'gu-kong', 'zong', 'zhen', 'ying-wei', 'organ-tien', 'qi-recap'];

/**
 * Draw the Qi map as it stands in scene `scene`: nodes from earlier scenes are already there
 * (at -1); this scene's nodes and links come in on their cues. `fade` dims the whole map.
 */
function qiMap(s, scene, { fade = 1 } = {}) {
  const u = unit(s);
  const now = QI_ORDER.indexOf(scene);
  const shown = (key) => QI_ORDER.indexOf(QI_NODES[key].scene) <= now;
  const when = (key) => (QI_NODES[key].scene === scene ? QI_NODES[key].at : -1);
  for (const [key, n] of Object.entries(QI_NODES)) {
    if (!shown(key)) continue;
    const at = when(key);
    const color = key === 'ying' ? 'ink' : key === 'wei' || key === 'zhen' ? 'red' : 'ink';
    s.box(n.label, { id: `qi-${key}`, x: s.W * n.x, y: s.H * n.y, size: u * 4.6, font: 'display', color, opacity: fade, at });
    if (n.note) s.text(n.note, { x: s.W * n.x, y: s.H * n.y + u * (n.above ? -8.5 : 8.5), size: u * 3.4, color: 'muted', opacity: fade, at });
  }
  for (const [a, b] of QI_LINKS) {
    if (!shown(a) || !shown(b)) continue;
    const newer = QI_ORDER.indexOf(QI_NODES[a].scene) > QI_ORDER.indexOf(QI_NODES[b].scene) ? a : b;
    s.arrow(`qi-${a}`, `qi-${b}`, { at: when(newer), color: 'ink', opacity: fade, width: 3 });
  }
}

/** One panel of the four Qi disharmonies: a brushed stream and its label. */
function streamPanel(s, cx, kind, title, note, at) {
  const u = unit(s);
  const y = s.cy - u * 4, half = s.safe.w * 0.08;
  s.draw({ x: cx, y, at, dur: 2, box: { x: 0, y: 0, w: half * 2, h: u * 24 } }, (ctx, life) => {
    const pts = [];
    for (let x = -half; x <= half; x += 4) {
      const t = (x + half) / (2 * half);
      let yy = Math.sin(t * TAU) * u * 3;
      if (kind === 'collapsed') yy += t * t * u * 12;
      pts.push([x, yy]);
    }
    if (kind === 'stagnant') {
      brush(ctx, pts.slice(0, Math.floor(pts.length * 0.55)), { p: life.p, w: u * 2, seed: 31 });
      bloom(ctx, u * 2, 0, u * 7, life.p, INK, { alpha: 0.4, rings: 4 });
      brush(ctx, [[u * 6, -u * 7], [u * 6, u * 7]], { p: life.p, w: u * 1.6, color: CINNABAR, seed: 32 });
      return;
    }
    const thin = kind === 'deficient';
    brush(ctx, kind === 'rebellious' ? pts.slice().reverse() : pts, {
      p: life.p, w: thin ? u * 0.6 : u * 2, alpha: thin ? 0.45 : 0.92, seed: 33,
    });
    if (kind === 'rebellious') {
      brush(ctx, [[-half + u * 4, -u * 4], [-half, 0], [-half + u * 4, u * 4]], { p: life.p * 1.5 - 0.5, w: u * 1.4, color: CINNABAR, seed: 34 });
    }
    if (kind === 'collapsed') {
      brush(ctx, [[half - u * 4, u * 6], [half, u * 12], [half + u * 4, u * 6]], { p: life.p * 1.5 - 0.5, w: u * 1.4, color: CINNABAR, seed: 35 });
    }
  });
  s.text(title, { x: cx, y: s.cy + u * 15, size: u * 5, font: 'display', at });
  s.text(note, { x: cx, y: s.cy + u * 22, size: u * 3.6, color: 'muted', at });
}

/** The three treasures as stacked ink circles, Shen on top and Jing at the base. */
function treasureStack(s, at = {}) {
  const u = unit(s);
  const x = s.cx - s.safe.w * 0.22;
  const rows = [
    { key: 'shen', y: s.cy - u * 26, name: 'Shen', note: 'Heaven · the Heart', color: CINNABAR },
    { key: 'qi', y: s.cy, name: 'Qi', note: 'the person · Spleen and Stomach', color: INK },
    { key: 'jing', y: s.cy + u * 26, name: 'Jing', note: 'Earth · the Kidneys', color: INK },
  ];
  rows.forEach((r, i) => {
    const when = at[r.key] ?? -1;
    s.draw({ x, y: r.y, at: when, dur: 1.4, box: { x: 0, y: 0, w: u * 22, h: u * 22, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 10, life.p, r.color, { alpha: 0.18 + i * 0.08, rings: 4 });
      enso(ctx, u * 9, life.p, { w: u * 1.4, color: r.color, start: -2.2 + i });
    });
    s.text(r.name, { x, y: r.y, size: u * 4.4, font: 'display', at: when });
    s.text(r.note, { x: x + u * 16, y: r.y, size: u * 4, align: 'left', at: when });
  });
  return { x, rows };
}

export default {
  // ---------- 1. A different way of seeing ----------
  opening(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.24, rx = s.cx + s.safe.w * 0.24;
    s.icon('bone', { x: lx, y: s.cy - u * 10, size: u * 22, color: 'muted', at: -1 });
    s.text('What is it made of?', { x: lx, y: s.cy + u * 18, size: u * 5.5, at: '#west' });
    // Five ink nodes joined in a ring: parts that exist through their relations.
    s.draw({ x: rx, y: s.cy - u * 10, at: '#east', dur: 3, box: { x: 0, y: 0, w: u * 36, h: u * 36, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 18, life.p, INK, { alpha: 0.08 });
      const r = u * 14;
      const nodes = [0, 1, 2, 3, 4].map((i) => [Math.cos(-Math.PI / 2 + (i * TAU) / 5) * r, Math.sin(-Math.PI / 2 + (i * TAU) / 5) * r]);
      nodes.forEach(([a, b], i) => {
        const [c, d] = nodes[(i + 1) % 5];
        const mx = (a + c) / 2 * 1.25, my = (b + d) / 2 * 1.25;
        brush(ctx, [[a, b], [mx, my], [c, d]], { p: life.p * 1.6 - i * 0.12, w: u * 0.9, seed: i + 1 });
      });
      nodes.forEach(([a, b], i) => bloom(ctx, a, b, u * 3.4, life.p * 1.6 - i * 0.12, i === 0 ? CINNABAR : INK, { alpha: 0.45, rings: 3 }));
    });
    s.text('How does it move and relate?', { x: rx, y: s.cy + u * 18, size: u * 5.5, at: '#east' });
  },

  roadmap(s) {
    const u = unit(s);
    const stops = ['Tao', 'Yin and Yang', 'Qi', 'Five Substances', 'The table'];
    const xs = s.row(stops.length, { width: s.safe.w * 0.86 });
    const y = s.cy;
    s.draw({ at: '#path', dur: 2.6, box: { x: s.cx, y, w: s.safe.w * 0.9, h: u * 10 } }, (ctx, life) => {
      const pts = [];
      for (let x = xs[0]; x <= xs[stops.length - 1]; x += 8) pts.push([x, y + Math.sin(x / 140) * u * 3]);
      brush(ctx, pts, { p: life.p, w: u * 1.4, dry: 0.08, seed: 9 });
    });
    stops.forEach((label, i) => {
      const at = i < 4 ? '#stops' : '#table';
      s.draw({ x: xs[i], y: y + Math.sin(xs[i] / 140) * u * 3, at, dur: 0.6 + i * 0.25 }, (ctx, life) => {
        bloom(ctx, 0, 0, u * 4, life.p, i === 4 ? CINNABAR : INK, { alpha: 0.5, rings: 3 });
      });
      s.text(label, { x: xs[i], y: y + (i % 2 ? u * 12 : -u * 11), size: u * 4.6, color: i === 4 ? 'red' : 'ink', at });
    });
  },

  // ---------- 2. The Tao ----------
  tao(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx, y: s.cy - u * 4, at: '#enso', dur: 3.2, box: { x: 0, y: 0, w: u * 64, h: u * 64, round: true } }, (ctx, life) => {
      enso(ctx, u * 28, life.p, { w: u * 4.2 });
    });
    s.text('Tao', { y: s.cy - u * 4, size: u * 10, font: 'display', at: '#enso' });
    s.text('before form · before time · before space', { y: s.safe.bottom - u * 6, size: u * 4.4, color: 'muted', at: '#before' });
  },

  'tao-2'(s) {
    const u = unit(s);
    s.camera([]);
    const cy = s.cy - u * 4;
    s.draw({ x: s.cx, y: cy, at: -1, box: { x: 0, y: 0, w: u * 64, h: u * 64, round: true } }, (ctx) => enso(ctx, u * 28, 1, { w: u * 4.2 }));
    s.text('cannot be defined', { x: s.cx - s.safe.w * 0.33, y: cy, size: u * 4.6, color: 'muted', at: '#limits' });
    s.draw({ x: s.cx, y: cy, at: '#from', dur: 3 }, (ctx, life) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.3, d = u * (33 + life.p * 9 * (0.6 + 0.4 * Math.abs(wob(i, 8))));
        bloom(ctx, Math.cos(a) * d, Math.sin(a) * d, u * 1.6, life.p * 1.3 - i * 0.03, INK, { alpha: 0.5, rings: 2 });
      }
    });
    s.text('all things come from it', { x: s.cx + s.safe.w * 0.33, y: cy, size: u * 4.6, color: 'muted', at: '#from' });
    s.draw({ x: s.cx, y: cy, at: '#still', dur: 1.6 }, (ctx, life) => bloom(ctx, 0, 0, u * 3, life.p, CINNABAR, { alpha: 0.7, rings: 3 }));
    s.text('order · stillness', { y: s.safe.bottom - u * 4, size: u * 4.4, color: 'muted', at: '#still' });
  },

  // ---------- 3. Yi, intention ----------
  yi(s) {
    const u = unit(s);
    s.text('Yi', { y: s.cy - u * 14, size: u * 14, font: 'display', at: '#yi' });
    s.text('intention', { y: s.cy + u * 1, size: u * 5.5, color: 'muted', at: '#yi' });
    s.draw({ at: '#law', dur: 2.2, box: { x: s.cx, y: s.cy + u * 18, w: s.safe.w * 0.7, h: u * 10 } }, (ctx, life) => {
      const pts = [];
      for (let x = s.cx - s.safe.w * 0.33; x <= s.cx + s.safe.w * 0.33; x += 6) pts.push([x, s.cy + u * 18 + Math.sin(x / 90) * u * 2]);
      brush(ctx, pts, { p: life.p, w: u * 1.6, seed: 11 });
    });
    s.text('natural law', { y: s.cy + u * 28, size: u * 4.4, color: 'muted', at: '#law' });
  },

  'yi-2'(s) {
    const u = unit(s);
    const y = s.cy + u * 4, x0 = s.cx - s.safe.w * 0.34, x1 = s.cx + s.safe.w * 0.34;
    s.box('Spleen', { x: x0, y: s.cy - u * 18, size: u * 5, color: 'yellow', at: '#spleen' });
    s.text('Yi directs the Qi', { x: s.cx, y: s.cy - u * 18, size: u * 5.5, at: '#spleen' });
    s.text('intention, not thought', { y: s.safe.bottom - u * 6, size: u * 4.4, color: 'muted', at: '#pure' });
    s.draw({ at: '#follow', dur: 3.5, box: { x: s.cx, y, w: x1 - x0, h: u * 16 } }, (ctx, life) => {
      const path = [];
      for (let x = x0; x <= x1; x += 6) path.push([x, y + Math.sin((x - x0) / 120) * u * 5]);
      brush(ctx, path, { p: Math.min(1, life.p * 1.6), w: u * 1.4, color: CINNABAR, seed: 12 });
      for (let i = 0; i < 9; i++) {
        const q = life.p * 1.4 - 0.4 - i * 0.05;
        if (q <= 0) continue;
        const k = Math.min(path.length - 1, Math.floor(q * path.length));
        bloom(ctx, path[k][0], path[k][1] + wob(i, 13) * u * 2, u * 2.2, 1, INK, { alpha: 0.35, rings: 2 });
      }
    });
    s.text('intention', { x: x0 + u * 8, y: y - u * 10, size: u * 4, color: 'red', at: '#follow' });
    s.text('Qi follows', { x: x1 - u * 10, y: y + u * 12, size: u * 4, at: '#follow' });
  },

  // ---------- 4. Yin and Yang ----------
  yinyang(s) {
    const u = unit(s);
    s.camera([]);
    const left = s.cx - s.safe.w * 0.22, right = s.cx + s.safe.w * 0.2;
    s.draw({ x: left, y: s.cy, at: '#split', dur: 2.4, box: { x: 0, y: 0, w: u * 52, h: u * 52, round: true } }, (ctx, life) => {
      enso(ctx, u * 24, 1, { w: u * 3 });
      taiji(ctx, u * 21, life.p, { fill: Math.max(0, life.p * 1.6 - 0.6) });
    });
    s.text('Yin', { x: left - u * 30, y: s.cy + u * 16, size: u * 5.5, font: 'display', at: '#names' });
    s.text('Yang', { x: left + u * 30, y: s.cy - u * 16, size: u * 5.5, font: 'display', at: '#names' });
    s.draw({ x: right, y: s.cy + u * 12, at: '#hill', dur: 2.2, box: { x: 0, y: -u * 14, w: u * 56, h: u * 40 } }, (ctx, life) => {
      const ridge = [[-u * 28, u * 10], [-u * 12, -u * 6], [0, -u * 18], [u * 14, -u * 5], [u * 28, u * 10]];
      brush(ctx, ridge, { p: life.p, w: u * 1.6, seed: 14 });
      bloom(ctx, u * 22, -u * 30, u * 6, life.p, CINNABAR, { alpha: 0.6, rings: 3 });
    });
    s.draw({ x: right, y: s.cy + u * 12, at: '#sides', dur: 1.8 }, (ctx, life) => {
      ctx.save();
      ctx.globalAlpha = 0.28 * life.p;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-u * 28, u * 10); ctx.lineTo(-u * 12, -u * 6); ctx.lineTo(0, -u * 18); ctx.lineTo(0, u * 10);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    s.text('shady · Yin', { x: right - u * 16, y: s.cy + u * 30, size: u * 4.2, color: 'muted', at: '#sides' });
    s.text('sunny · Yang', { x: right + u * 16, y: s.cy + u * 30, size: u * 4.2, color: 'red', at: '#sides' });
  },

  'yinyang-pairs'(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.2, rx = s.cx + s.safe.w * 0.2;
    s.text('Yin', { x: lx, y: s.safe.top + u * 8, size: u * 8, font: 'display', at: '#yin' });
    s.text('Yang', { x: rx, y: s.safe.top + u * 8, size: u * 8, font: 'display', color: 'red', at: '#yang' });
    const yin = ['quiet', 'dark', 'inward', 'downward'], yang = ['active', 'bright', 'outward', 'upward'];
    const ys = s.col(4, { height: s.safe.h * 0.42, y: s.cy });
    yin.forEach((w, i) => s.text(w, { x: lx, y: ys[i], size: u * 5, at: '#yin' }));
    yang.forEach((w, i) => s.text(w, { x: rx, y: ys[i], size: u * 5, at: '#yang' }));
    s.text('substance', { x: lx, y: s.safe.bottom - u * 6, size: u * 5.5, font: 'display', at: '#substance' });
    s.text('energy', { x: rx, y: s.safe.bottom - u * 6, size: u * 5.5, font: 'display', color: 'red', at: '#substance' });
  },

  principles(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Five principles', '#five');
    const x = s.cx + s.safe.w * 0.2, y = s.cy + u * 4;
    s.text('1 · two aspects', { x: s.cx - s.safe.w * 0.2, y: s.cy - u * 6, size: u * 5, at: '#p1' });
    s.draw({ x, y, at: '#p1', dur: 1.6, box: { x: 0, y: 0, w: u * 40, h: u * 40, round: true } }, (ctx, life) => {
      ctx.save();
      ctx.globalAlpha = 0.75 * life.p;
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(0, 0, u * 18, Math.PI / 2, -Math.PI / 2); ctx.fill();
      ctx.restore();
      enso(ctx, u * 18, life.p, { w: u * 1.6 });
    });
    s.text('2 · each divides again', { x: s.cx - s.safe.w * 0.2, y: s.cy + u * 12, size: u * 5, at: '#p2' });
    s.draw({ x, y, at: '#p2', dur: 1.6 }, (ctx, life) => {
      ctx.save();
      ctx.globalAlpha = 0.45 * life.p;
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, u * 18, 0, Math.PI / 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4efe3';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, u * 18, Math.PI, Math.PI * 1.5); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  },

  'principles-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Five principles', -1);
    const lx = s.cx - s.safe.w * 0.22;
    const items = [['3 · they create each other', '#p3'], ['4 · they control each other', '#p4'], ['5 · each turns into the other', '#p5']];
    const ys = s.col(3, { height: s.safe.h * 0.5, y: s.cy + u * 4 });
    items.forEach(([t, at], i) => s.text(t, { x: lx, y: ys[i], size: u * 5, at }));
    const x = s.cx + s.safe.w * 0.24;
    // 3: two strokes chasing each other round a circle.
    s.draw({ x, y: ys[0], at: '#p3', dur: 2 }, (ctx, life) => {
      const arc = (a0, color, seed) => {
        const pts = [];
        for (let a = 0; a <= 0.42; a += 0.01) pts.push([Math.cos(a0 + a * TAU) * u * 7, Math.sin(a0 + a * TAU) * u * 7]);
        brush(ctx, pts, { p: life.p, w: u * 1.2, color, seed });
      };
      arc(0, INK, 41); arc(Math.PI, CINNABAR, 42);
    });
    // 4: a balance beam that tips and settles.
    s.draw({ x, y: ys[1], at: '#p4', dur: 2.5 }, (ctx, life) => {
      const tilt = Math.sin(life.p * Math.PI * 2) * (1 - life.p) * 0.35;
      ctx.save(); ctx.rotate(tilt);
      brush(ctx, [[-u * 12, 0], [u * 12, 0]], { w: u * 1, dry: 0.02, seed: 43 });
      bloom(ctx, -u * 12, -u * 2, u * 3, 1, INK, { alpha: 0.6, rings: 2 });
      bloom(ctx, u * 12, -u * 2, u * 3, 1, CINNABAR, { alpha: 0.6, rings: 2 });
      ctx.restore();
      brush(ctx, [[0, 0], [-u * 3, u * 5], [u * 3, u * 5], [0, 0]], { w: u * 0.6, dry: 0.02, seed: 44 });
    });
    // 5: the sun sets as the moon rises.
    s.draw({ x, y: ys[2], at: '#p5', dur: 3 }, (ctx, life) => {
      const a = life.p * Math.PI;
      bloom(ctx, -Math.cos(a) * u * 10, -Math.sin(a) * u * 4, u * 3.5, 1 - life.p * 0.6, CINNABAR, { alpha: 0.6, rings: 2 });
      bloom(ctx, Math.cos(a) * u * 10, -Math.sin(Math.PI - a) * u * 4 + u * 2, u * 3, life.p, INK, { alpha: 0.6, rings: 2 });
      brush(ctx, [[-u * 14, u * 3], [u * 14, u * 3]], { w: u * 0.5, alpha: 0.5, dry: 0.02, seed: 45 });
    });
  },

  'yy-body'(s) {
    const u = unit(s);
    s.camera([]);
    const h = s.safe.h * 0.92, bx = s.cx;
    s.draw({ x: bx, y: s.cy, at: '#body', dur: 2.4, box: { x: 0, y: 0, w: h * 0.47, h } }, (ctx, life) => inkBody(ctx, h, life.p));
    const lx = s.cx - s.safe.w * 0.3, rx = s.cx + s.safe.w * 0.3;
    s.text('front · Yin', { x: lx, y: s.cy - u * 30, size: u * 4.6, at: '#frontback' });
    s.text('back · Yang', { x: rx, y: s.cy - u * 30, size: u * 4.6, color: 'red', at: '#frontback' });
    s.draw({ x: bx, y: s.cy, at: '#inout', dur: 1.6 }, (ctx, life) => {
      const [ox, oy] = bodyAt(h, 150, 215);
      bloom(ctx, ox, oy, h * 0.09, life.p, INK, { alpha: 0.35, rings: 4 });
    });
    s.text('organs inside · Yin', { x: lx, y: s.cy - u * 6, size: u * 4.2, at: '#inout' });
    s.text('skin and muscles · Yang', { x: rx, y: s.cy - u * 6, size: u * 4.2, color: 'red', at: '#inout' });
    s.draw({ x: bx, y: s.cy, at: '#limbs', dur: 2 }, (ctx, life) => {
      const arm = (pts, color, seed) => brush(ctx, pts.map(([x, y]) => bodyAt(h, x, y)), { p: life.p, w: u * 0.9, color, seed });
      arm([[90, 160], [82, 230], [74, 300], [66, 360]], CINNABAR, 51); // outer (lateral) arm
      arm([[210, 160], [218, 230], [226, 300], [234, 360]], CINNABAR, 52);
      arm([[101, 200], [97, 250], [92, 300]], INK, 53); // inner (medial) arm
      arm([[199, 200], [203, 250], [208, 300]], INK, 54);
    });
    s.text('inner limbs · Yin', { x: lx, y: s.cy + u * 18, size: u * 4.2, at: '#limbs' });
    s.text('outer limbs · Yang', { x: rx, y: s.cy + u * 18, size: u * 4.2, color: 'red', at: '#limbs' });
  },

  'yy-body-2'(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.2, rx = s.cx + s.safe.w * 0.2;
    s.text('Yin', { x: lx, y: s.safe.top + u * 8, size: u * 8, font: 'display', at: -1 });
    s.text('Yang', { x: rx, y: s.safe.top + u * 8, size: u * 8, font: 'display', color: 'red', at: -1 });
    s.text('structure', { x: lx, y: s.cy - u * 8, size: u * 5.5, at: '#structure' });
    s.text('function', { x: rx, y: s.cy - u * 8, size: u * 5.5, at: '#structure' });
    s.text('Blood and body fluids', { x: lx, y: s.cy + u * 12, size: u * 5.5, at: '#fluids' });
    s.text('Qi', { x: rx, y: s.cy + u * 12, size: u * 5.5, at: '#fluids' });
  },

  'yy-illness'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Yin and Yang in illness', '#illness');
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22;
    s.text('chronic · slow to start · cold', { x: lx, y: s.cy - u * 10, size: u * 4.6, at: '#yinill' });
    s.text('acute · quick to start · hot', { x: rx, y: s.cy - u * 10, size: u * 4.6, color: 'red', at: '#yangill' });
    s.icon('snowflake', { x: lx, y: s.cy + u * 12, size: u * 13, color: 'blue', at: '#clients' });
    s.text('cold, wants to stay covered', { x: lx, y: s.cy + u * 27, size: u * 4, color: 'muted', at: '#clients' });
    s.icon('flame', { x: rx, y: s.cy + u * 12, size: u * 13, color: 'red', at: '#clients' });
    s.text('flushed and restless', { x: rx, y: s.cy + u * 27, size: u * 4, color: 'muted', at: '#clients' });
  },

  'yy-balance'(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx, y: s.cy - u * 4, at: 0, enter: 'fade', box: { x: 0, y: 0, w: u * 50, h: u * 50, round: true } }, (ctx, life) => {
      ctx.save();
      ctx.rotate(life.local * 0.25);
      taiji(ctx, u * 20, 1);
      ctx.restore();
      enso(ctx, u * 23, 1, { w: u * 2.4 });
    });
    s.text('balance', { y: s.safe.bottom - u * 4, size: u * 6, font: 'display', at: '#balance' });
  },

  'ten-thousand'(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx, y: s.cy, at: '#bloom', dur: 4.5, box: { x: 0, y: 0, w: s.safe.w, h: s.safe.h * 0.8 } }, (ctx, life) => {
      for (let i = 0; i < 90; i++) {
        const a = s.rand(i) * TAU, d = Math.sqrt(s.rand(i + 200)) * s.safe.w * 0.42;
        const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.5;
        const delay = d / (s.safe.w * 0.42);
        if (Math.abs(x) < s.safe.w * 0.26 && Math.abs(y) < u * 9) continue;
        bloom(ctx, x, y, u * (1 + s.rand(i + 400) * 3), life.p * 1.6 - delay * 0.8, s.rand(i + 600) > 0.85 ? CINNABAR : INK, { alpha: 0.5, rings: 2 });
      }
    });
    s.text('The Ten Thousand Things', { y: s.cy, size: u * 7.5, font: 'display', at: '#bloom' });
  },

  // ---------- 5. Qi ----------
  qi(s) {
    const u = unit(s);
    s.camera([]);
    s.text('Qi', { y: s.safe.top + u * 8, size: u * 11, font: 'display', at: '#qi' });
    // Mist on the left gathers into drops on the right, and back.
    s.draw({ x: s.cx, y: s.cy + u * 4, at: '#verge', dur: 5, box: { x: 0, y: 0, w: s.safe.w * 0.8, h: u * 30 } }, (ctx, life) => {
      for (let i = 0; i < 60; i++) {
        const t = i / 59, x = (t - 0.5) * s.safe.w * 0.75;
        const y = (s.rand(i) - 0.5) * u * 22 * (1 - t * 0.85);
        const r = u * (0.8 + t * t * 3.2);
        bloom(ctx, x, y, r, life.p * 1.5 - t * 0.5, INK, { alpha: 0.12 + t * 0.4, rings: 2 });
      }
    });
    s.text('energy', { x: s.cx - s.safe.w * 0.33, y: s.cy + u * 22, size: u * 4.6, color: 'muted', at: '#verge' });
    s.text('matter', { x: s.cx + s.safe.w * 0.33, y: s.cy + u * 22, size: u * 4.6, at: '#verge' });
    s.text('not measured by modern science', { y: s.safe.bottom - u * 3, size: u * 4, color: 'muted', at: '#measure' });
  },

  'qi-sources'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Where Qi comes from', '#two');
    const lx = s.cx - s.safe.w * 0.26, rx = s.cx + s.safe.w * 0.18;
    s.icon('baby', { x: lx, y: s.cy - u * 4, size: u * 14, color: 'ink', at: '#inherited' });
    s.text('Inherited', { x: lx, y: s.cy + u * 12, size: u * 5.5, font: 'display', at: '#inherited' });
    s.text('Essence in the Kidneys', { x: lx, y: s.cy + u * 20, size: u * 4, color: 'muted', at: '#inherited' });
    s.icon('utensils', { x: rx - u * 12, y: s.cy - u * 4, size: u * 12, color: 'ink', at: '#acquired' });
    s.icon('wind', { x: rx + u * 12, y: s.cy - u * 4, size: u * 12, color: 'ink', at: '#acquired' });
    s.text('Acquired', { x: rx, y: s.cy + u * 12, size: u * 5.5, font: 'display', at: '#acquired' });
    s.text('food: Spleen, Stomach · air: Lungs', { x: rx, y: s.cy + u * 20, size: u * 4, color: 'muted', at: '#acquired' });
  },

  'qi-functions'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Five jobs of Qi', '#five');
    const jobs = [
      ['refresh-cw', 'transforms', '#transforms'], ['shield', 'protects', '#protects'], ['anchor', 'holds', '#holds'],
      ['waves', 'moves', '#moves'], ['flame', 'warms', '#moves'],
    ];
    const xs = s.row(jobs.length, { width: s.safe.w * 0.86 });
    jobs.forEach(([icon, label, at], i) => {
      s.icon(icon, { x: xs[i], y: s.cy - u * 2, size: u * 12, color: i === 4 ? 'red' : 'ink', at });
      s.text(label, { x: xs[i], y: s.cy + u * 14, size: u * 5, at });
    });
  },

  // ---------- 6. The types of Qi ----------
  types(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ at: '#journey', dur: 4, box: { x: s.cx, y: s.cy, w: s.safe.w * 0.9, h: u * 30 } }, (ctx, life) => {
      const pts = [];
      for (let x = s.safe.left; x <= s.safe.right; x += 6) {
        const t = (x - s.safe.left) / s.safe.w;
        pts.push([x, s.cy + Math.sin(t * TAU * 1.5) * u * 9 * (1 - t * 0.6)]);
      }
      brush(ctx, pts, { p: life.p, w: u * 1.8, seed: 61 });
    });
    s.text('one Qi, many forms', { y: s.safe.top + u * 8, size: u * 7, font: 'display', at: '#journey' });
    s.text('each with a name and a job', { y: s.safe.bottom - u * 6, size: u * 4.4, color: 'muted', at: '#names' });
  },

  'jing-yuan'(s) {
    s.camera([]);
    qiMap(s, 'jing-yuan');
  },
  'gu-kong'(s) {
    s.camera([]);
    qiMap(s, 'gu-kong');
  },
  zong(s) {
    const u = unit(s);
    s.camera([]);
    qiMap(s, 'zong');
    s.text('breath · heartbeat · voice · limbs', { x: s.W * 0.4, y: s.H * 0.37 - u * 9, size: u * 3.6, color: 'red', at: '#zongjobs' });
  },
  zhen(s) {
    s.camera([]);
    qiMap(s, 'zhen');
  },
  'ying-wei'(s) {
    s.camera([]);
    qiMap(s, 'ying-wei');
  },

  'organ-tien'(s) {
    const u = unit(s);
    s.camera([]);
    qiMap(s, 'organ-tien', { fade: 0.18 });
    s.box('Organ Qi', { x: s.cx - s.safe.w * 0.15, y: s.cy - u * 6, size: u * 5, font: 'display', at: '#organ' });
    s.box('Channel Qi', { x: s.cx + s.safe.w * 0.15, y: s.cy - u * 6, size: u * 5, font: 'display', at: '#organ' });
    s.draw({ x: s.cx, y: s.cy, at: '#tien', dur: 3 }, (ctx, life) => bloom(ctx, 0, 0, s.safe.w * 0.5, life.p, '#b08a2e', { alpha: 0.12, rings: 4 }));
    s.text('Tien Qi · Heavenly Qi, all around us', { y: s.cy + u * 18, size: u * 5, font: 'display', at: '#tien' });
  },

  'qi-recap'(s) {
    const u = unit(s);
    s.camera([]);
    qiMap(s, 'qi-recap');
    s.text('True Qi feeds, protects and moves the body', { y: s.safe.top + u * 2, size: u * 4.6, font: 'display', color: 'red', at: '#recap' });
  },

  // ---------- 7. When Qi goes wrong ----------
  disharmony(s) {
    s.camera([]);
    heading(s, 'Four ways Qi goes wrong', '#four');
    const xs = s.row(4, { width: s.safe.w * 0.76 });
    streamPanel(s, xs[0], 'deficient', 'Deficient', 'fatigue', '#deficient');
    streamPanel(s, xs[1], 'collapsed', 'Collapsed', 'prolapse, dropping', '#collapsed');
  },

  'disharmony-2'(s) {
    s.camera([]);
    heading(s, 'Four ways Qi goes wrong', -1);
    const xs = s.row(4, { width: s.safe.w * 0.76 });
    streamPanel(s, xs[0], 'deficient', 'Deficient', 'fatigue', -1);
    streamPanel(s, xs[1], 'collapsed', 'Collapsed', 'prolapse, dropping', -1);
    streamPanel(s, xs[2], 'stagnant', 'Stagnant', 'dull, achy pain', '#stagnant');
    streamPanel(s, xs[3], 'rebellious', 'Rebellious', 'cough, vomiting', '#rebellious');
  },

  flow(s) {
    const u = unit(s);
    s.camera([]);
    s.text('Huang Di Nei Jing', { y: s.safe.top + u * 6, size: u * 4.4, color: 'muted', at: '#quote' });
    s.text('Where there is pain, there is no flow.', { y: s.cy - u * 12, size: u * 6, font: 'display', at: '#flow' });
    s.text('Where there is flow, there is no pain.', { y: s.cy + u * 2, size: u * 6, font: 'display', color: 'red', at: 'flow#2' });
    s.draw({ at: '#flow', dur: 4, box: { x: s.cx, y: s.cy + u * 22, w: s.safe.w * 0.8, h: u * 8 } }, (ctx, life) => {
      const pts = [];
      for (let x = s.cx - s.safe.w * 0.38; x <= s.cx + s.safe.w * 0.38; x += 6) pts.push([x, s.cy + u * 22 + Math.sin(x / 70) * u * 2]);
      brush(ctx, pts, { p: life.p, w: u * 1.2, seed: 71 });
    });
  },

  // ---------- 8. Blood and Body Fluids ----------
  blood(s) {
    const u = unit(s);
    s.camera([]);
    const x = s.cx - s.safe.w * 0.22;
    s.draw({ x, y: s.cy, at: '#blood', dur: 2.5, box: { x: 0, y: 0, w: u * 40, h: u * 40, round: true } }, (ctx, life) => bloom(ctx, 0, 0, u * 18, life.p, CINNABAR, { alpha: 0.35, rings: 6 }));
    s.text('Blood · Yin', { x, y: s.cy, size: u * 6, font: 'display', at: '#blood' });
    const rx = s.cx + s.safe.w * 0.2;
    s.icon('utensils', { x: rx - u * 20, y: s.cy - u * 14, size: u * 8, at: '#food' });
    s.text('made from Food Qi', { x: rx - u * 12, y: s.cy - u * 14, size: u * 4.4, align: 'left', at: '#food' });
    s.icon('moon', { x: rx - u * 20, y: s.cy + u * 10, size: u * 8, at: '#night' });
    s.text('holds the mind at night', { x: rx - u * 12, y: s.cy + u * 10, size: u * 4.4, align: 'left', at: '#night' });
  },

  'blood-qi'(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx, y: s.cy - u * 6, at: '#pair', dur: 3, box: { x: 0, y: 0, w: s.safe.w * 0.8, h: u * 20 } }, (ctx, life) => {
      const a = [], b = [];
      for (let x = -s.safe.w * 0.38; x <= s.safe.w * 0.38; x += 5) {
        a.push([x, Math.sin(x / 80) * u * 7]);
        b.push([x, -Math.sin(x / 80) * u * 7]);
      }
      brush(ctx, a, { p: life.p, w: u * 1.4, seed: 81 });
      brush(ctx, b, { p: life.p, w: u * 1.4, color: CINNABAR, seed: 82 });
    });
    s.text('Qi moves, holds and makes Blood', { x: s.cx - s.safe.w * 0.22, y: s.cy + u * 12, size: u * 4.2, at: '#mutual' });
    s.text('Blood nourishes Qi', { x: s.cx + s.safe.w * 0.22, y: s.cy + u * 12, size: u * 4.2, color: 'red', at: '#mutual' });
    s.text('Qi is the commander of Blood. Blood is the mother of Qi.', { y: s.safe.bottom - u * 4, size: u * 4.8, font: 'display', at: '#saying' });
  },

  'blood-dis'(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22;
    s.draw({ x: lx, y: s.cy - u * 8, at: '#deficient', dur: 2, box: { x: 0, y: 0, w: u * 30, h: u * 30, round: true } }, (ctx, life) => bloom(ctx, 0, 0, u * 13, life.p, CINNABAR, { alpha: 0.12, rings: 4 }));
    s.text('Deficient Blood', { x: lx, y: s.cy + u * 14, size: u * 5, font: 'display', at: '#deficient' });
    s.text('restless mind · insomnia · vague anxiety', { x: lx, y: s.cy + u * 22, size: u * 3.8, color: 'muted', at: '#deficient' });
    s.draw({ x: rx, y: s.cy - u * 8, at: '#stagnant', dur: 1.5, box: { x: 0, y: 0, w: u * 30, h: u * 30, round: true } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 10, life.p, '#6e1f19', { alpha: 0.6, rings: 4 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        brush(ctx, [[Math.cos(a) * u * 9, Math.sin(a) * u * 9], [Math.cos(a) * u * 14, Math.sin(a) * u * 14]], { p: life.p, w: u * 0.8, color: CINNABAR, dry: 0.4, seed: 90 + i });
      }
    });
    s.text('Stagnant Blood', { x: rx, y: s.cy + u * 14, size: u * 5, font: 'display', at: '#stagnant' });
    s.text('sharp · stabbing · fixed · worse with rest', { x: rx, y: s.cy + u * 22, size: u * 3.8, color: 'muted', at: '#stagnant' });
  },

  fluids(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Body Fluids', '#two');
    const lx = s.cx - s.safe.w * 0.22, rx = s.cx + s.safe.w * 0.22;
    s.draw({ x: lx, y: s.cy - u * 4, at: '#jin', dur: 2, box: { x: 0, y: 0, w: u * 30, h: u * 24 } }, (ctx, life) => {
      for (let i = 0; i < 3; i++) brush(ctx, [[-u * 13, -u * 6 + i * u * 6], [u * 13, -u * 6 + i * u * 6 + u]], { p: life.p, w: u * 0.5, color: '#2f4f6b', alpha: 0.5, seed: 100 + i });
    });
    s.text('Jin · clear and thin', { x: lx, y: s.cy + u * 12, size: u * 5, font: 'display', at: '#jin' });
    s.text('sweat · tears · saliva', { x: lx, y: s.cy + u * 19, size: u * 3.8, color: 'muted', at: '#jin' });
    s.draw({ x: rx, y: s.cy - u * 4, at: '#ye', dur: 2, box: { x: 0, y: 0, w: u * 30, h: u * 24 } }, (ctx, life) => {
      bloom(ctx, 0, 0, u * 11, life.p, '#2f4f6b', { alpha: 0.4, rings: 5 });
    });
    s.text('Ye · thick and heavy', { x: rx, y: s.cy + u * 12, size: u * 5, font: 'display', at: '#ye' });
    s.text('joints · brain · spine · marrow', { x: rx, y: s.cy + u * 19, size: u * 3.8, color: 'muted', at: '#ye' });
    s.text('too little: dryness · too much: phlegm, swelling', { y: s.safe.bottom - u * 3, size: u * 4.2, at: '#dis' });
  },

  // ---------- 9. Jing and Shen ----------
  jing(s) {
    const u = unit(s);
    s.camera([]);
    s.draw({ x: s.cx, y: s.cy - u * 14, at: '#jing', dur: 1.6, box: { x: 0, y: 0, w: u * 20, h: u * 14, round: true } }, (ctx, life) => {
      ctx.save(); ctx.scale(1, 0.7); bloom(ctx, 0, 0, u * 8, life.p, INK, { alpha: 0.6, rings: 4 }); ctx.restore();
    });
    s.text('Jing · Essence', { y: s.cy + u * 0, size: u * 6, font: 'display', at: '#jing' });
    const lx = s.cx - s.safe.w * 0.24, rx = s.cx + s.safe.w * 0.24;
    s.text('Prenatal', { x: lx, y: s.cy + u * 16, size: u * 5, font: 'display', at: '#prenatal' });
    s.text('from parents · Kidneys · cannot be replaced', { x: lx, y: s.cy + u * 24, size: u * 3.8, color: 'muted', at: '#prenatal' });
    s.text('Postnatal', { x: rx, y: s.cy + u * 16, size: u * 5, font: 'display', at: '#postnatal' });
    s.text('food: Spleen · air: Lungs', { x: rx, y: s.cy + u * 24, size: u * 3.8, color: 'muted', at: '#postnatal' });
  },

  'jing-2'(s) {
    const u = unit(s);
    s.camera([]);
    const tx = s.cx - s.safe.w * 0.24, base = s.cy + u * 24;
    s.draw({ x: tx, y: base, at: '#functions', dur: 4, box: { x: 0, y: -u * 24, w: u * 40, h: u * 50 } }, (ctx, life) => {
      brush(ctx, [[0, 0], [u, -u * 18], [0, -u * 36]], { p: life.p * 1.4, w: u * 2, dry: 0.1, seed: 111 });
      const branches = [[-u * 12, -u * 30, 0.3], [u * 13, -u * 26, 0.4], [-u * 9, -u * 42, 0.55], [u * 9, -u * 44, 0.6]];
      branches.forEach(([bx, by, d], i) => {
        const sy = -u * (16 + i * 6);
        brush(ctx, [[0, sy], [bx * 0.6, (sy + by) / 2], [bx, by]], { p: (life.p - d) * 2.5, w: u * 0.9, seed: 112 + i });
        bloom(ctx, bx, by, u * 4, (life.p - d) * 2, i % 2 ? CINNABAR : INK, { alpha: 0.3, rings: 3 });
      });
    });
    const rx = s.cx + s.safe.w * 0.18;
    s.text('growth · development · reproduction', { x: rx, y: s.cy - u * 26, size: u * 4.2, at: '#functions' });
    s.text('overwork and poor eating use it up', { x: rx, y: s.cy - u * 14, size: u * 4.2, color: 'muted', at: '#depletion' });
    s.text('fate: the cards you are dealt', { x: rx, y: s.cy + u * 8, size: u * 4.6, font: 'display', at: '#cards' });
    s.text('destiny: how you play them', { x: rx, y: s.cy + u * 18, size: u * 4.6, font: 'display', color: 'red', at: '#cards' });
  },

  shen(s) {
    const u = unit(s);
    s.camera([]);
    const ex = s.cx - s.safe.w * 0.2, ey = s.cy - u * 4;
    s.draw({ x: ex, y: ey, at: '#shen', dur: 2.4, box: { x: 0, y: 0, w: u * 44, h: u * 24 } }, (ctx, life) => {
      const lid = (sign) => {
        const pts = [];
        for (let t = 0; t <= 1; t += 0.02) pts.push([(t - 0.5) * u * 40, sign * Math.sin(t * Math.PI) * u * 9]);
        return pts;
      };
      brush(ctx, lid(-1), { p: life.p, w: u * 1.2, seed: 121 });
      brush(ctx, lid(1), { p: life.p, w: u * 1, seed: 122 });
      bloom(ctx, 0, 0, u * 7, life.p * 1.5 - 0.4, INK, { alpha: 0.7, rings: 4 });
      bloom(ctx, -u * 2, -u * 2, u * 2, life.p * 2 - 1, '#fbf8f1', { alpha: 0.9, rings: 2 });
    });
    const rx = s.cx + s.safe.w * 0.18;
    s.text('Shen · spirit', { x: rx, y: s.cy - u * 24, size: u * 6, font: 'display', at: '#shen' });
    s.text('lives in the Heart · shines through the eyes', { x: rx, y: s.cy - u * 10, size: u * 4, at: '#eyes' });
    s.text('comes from Jing and Qi', { x: rx, y: s.cy + u * 4, size: u * 4, at: '#mind' });
    s.text('disturbed: insomnia · dull eyes', { x: rx, y: s.cy + u * 18, size: u * 4, color: 'muted', at: '#dis' });
  },

  // ---------- 10. The Three Treasures ----------
  treasures(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The Three Treasures', '#three');
    treasureStack(s, { jing: '#jing', qi: '#qi', shen: '#shen' });
    s.text('one Qi at three densities', { x: s.cx + s.safe.w * 0.3, y: s.safe.bottom - u * 4, size: u * 4, color: 'muted', at: '#density' });
  },

  'treasures-2'(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'The Three Treasures', -1);
    const { x, rows } = treasureStack(s);
    s.text('received from the Tao', { x, y: s.safe.bottom - u * 2, size: u * 4, color: 'muted', at: '#tao' });
    s.draw({ x, y: rows[2].y, at: '#foundation', dur: 1.5 }, (ctx, life) => enso(ctx, u * 12, life.p, { w: u * 1, color: CINNABAR, start: 1 }));
    const h = s.safe.h * 0.72, bx = s.cx + s.safe.w * 0.3, by = s.cy - u * 2;
    s.draw({ x: bx, y: by, at: '#dantien', dur: 2.5, box: { x: 0, y: 0, w: h * 0.47, h } }, (ctx, life) => {
      inkBody(ctx, h, Math.min(1, life.p * 1.5), { wash: 0.06 });
      [[150, 62], [150, 190], [150, 300]].forEach(([gx, gy], i) => {
        const [px, py] = bodyAt(h, gx, gy);
        bloom(ctx, px, py, h * 0.035, life.p * 2 - 0.6 - i * 0.15, i === 0 ? CINNABAR : INK, { alpha: 0.7, rings: 3 });
      });
    });
    s.text('upper, middle and lower dan tien', { x: bx, y: s.safe.bottom - u * 2, size: u * 4, color: 'muted', at: '#dantien' });
  },

  // ---------- 11. Back to the table ----------
  dzrrt(s) {
    const u = unit(s);
    s.camera([]);
    const h = s.safe.h * 0.92, bx = s.cx - s.safe.w * 0.22;
    s.draw({ x: bx, y: s.cy, at: '#table', dur: 2, box: { x: 0, y: 0, w: h * 0.47, h } }, (ctx, life) => inkBody(ctx, h, life.p, { wash: 0.06 }));
    s.draw({ x: bx, y: s.cy, at: '#sinew', dur: 3.5 }, (ctx, life) => {
      const line = (pts, seed) => brush(ctx, pts.map(([x, y]) => bodyAt(h, x, y)), { p: life.p, w: u * 0.8, color: CINNABAR, alpha: 0.8, seed });
      line([[138, 40], [130, 130], [118, 250], [116, 380], [118, 500], [122, 600]], 131);
      line([[162, 40], [170, 130], [182, 250], [184, 380], [182, 500], [178, 600]], 132);
      line([[108, 140], [86, 220], [74, 320], [64, 390]], 133);
      line([[192, 140], [214, 220], [226, 320], [236, 390]], 134);
    });
    const rx = s.cx + s.safe.w * 0.16;
    s.text('where theory meets the table', { x: rx, y: s.cy - u * 24, size: u * 4.8, font: 'display', at: '#table' });
    s.text('the myofascial (sinew) channels', { x: rx, y: s.cy - u * 6, size: u * 4.4, color: 'red', at: '#sinew' });
    s.text('head to toe · medial to lateral', { x: rx, y: s.cy + u * 12, size: u * 4.4, at: '#direction' });
    s.arrow([rx - u * 22, s.cy + u * 22], [rx - u * 22, s.cy + u * 34], { at: '#direction', color: 'ink' });
    s.arrow([rx + u * 6, s.cy + u * 28], [rx + u * 24, s.cy + u * 28], { at: '#direction', color: 'ink' });
  },

  'dzrrt-2'(s) {
    const u = unit(s);
    s.camera([]);
    const lx = s.cx - s.safe.w * 0.32;
    const lines = [
      ['stimulates and balances the Qi', '#effects'], ['smooths the channels and their branches', '#effects'],
      ['improves circulation', '#effects'], ['moves Qi · relieves pain · restores balance', '#benefits'],
    ];
    const ys = s.col(4, { height: s.safe.h * 0.46, y: s.cy - u * 10 });
    lines.forEach(([t, at], i) => s.text(t, { x: lx, y: ys[i], size: u * 4.6, align: 'left', color: i === 3 ? 'red' : 'ink', at }));
    s.draw({ at: '#flow', dur: 3.5, box: { x: s.cx, y: s.safe.bottom - u * 10, w: s.safe.w * 0.8, h: u * 14 } }, (ctx, life) => {
      const y = s.safe.bottom - u * 10;
      bloom(ctx, s.cx - s.safe.w * 0.32, y, u * 6, 1 - life.p, INK, { alpha: 0.5, rings: 3 });
      const pts = [];
      for (let x = s.cx - s.safe.w * 0.36; x <= s.cx + s.safe.w * 0.38; x += 6) pts.push([x, y + Math.sin(x / 70) * u * 2.4]);
      brush(ctx, pts, { p: life.p, w: u * 1.2, seed: 141 });
    });
    s.text('stagnation → flow', { x: s.cx + s.safe.w * 0.28, y: s.safe.bottom - u * 20, size: u * 4.4, font: 'display', at: '#flow' });
  },

  closing(s) {
    const u = unit(s);
    s.camera([]);
    s.text('a traditional framework, not a substitute for medical care', { y: s.safe.bottom - u * 2, size: u * 3.6, color: 'muted', at: '#care' });
    s.draw({ x: s.cx, y: s.cy - u * 12, at: '#end', dur: 4, box: { x: 0, y: 0, w: u * 44, h: u * 44, round: true } }, (ctx, life) => {
      const pts = [];
      for (let a = 0; a <= 1.0; a += 0.005) {
        const ang = -2.2 + a * TAU;
        pts.push([Math.cos(ang) * u * 20, Math.sin(ang) * u * 20]);
      }
      brush(ctx, pts, { p: life.p, w: u * 3.6, dry: 0.15, seed: 151 });
    });
    s.text('Health is balance.', { y: s.cy + u * 18, size: u * 6, font: 'display', at: '#end' });
    s.text('Balance depends on flow.', { y: s.cy + u * 27, size: u * 6, font: 'display', color: 'red', at: 'flow' });
  },
};

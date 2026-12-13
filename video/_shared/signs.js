// Ink signs for the pathogens and pain types, drawn at 0, 0 with radius r and progress p.
// Edit here, never in a project's lib/ copy; tools/video/sync_shared.mjs copies it.
import { TAU, CINNABAR, brush, enso, bloom } from './ink.js';
import { HEX } from './trace.js';

export const COLD = '#3c5f8f';

// ---------- Pathogen signs, drawn at 0, 0 with radius r and progress p ----------

export const SIGN = {
  wind(ctx, r, p) {
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.04) {
        const x = -r + t * r * 1.7, y = (i - 1) * r * 0.45 + Math.sin(t * 5 + i) * r * 0.12;
        pts.push([x, y]);
      }
      const end = pts[pts.length - 1];
      for (let a = 0; a < 4.2; a += 0.3) pts.push([end[0] + Math.sin(a) * r * 0.18, end[1] - r * 0.18 + Math.cos(a) * r * 0.18]);
      brush(ctx, pts, { p, w: r * 0.07, seed: 3 + i });
    }
  },
  cold(ctx, r, p) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      brush(ctx, [[0, 0], [Math.cos(a) * r, Math.sin(a) * r]], { p, w: r * 0.07, color: COLD, seed: 10 + i });
      const m = r * 0.6, c = Math.cos(a), s = Math.sin(a);
      brush(ctx, [[c * m + (-s - c) * r * 0.18, s * m + (c - s) * r * 0.18], [c * m, s * m], [c * m + (s - c) * r * 0.18, s * m + (-c - s) * r * 0.18]], { p, w: r * 0.06, color: COLD, seed: 20 + i });
    }
  },
  heat(ctx, r, p) {
    bloom(ctx, 0, r * 0.2, r * 0.8, p, CINNABAR, { alpha: 0.3, rings: 4 });
    [-0.35, 0, 0.35].forEach((dx, i) => {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.05) pts.push([r * (dx + Math.sin(t * 5 + i) * 0.1 * (1 - t)), r * (0.7 - t * (1.4 + (i === 1 ? 0.4 : 0)))]);
      brush(ctx, pts, { p, w: r * 0.12, color: CINNABAR, dry: 0.35, seed: 30 + i });
    });
  },
  damp(ctx, r, p) {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * r * 0.6, y = (i % 2) * r * 0.35 - r * 0.1;
      const pts = [];
      for (let a = 0; a <= TAU + 0.01; a += 0.2) {
        const rr = r * 0.26;
        pts.push([x + Math.sin(a) * rr * (a < Math.PI ? 1 : 1), y + rr * 0.4 - Math.cos(a) * rr - (Math.abs(Math.sin(a / 2)) < 0.25 ? rr * 0.6 : 0)]);
      }
      brush(ctx, pts, { p, w: r * 0.06, color: HEX.water, seed: 40 + i });
    }
    brush(ctx, [[-r, r * 0.75], [r, r * 0.75]], { p, w: r * 0.09, color: HEX.water, alpha: 0.6, seed: 45 });
  },
  dry(ctx, r, p) {
    brush(ctx, [[-r, r * 0.1], [-r * 0.5, -r * 0.2], [-r * 0.1, r * 0.25], [r * 0.3, -r * 0.3], [r * 0.6, r * 0.1], [r, -r * 0.15]], { p, w: r * 0.07, color: HEX.earth, dry: 0.5, seed: 50 });
    brush(ctx, [[-r * 0.1, r * 0.25], [0, r * 0.7]], { p, w: r * 0.05, color: HEX.earth, dry: 0.5, seed: 51 });
    brush(ctx, [[r * 0.3, -r * 0.3], [r * 0.35, -r * 0.75]], { p, w: r * 0.05, color: HEX.earth, dry: 0.5, seed: 52 });
  },
  summer(ctx, r, p) {
    enso(ctx, r * 0.4, p, { w: r * 0.1, color: CINNABAR });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      brush(ctx, [[Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9]], { p, w: r * 0.06, color: CINNABAR, seed: 60 + i });
    }
    bloom(ctx, r * 0.5, r * 0.6, r * 0.3, p, HEX.water, { alpha: 0.4, rings: 3 });
  },
};

/** A sign at x, y, drawn in on `at`. */
export function sign(s, kind, x, y, r, at, dur = 1.4) {
  s.draw({ x, y, at, ...(at === -1 ? {} : { dur }), box: { x: 0, y: 0, w: r * 2.4, h: r * 2.4, round: true } }, (ctx, life) => SIGN[kind](ctx, r, life.p));
}


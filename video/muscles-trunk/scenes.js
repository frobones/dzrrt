// Scenes for "Muscles of the Trunk": one function per scene in script.md. Each muscle is
// drawn as its line of pull (./lib/pull.js) on the front and back figures.
import { unit, heading } from './lib/ink.js';
import { figurePair, sidePanel } from './lib/trace.js';
import { muscle, muscleScene, key, PANEL } from './lib/pull.js';

const RECAP = [
  ['neck: platysma · SCM · scalenes · splenius', '#neck'],
  ['back: trapezius · latissimus · levator · rhomboids · serratus posterior', '#back'],
  ['spine: erector spinae · semispinalis · multifidi · QL', '#deep'],
  ['front: four abdominal muscles · diaphragm', '#front'],
];

export default {
  // ---------- How to learn a muscle ----------
  opening(s) {
    s.camera([]);
    const F = figurePair(s);
    muscle(s, F, 'sternocleidomastoid', '#pull', 0);
    muscle(s, F, 'trapezius', '#pull', 1);
    sidePanel(s, 'Muscles of the trunk', [['name it', '#ask'], ['origin: where it starts', '#ask'], ['insertion: where it ends', '#ask'], ['describe by location and bone', '#loc'], ['it pulls the insertion', '#pull', 'red'], ['toward the origin', '#pull', 'red']], { sub: 'Handbook 4.55-4.61', at: '#list', ...PANEL(s) });
    key(s, '#pull');
  },

  // ---------- The neck ----------
  neck(s) {
    muscleScene(s, 'The neck', [
      [['platysma'], '#platysma', 'Platysma', 'tenses the neck skin'],
      [['sternocleidomastoid'], '#scm', 'Sternocleidomastoid', 'one side: tilts, turns the face away'],
    ]);
  },
  'neck-2'(s) {
    muscleScene(s, 'The neck', [
      [['anterior-scalene', 'middle-scalene', 'posterior-scalene'], '#scal', 'Scalenes', 'bend the neck, lift ribs 1-2'],
      [['splenius-capitis', 'splenius-cervicis'], '#splen', 'Splenius capitis, cervicis', 'extend; one side turns toward it'],
    ], { earlier: ['platysma', 'sternocleidomastoid'] });
  },

  // ---------- The upper back ----------
  back(s) {
    muscleScene(s, 'The upper back', [
      [['trapezius'], '#trap', 'Trapezius', 'lifts, retracts, rotates scapula'],
      [['latissimus-dorsi'], '#lat', 'Latissimus dorsi', 'extends, adducts, turns arm in'],
    ]);
  },
  'back-2'(s) {
    muscleScene(s, 'The upper back', [
      [['levator-scapulae'], '#lev', 'Levator scapulae', 'lifts the scapula'],
      [['rhomboid-minor', 'rhomboid-major'], '#rhom', 'Rhomboids', 'retract the scapula'],
      [['serratus-posterior-superior'], '#serr', 'Serratus posterior superior', 'lifts upper ribs'],
      [['serratus-posterior-inferior'], '#serr', 'Serratus posterior inferior', 'lowers lower ribs'],
    ]);
  },

  // ---------- The deep back ----------
  deep(s) {
    muscleScene(s, 'Erector spinae', [
      [['iliocostalis'], '#erector', 'Iliocostalis: outer', null],
      [['longissimus'], '#erector', 'Longissimus: middle', null],
      [['spinalis'], '#erector', 'Spinalis: by the spines', null],
      [[], '#erector', 'extend the spine;', null],
      [[], '#erector', 'one side bends it', null],
    ]);
  },
  'deep-2'(s) {
    muscleScene(s, 'The deep back', [
      [['semispinalis'], '#semi', 'Semispinalis', 'extends; turns to the other side'],
      [['multifidi'], '#multi', 'Multifidi', 'stabilize the spine'],
      [['quadratus-lumborum'], '#ql', 'Quadratus lumborum', 'bends low back; holds rib 12'],
    ]);
  },

  // ---------- The abdominal wall ----------
  abdomen(s) {
    muscleScene(s, 'The abdominal wall', [
      [['external-abdominal-oblique'], '#ext', 'External oblique', 'down and in'],
      [['internal-abdominal-oblique'], '#int', 'Internal oblique', 'up and in'],
      [['transversus-abdominis'], '#trans', 'Transversus abdominis', 'across, like a belt'],
      [['rectus-abdominis'], '#rectus', 'Rectus abdominis', 'pubis up to the ribs'],
    ], { sub: 'four muscles, three in layers' });
  },
  'abdomen-2'(s) {
    const u = unit(s);
    s.camera([]);
    const F = figurePair(s);
    ['external-abdominal-oblique', 'internal-abdominal-oblique', 'transversus-abdominis', 'rectus-abdominis'].forEach((id, c) => muscle(s, F, id, -1, c, { alpha: 0.35 }));
    const [lx] = F.front.at(150, 300);
    s.draw({ at: '#line', dur: 0.8 }, (ctx, life) => { ctx.save(); ctx.strokeStyle = '#a8322a'; ctx.lineWidth = u * 0.4; ctx.setLineDash([u, u]); ctx.beginPath(); ctx.moveTo(lx, F.front.at(150, 232)[1]); ctx.lineTo(lx, F.front.at(150, 232)[1] + (F.front.at(150, 372)[1] - F.front.at(150, 232)[1]) * life.p); ctx.stroke(); ctx.restore(); });
    sidePanel(s, 'Together', [['support the organs', '#jobs'], ['obliques: flex, rotate trunk', '#jobs'], ['rectus: flexes it', '#jobs'], ['they meet at the linea alba', '#line', 'red']], PANEL(s));
  },

  // ---------- Breathing ----------
  breath(s) {
    muscleScene(s, 'Breathing', [
      [['diaphragm'], '#dome', 'Diaphragm', 'a dome to a central tendon'],
      [[], '#breath', 'contracts: tendon down, air in', null],
      [['anterior-scalene', 'middle-scalene', 'serratus-posterior-superior'], '#helpers', 'Helpers: scalenes, serratus', 'lift the upper ribs'],
      [['quadratus-lumborum'], '#helpers', 'Quadratus lumborum', 'holds rib 12'],
    ]);
  },

  // ---------- Recap ----------
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    RECAP.forEach(([str, cue], i) => s.text(str, { y: s.safe.top + u * (26 + i * 11), size: u * 4.4, at: cue }));
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    RECAP.forEach(([str], i) => s.text(str, { y: s.safe.top + u * (26 + i * 11), size: u * 4.4, at: -1 }));
    s.text('Study site: the Anatomy tab, with each line of pull', { y: s.safe.bottom - u * 4, size: u * 4.6, font: 'display', color: 'red', at: '#site' });
  },
};

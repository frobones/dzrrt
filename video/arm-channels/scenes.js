// Scenes for "Tracing the Arm Channels": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js) and the channel and point data from the
// study site, all copied into lib/ by tools/video/sync_shared.mjs.
import { unit } from './lib/ink.js';
import { figurePair, traceChannel, markPoint, markEnd, sidePanel, chText } from './lib/trace.js';

const ARM_YIN = ['LU', 'PC', 'HT'];
const ARM_YANG = ['LI', 'SJ', 'SI'];

const figs = figurePair;

/** What each channel shows: its title line and the cues for start and end. */
const INFO = {
  LU: { sub: 'Arm Tai Yin · Yin · Metal · 3 to 5 am', start: 'below the collarbone', end: 'thumb', lines: [['begins below the outer collarbone', '#start'], ['front of the arm, thumb side', '#arm'], ['ends at the thumbnail', '#end', 'red']] },
  LI: { sub: 'Arm Yang Ming · Yang · Metal · 5 to 7 am', start: 'index finger', end: 'beside the nose', lines: [['begins at the index finger', '#start'], ['back of the arm, thumb side', '#arm'], ['over the shoulder and neck', '#end'], ['ends beside the nose', '#end', 'red']] },
  HT: { sub: 'Arm Shao Yin · Yin · Fire · 11 am to 1 pm', start: 'armpit', end: 'little finger', lines: [['begins in the armpit', '#start'], ['front of the arm, little finger side', '#arm'], ['ends at the little finger', '#end', 'red']] },
  SI: { sub: 'Arm Tai Yang · Yang · Fire · 1 to 3 pm', start: 'little finger', end: 'in front of the ear', lines: [['begins at the little finger', '#start'], ['back of the arm, little finger side', '#arm'], ['zigzags across the shoulder blade', '#scap'], ['ends in front of the ear', '#end', 'red']] },
  PC: { sub: 'Arm Jue Yin · Yin · Fire · 7 to 9 pm', start: 'beside the nipple', end: 'middle finger', lines: [['begins just outside the nipple', '#start'], ['middle of the front of the arm', '#arm'], ['ends at the middle finger', '#end', 'red']] },
  SJ: { sub: 'Arm Shao Yang · Yang · Fire · 9 to 11 pm', start: 'ring finger', end: 'outer eyebrow', lines: [['begins at the ring finger', '#start'], ['middle of the back of the arm', '#arm'], ['over the shoulder, around the ear', '#end'], ['ends at the outer eyebrow', '#end', 'red']] },
};
const NAMES = { LU: 'Lung', LI: 'Large Intestine', HT: 'Heart', SI: 'Small Intestine', PC: 'Pericardium', SJ: 'Triple Burner' };

/** One channel: traced from its start to its end over the two figures, with its panel. */
function channelScene(s, k) {
  const F = figs(s);
  const I = INFO[k];
  markEnd(s, F, k, 'start', { at: '#start', label: I.start, side: 1 });
  traceChannel(s, F, k, { at: '#arm', dur: 5, w: 0.75 });
  markEnd(s, F, k, 'end', { at: '#end', label: I.end, side: 1 });
  sidePanel(s, NAMES[k], I.lines, { sub: I.sub, color: chText(k) });
}

/** The same channel already drawn, for its second scene. */
function channelAgain(s, k, lines, { sinew = false, reverse = false, points = [] } = {}) {
  const F = figs(s);
  traceChannel(s, F, k, { w: 0.75 });
  if (sinew) traceChannel(s, F, k, { at: '#sinew', dur: 3.5, w: 2.4, alpha: 0.32, reverse });
  for (const [id, label, at] of points) markPoint(s, F, id, { at, label, ring: true });
  sidePanel(s, NAMES[k], lines, { sub: INFO[k].sub, color: chText(k), at: -1 });
}

export default {
  // ---------- How to trace ----------
  opening(s) {
    const F = figs(s, 0);
    for (const k of [...ARM_YIN, ...ARM_YANG]) traceChannel(s, F, k, { at: '#arms', dur: 3.5, head: false });
    sidePanel(s, 'Arm channels', [['fourteen channels on the exam', '#exam'], ['this video: the six arm channels', '#arms', 'red'], ['next: the six leg channels, Du and Ren', '#next', 'muted']]);
  },

  rules(s) {
    const F = figs(s);
    for (const k of ARM_YIN) traceChannel(s, F, k, { at: '#yin', dur: 2.5, head: false });
    for (const k of ARM_YANG) traceChannel(s, F, k, { at: '#yang', dur: 2.5, head: false });
    sidePanel(s, 'Where they run', [['standing, palms forward', '#stand'], ['arm Yin: the inner, palm side', '#yin', 'blue'], ['arm Yang: the outer, back side', '#yang', 'red']]);
  },

  'rules-2'(s) {
    const F = figs(s);
    for (const k of ARM_YIN) traceChannel(s, F, k, { at: '#yinflow', dur: 3, side: 1 });
    for (const k of ARM_YANG) traceChannel(s, F, k, { at: '#yangflow', dur: 3, side: 1 });
    sidePanel(s, 'Which way they flow', [['one direction each', '#flow'], ['arm Yin: chest → fingers', '#yinflow', 'blue'], ['arm Yang: fingers → shoulder, head', '#yangflow', 'red'], ['Yin hands over to Yang at the fingertip', '#pairs']]);
  },

  lanes(s) {
    const F = figs(s);
    const lanes = [['LU', 'LI', '#thumb', 'thumb side: Lung and Large Intestine'], ['PC', 'SJ', '#middle', 'middle: Pericardium and Triple Burner'], ['HT', 'SI', '#little', 'little finger side: Heart and Small Intestine']];
    lanes.forEach(([a, b, cue]) => {
      traceChannel(s, F, a, { at: cue, dur: 2, head: false, w: 0.9 });
      traceChannel(s, F, b, { at: cue, dur: 2, head: false, w: 0.9 });
    });
    sidePanel(s, 'Three lanes', lanes.map(([, , cue, str]) => [str, cue]).concat([['each pair shares a lane, front and back', '#same', 'muted']]));
  },

  // ---------- The six channels ----------
  lu(s) { channelScene(s, 'LU'); },
  'lu-2'(s) {
    channelAgain(s, 'LU', [['myofascial: thumb → chest', '#sinew', 'red'], ['kata step 27: the hollow below the collarbone', '#kata']], { sinew: true, reverse: true, points: [['LU1', 'LU 1', '#kata']] });
  },
  li(s) { channelScene(s, 'LI'); },
  'li-2'(s) {
    channelAgain(s, 'LI', [['LI 4, Hegu: Long Life point, step 32', '#li4', 'red'], ['LI 11, Qu Chi: step 30', '#li11'], ['myofascial: index finger → forehead', '#sinew']], { sinew: true, points: [['LI4', 'LI 4', '#li4'], ['LI11', 'LI 11', '#li11']] });
  },
  ht(s) { channelScene(s, 'HT'); },
  si(s) { channelScene(s, 'SI'); },
  'si-2'(s) {
    channelAgain(s, 'SI', [['SI 11, Tian Zong: Long Life, step 6', '#si11', 'red'], ['myofascial: little finger → forehead', '#sinew']], { sinew: true, points: [['SI11', 'SI 11', '#si11']] });
  },
  pc(s) { channelScene(s, 'PC'); },
  sj(s) { channelScene(s, 'SJ'); },
  'sj-2'(s) {
    channelAgain(s, 'SJ', [['myofascial: fourth finger → forehead', '#sinew'], ['all three arm Yang end on the head', '#group', 'red']], { sinew: true });
  },

  // ---------- Recap ----------
  recap(s) {
    const F = figs(s);
    for (const k of ARM_YIN) traceChannel(s, F, k, { at: '#yin', dur: 3 });
    for (const k of ARM_YANG) traceChannel(s, F, k, { at: '#yang', dur: 3 });
    sidePanel(s, 'Recap', [['palm side, chest → fingers:', '#yin', 'blue'], ['Lung · Pericardium · Heart', '#yin'], ['back side, fingers → head:', '#yang', 'red'], ['Large Intestine · Triple Burner · Small Intestine', '#yang']]);
  },

  closing(s) {
    const u = unit(s);
    const F = figs(s);
    for (const k of [...ARM_YIN, ...ARM_YANG]) traceChannel(s, F, k, { head: false });
    sidePanel(s, 'Practice', [['trace each on your own arm', '#practice'], ['say its name, direction and partner', '#practice']], { at: -1 });
    s.text('Study site: the Atlas plays each flow', { x: s.cx + s.safe.w * 0.08, y: s.safe.bottom - u * 4, size: u * 4.2, font: 'display', align: 'left', at: '#site' });
  },
};

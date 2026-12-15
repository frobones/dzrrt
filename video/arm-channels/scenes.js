// Scenes for "Tracing the Arm Channels": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js) and the channel and point data from the
// study site, all copied into lib/ by tools/video/sync_shared.mjs.
import { unit } from './lib/ink.js';
import { figurePair, traceChannel, markPoint, markEnd, sidePanel, chText } from './lib/trace.js';

const ARM_YIN = ['LU', 'PC', 'HT'];
const ARM_YANG = ['LI', 'SJ', 'SI'];

const figs = figurePair;

/**
 * What each channel shows: its title line, its start and end labels, and the panel lines on
 * their cues. The handbook draws the primary routes of LU, LI and HT only (3.77-3.79), so those
 * name their landmarks; the others name only the course's flow (3.31-3.32) and sinew channel (3.29).
 */
const INFO = {
  LU: { sub: 'Arm Tai Yin · Yin · Metal · 3 to 5 am', start: 'upper chest', end: 'thumb', lines: [['begins below the outer collarbone', '#start'], ['front of the arm, thumb side', '#arm'], ['ends at the thumb', '#end', 'red']] },
  LI: { sub: 'Arm Yang Ming · Yang · Metal · 5 to 7 am', start: 'index', end: 'nose', lines: [['begins at the index finger', '#start'], ['back of the arm, thumb side', '#arm'], ['over the shoulder and neck', '#end'], ['ends beside the nose', '#end', 'red']] },
  HT: { sub: 'Arm Shao Yin · Yin · Fire · 11 am to 1 pm', start: 'armpit', end: 'little finger', lines: [['begins in the armpit', '#start'], ['front of the arm, little finger side', '#arm'], ['ends at the little finger', '#end', 'red'], ['myofascial: little finger → chest', '#sinew']] },
  SI: { sub: 'Arm Tai Yang · Yang · Fire · 1 to 3 pm', start: 'hand', end: 'head', lines: [['partner: the Heart', '#name'], ['flows from the hand', '#start'], ['back of the arm, little finger side', '#arm'], ['to the head', '#end', 'red']] },
  PC: { sub: 'Arm Jue Yin · Yin · Fire · 7 to 9 pm', start: 'chest', end: 'hand', lines: [['flows from the chest', '#start'], ['middle of the front of the arm', '#arm'], ['to the hand', '#end', 'red'], ['myofascial: middle finger → chest', '#sinew']] },
  SJ: { sub: 'Arm Shao Yang · Yang · Fire · 9 to 11 pm', start: 'hand', end: 'head', lines: [['partner: the Pericardium', '#name'], ['flows from the hand', '#start'], ['middle of the back of the arm', '#arm'], ['to the head', '#end', 'red']] },
};
const NAMES = { LU: 'Lung', LI: 'Large Intestine', HT: 'Heart', SI: 'Small Intestine', PC: 'Pericardium', SJ: 'Triple Burner' };

/** One channel: traced from its start to its end over the two figures, then its sinew channel if a line names it. */
function channelScene(s, k) {
  const F = figs(s);
  const I = INFO[k];
  markEnd(s, F, k, 'start', { at: '#start', label: I.start, side: 1 });
  traceChannel(s, F, k, { at: '#arm', dur: s.time('#end') - s.time('#arm') + 0.8, w: 0.75 });
  if (I.lines.some(([, cue]) => cue === '#sinew')) traceChannel(s, F, k, { at: '#sinew', dur: 3, w: 2.4, alpha: 0.32, sinew: true });
  markEnd(s, F, k, 'end', { at: '#end', label: I.end, side: 1 });
  sidePanel(s, NAMES[k], I.lines, { sub: I.sub, color: chText(k) });
}

/** The same channel already drawn, for its second scene. */
function channelAgain(s, k, lines, { points = [] } = {}) {
  const F = figs(s);
  traceChannel(s, F, k, { w: 0.75 });
  traceChannel(s, F, k, { at: '#sinew', dur: 3.5, w: 2.4, alpha: 0.32, sinew: true });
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
    const lanes = [['LU', 'LI', '#thumb', 'thumb side: Lung, Large Intestine'], ['PC', 'SJ', '#middle', 'middle: Pericardium, Triple Burner'], ['HT', 'SI', '#little', 'little finger: Heart, Small Intestine']];
    lanes.forEach(([a, b, cue]) => {
      traceChannel(s, F, a, { at: cue, dur: 2, head: false, w: 0.9 });
      traceChannel(s, F, b, { at: cue, dur: 2, head: false, w: 0.9 });
    });
    sidePanel(s, 'Three lanes', lanes.map(([, , cue, str]) => [str, cue]).concat([['pairs share a lane, front and back', '#same', 'muted']]));
  },

  // ---------- The six channels ----------
  lu(s) { channelScene(s, 'LU'); },
  'lu-2'(s) {
    channelAgain(s, 'LU', [['myofascial: thumb → chest', '#sinew', 'red'], ['kata step 27: the subclavicular fossa', '#kata'], ['kata step 29, line 3: the Lung channel', '#biceps']]);
  },
  li(s) { channelScene(s, 'LI'); },
  'li-2'(s) {
    channelAgain(s, 'LI', [['LI 4, Hegu: Long Life point, step 32', '#li4', 'red'], ['LI 11, Qu Chi: step 30', '#li11'], ['myofascial: index finger → forehead', '#sinew']], { points: [['LI4', 'LI 4', '#li4'], ['LI11', 'LI 11', '#li11']] });
  },
  ht(s) { channelScene(s, 'HT'); },
  si(s) { channelScene(s, 'SI'); },
  'si-2'(s) {
    channelAgain(s, 'SI', [['SI 11, Tian Zong: Long Life, step 6', '#si11', 'red'], ['myofascial: little finger → forehead', '#sinew']], { points: [['SI11', 'SI 11', '#si11']] });
  },
  pc(s) { channelScene(s, 'PC'); },
  sj(s) { channelScene(s, 'SJ'); },
  'sj-2'(s) {
    channelAgain(s, 'SJ', [['myofascial: fourth finger → forehead', '#sinew'], ['all three arm Yang end on the head', '#group', 'red']]);
  },

  // ---------- Recap ----------
  recap(s) {
    const F = figs(s);
    for (const k of ARM_YIN) traceChannel(s, F, k, { at: '#yin', dur: 3 });
    for (const k of ARM_YANG) traceChannel(s, F, k, { at: '#yang', dur: 3 });
    sidePanel(s, 'Recap', [['palm side, chest → fingers:', '#yin', 'blue'], ['Lung · Pericardium · Heart', '#yin'], ['back side, fingers → head:', '#yang', 'red'], ['Large and Small Intestine · Triple Burner', '#yang']]);
  },

  closing(s) {
    const u = unit(s);
    const F = figs(s);
    for (const k of [...ARM_YIN, ...ARM_YANG]) traceChannel(s, F, k, { head: false });
    sidePanel(s, 'Practice', [['trace each on your own arm', '#practice'], ['say its name, direction and partner', '#practice']], { at: -1 });
    s.text('Study site: the Atlas plays each flow', { x: s.cx + s.safe.w * 0.08, y: s.safe.bottom - u * 4, size: u * 4.2, font: 'display', align: 'left', at: '#site' });
  },
};

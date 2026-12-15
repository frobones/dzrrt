// Scenes for "Tracing the Leg Channels, Du and Ren": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js) and the channel and point data from the
// study site, all copied into lib/ by tools/video/sync_shared.mjs.
import { unit } from './lib/ink.js';
import { figurePair as figs, traceChannel, markPoint, markEnd, sidePanel, chText } from './lib/trace.js';

const LEG_YANG = ['ST', 'GB', 'UB'];
const LEG_YIN = ['SP', 'LV', 'KD'];
const NAMES = { ST: 'Stomach', SP: 'Spleen', UB: 'Urinary Bladder', KD: 'Kidney', GB: 'Gall Bladder', LV: 'Liver', REN: 'Ren', DU: 'Du' };

/**
 * Each channel's title line, start and end labels, and panel lines on their cues. The handbook
 * draws none of these primary routes, so the words give only the course's flow (3.31-3.32) and
 * sinew channel (3.29).
 */
const INFO = {
  ST: { sub: 'Leg Yang Ming · Yang · Earth · 7 to 9 am', start: 'head', end: 'toes', lines: [['partner: the Spleen', '#name'], ['flows down from the head', '#start'], ['front of the body and leg', '#leg'], ['to the toes', '#end', 'red']] },
  SP: { sub: 'Leg Tai Yin · Yin · Earth · 9 to 11 am', start: 'big toe', end: 'trunk', lines: [['flows up from the big toe', '#start'], ['inner side of the leg', '#leg'], ['into the trunk', '#end', 'red'], ['myofascial: big toe → genitals', '#sinew']] },
  UB: { sub: 'Leg Tai Yang · Yang · Water · 3 to 5 pm', start: 'head', end: 'toes', lines: [['partner: the Kidney', '#name'], ['flows down from the head', '#start'], ['back of the body and leg', '#leg'], ['to the toes', '#end', 'red']] },
  KD: { sub: 'Leg Shao Yin · Yin · Water · 5 to 7 pm', start: null, end: 'trunk', lines: [['KD 1, Yong Quan: Long Life, step 24', '#kd1', 'red'], ['flows up from the foot', '#start'], ['inner side of the leg', '#leg'], ['into the trunk', '#end'], ['myofascial: sole → genitals', '#sinew']] },
  GB: { sub: 'Leg Shao Yang · Yang · Wood · 11 pm to 1 am', start: 'head', end: 'toes', lines: [['partner: the Liver', '#name'], ['flows down from the head', '#start'], ['side of the body and leg', '#leg'], ['to the toes', '#end', 'red']] },
  LV: { sub: 'Leg Jue Yin · Yin · Wood · 1 to 3 am', start: 'big toe', end: 'trunk', lines: [['partner: the Gall Bladder', '#name'], ['flows up from the big toe', '#start'], ['inner side of the leg', '#leg'], ['into the trunk', '#end', 'red']] },
  REN: { sub: 'Sea of Yin · front midline', start: null, end: null, lines: [['Sea of Yin', '#ren'], ['up the front midline', '#path'], ['over the abdomen and chest', '#path']] },
  DU: { sub: 'Sea of Yang · back midline', start: null, end: null, lines: [['Sea of Yang', '#du'], ['up the back midline', '#path'], ['along the spine', '#path'], ['with Ren: the only two extraordinary', '#pair'], ['vessels with points of their own', '#pair']] },
};

/** One channel traced from start to end over the figures, then its sinew channel if a line names it. */
function channelScene(s, k, { at = '#leg', dur = s.time('#end') - s.time('#leg') + 0.8 } = {}) {
  const F = figs(s);
  const I = INFO[k];
  if (I.start) markEnd(s, F, k, 'start', { at: '#start', label: I.start });
  traceChannel(s, F, k, { at, dur, w: 0.75 });
  if (at === '#leg') markEnd(s, F, k, 'end', { at: '#end', label: I.end });
  if (I.lines.some(([, cue]) => cue === '#sinew')) traceChannel(s, F, k, { at: '#sinew', dur: 3, w: 2.4, alpha: 0.32, sinew: true });
  sidePanel(s, NAMES[k], I.lines, { sub: I.sub, color: chText(k) });
  return F;
}

/** The channel already drawn, with its sinew channel and named points on their cues. */
function channelAgain(s, k, lines, { points = [] } = {}) {
  const F = figs(s);
  traceChannel(s, F, k, { w: 0.75 });
  traceChannel(s, F, k, { at: '#sinew', dur: 3.5, w: 2.4, alpha: 0.32, sinew: true });
  for (const [id, label, at] of points) markPoint(s, F, id, { at, label, ring: true });
  sidePanel(s, NAMES[k], lines, { sub: INFO[k].sub, color: chText(k), at: -1 });
}

export default {
  // ---------- How the leg channels run ----------
  opening(s) {
    const F = figs(s, 0);
    for (const k of [...LEG_YANG, ...LEG_YIN]) traceChannel(s, F, k, { at: '#legs', dur: 3.5, head: false });
    for (const k of ['REN', 'DU']) traceChannel(s, F, k, { at: '#dr', dur: 2.5, head: false, w: 0.8 });
    sidePanel(s, 'Leg channels', [['the last eight of fourteen', '#last'], ['six leg channels', '#legs', 'red'], ['Du and Ren on the midline', '#dr']]);
  },

  rules(s) {
    const F = figs(s);
    for (const k of LEG_YANG) traceChannel(s, F, k, { at: '#yang', dur: 3, head: false });
    for (const k of LEG_YIN) traceChannel(s, F, k, { at: '#yin', dur: 3, head: false });
    sidePanel(s, 'Where they run', [['leg Yang: outside of the leg', '#yang', 'red'], ['Stomach front · Gall Bladder side', '#yang'], ['Urinary Bladder back', '#yang'], ['leg Yin: inside of the leg', '#yin', 'blue'], ['Spleen · Liver · Kidney', '#yin']]);
  },

  'rules-2'(s) {
    const F = figs(s);
    for (const k of LEG_YANG) traceChannel(s, F, k, { at: '#yangflow', dur: 3.5, side: 1 });
    for (const k of LEG_YIN) traceChannel(s, F, k, { at: '#yinflow', dur: 3, side: 1 });
    sidePanel(s, 'Which way they flow', [['the reverse of the arms', '#flow'], ['leg Yang: head → toes', '#yangflow', 'red'], ['leg Yin: toes → trunk', '#yinflow', 'blue']]);
  },

  // ---------- The six leg channels ----------
  st(s) { channelScene(s, 'ST'); },
  'st-2'(s) {
    channelAgain(s, 'ST', [['ST 36, Zu San Li: Long Life, step 40', '#st36', 'red'], ['myofascial: 2nd and 3rd toes → cheek', '#sinew']], { points: [['ST36', 'ST 36', '#st36']] });
  },
  sp(s) { channelScene(s, 'SP'); },
  ub(s) { channelScene(s, 'UB'); },
  'ub-2'(s) {
    channelAgain(s, 'UB', [['back line 2: inner line, Shu points', '#kata', 'red'], ['back line 3: outer line', '#kata'], ['hamstrings and calf', '#legs'], ['myofascial: little toe → cheek', '#sinew']]);
  },
  kd(s) {
    const F = channelScene(s, 'KD');
    markPoint(s, F, 'KD1', { at: '#kd1', label: 'KD 1', ring: true });
  },
  gb(s) { channelScene(s, 'GB'); },
  'gb-2'(s) {
    channelAgain(s, 'GB', [['GB 20, Feng Chi: Long Life, step 2', '#gb20', 'red'], ['over the ITB and TFL, outer thigh', '#itb'], ['step 16: Ju Liao, Dai channel', '#hip'], ['step 17: Huantiao', '#huantiao'], ['myofascial: fourth toe → cheek', '#sinew']], { points: [['GB20', 'GB 20', '#gb20']] });
  },
  lv(s) { channelScene(s, 'LV'); },
  'lv-2'(s) {
    channelAgain(s, 'LV', [['step 43: top of the foot, LV 2', '#kata', 'red'], ['step 41, inner leg: Liver and Spleen', '#step41'], ['leg Yin myofascial: up to the genitals', '#sinew']], { points: [['LV2', 'LV 2', '#kata']] });
  },

  // ---------- Ren and Du ----------
  ren(s) { channelScene(s, 'REN', { at: '#path', dur: 3 }); },
  du(s) { channelScene(s, 'DU', { at: '#path', dur: 4 }); },

  // ---------- Recap ----------
  recap(s) {
    const F = figs(s);
    for (const k of LEG_YANG) traceChannel(s, F, k, { at: '#yang', dur: 3 });
    for (const k of LEG_YIN) traceChannel(s, F, k, { at: '#yin', dur: 3 });
    for (const k of ['REN', 'DU']) traceChannel(s, F, k, { at: '#dr', dur: 2, w: 0.8 });
    sidePanel(s, 'Recap', [['head → toes:', '#yang', 'red'], ['Stomach · Gall and Urinary Bladder', '#yang'], ['toes → trunk, inner leg:', '#yin', 'blue'], ['Spleen · Liver · Kidney', '#yin'], ['Ren front, Du back', '#dr']]);
  },

  closing(s) {
    const u = unit(s);
    const F = figs(s);
    for (const k of ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'UB', 'KD', 'PC', 'SJ', 'GB', 'LV', 'REN', 'DU']) traceChannel(s, F, k, { at: '#all', dur: 4, head: false });
    sidePanel(s, 'All fourteen', [['six arm, six leg, Du and Ren', '#all'], ['practice them on your own body', '#site']]);
    s.text('Study site: check each one in the Atlas', { x: s.cx + s.safe.w * 0.08, y: s.safe.bottom - u * 4, size: u * 4.2, font: 'display', align: 'left', at: '#site' });
  },
};

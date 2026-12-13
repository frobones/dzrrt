// Scenes for "Tracing the Leg Channels, Du and Ren": one function per scene in script.md.
// Helpers come from ../_shared (ink.js, trace.js) and the channel and point data from the
// study site, all copied into lib/ by tools/video/sync_shared.mjs.
import { unit } from './lib/ink.js';
import { figurePair as figs, traceChannel, markPoint, markEnd, sidePanel, chText } from './lib/trace.js';

const LEG_YANG = ['ST', 'GB', 'UB'];
const LEG_YIN = ['SP', 'LV', 'KD'];
const NAMES = { ST: 'Stomach', SP: 'Spleen', UB: 'Urinary Bladder', KD: 'Kidney', GB: 'Gall Bladder', LV: 'Liver', REN: 'Ren', DU: 'Du' };

/** Each channel's title line, start and end labels, and panel lines on their cues. */
const INFO = {
  ST: { sub: 'Leg Yang Ming · Yang · Earth · 7 to 9 am', start: 'below the eye', end: 'second toe', lines: [['begins below the eye', '#start'], ['around the face, up to the forehead', '#face'], ['down the chest and abdomen', '#trunk'], ['front of the thigh, outside of the shin', '#leg'], ['ends at the second toe', '#end', 'red']] },
  SP: { sub: 'Leg Tai Yin · Yin · Earth · 9 to 11 am', start: 'big toe', end: 'side of the chest', lines: [['begins at the big toe', '#start'], ['inner shin, knee and thigh', '#leg'], ['side of the abdomen', '#end'], ['ends on the side of the chest', '#end', 'red']] },
  UB: { sub: 'Leg Tai Yang · Yang · Water · 3 to 5 pm', start: 'inner eye', end: 'little toe', lines: [['begins at the inner corner of the eye', '#start'], ['over the top of the head', '#head'], ['two lines down each side of the spine', '#back'], ['behind the knee, calf, outer ankle', '#leg'], ['ends at the little toe', '#end', 'red']] },
  KD: { sub: 'Leg Shao Yin · Yin · Water · 5 to 7 pm', start: null, end: 'below the collarbone', lines: [['begins on the sole: KD 1, step 24', '#start'], ['inner ankle, then up the inner leg', '#leg'], ['close to the midline of the trunk', '#end'], ['ends below the collarbone', '#end', 'red']] },
  GB: { sub: 'Leg Shao Yang · Yang · Wood · 11 pm to 1 am', start: 'outer eye', end: 'fourth toe', lines: [['begins at the outer corner of the eye', '#start'], ['zigzags over the side of the head', '#head'], ['top of the shoulder, side of the trunk', '#trunk'], ['outside of the hip, thigh and leg', '#leg'], ['ends at the fourth toe', '#end', 'red']] },
  LV: { sub: 'Leg Jue Yin · Yin · Wood · 1 to 3 am', start: 'big toe', end: 'below the nipple', lines: [['begins at the big toe', '#start'], ['top of the foot, first two toes', '#foot'], ['inner leg and thigh to the groin', '#leg'], ['ends on the ribs below the nipple', '#end', 'red']] },
  REN: { sub: 'Sea of Yin · front midline', start: 'pubic bone', end: 'below the lip', lines: [['up the front midline', '#ren'], ['pubic bone, abdomen, chest', '#path'], ['ends below the lower lip', '#end', 'red']] },
  DU: { sub: 'Sea of Yang · back midline', start: 'tailbone', end: 'upper lip', lines: [['up the back midline', '#du'], ['tailbone, spine, over the head', '#path'], ['ends at the upper lip', '#end', 'red'], ['with Ren, one circle round the midline', '#pair']] },
};

/** One channel traced from start to end over the front and back figures. */
function channelScene(s, k, { at = '#leg', dur = 6, traceAt = null } = {}) {
  const F = figs(s);
  const I = INFO[k];
  markEnd(s, F, k, 'start', { at: k === 'REN' || k === 'DU' ? '#path' : '#start', label: I.start });
  traceChannel(s, F, k, { at: traceAt ?? at, dur, w: 0.75 });
  markEnd(s, F, k, 'end', { at: '#end', label: I.end });
  sidePanel(s, NAMES[k], I.lines, { sub: I.sub, color: chText(k) });
  return F;
}

/** The channel already drawn, with its sinew channel and named points on their cues. */
function channelAgain(s, k, lines, { sinew = true, reverse = false, points = [] } = {}) {
  const F = figs(s);
  traceChannel(s, F, k, { w: 0.75 });
  if (sinew) traceChannel(s, F, k, { at: '#sinew', dur: 3.5, w: 2.4, alpha: 0.32, reverse });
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
  st(s) { channelScene(s, 'ST', { traceAt: '#face', dur: 9 }); },
  'st-2'(s) {
    channelAgain(s, 'ST', [['ST 36, Zu San Li: Long Life point, step 40', '#st36', 'red'], ['myofascial: 2nd and 3rd toes → cheek', '#sinew']], { reverse: true, points: [['ST36', 'ST 36', '#st36']] });
  },
  sp(s) { channelScene(s, 'SP'); },
  ub(s) { channelScene(s, 'UB', { traceAt: '#head', dur: 9 }); },
  'ub-2'(s) {
    channelAgain(s, 'UB', [['back line 2: inner line, Shu points', '#kata', 'red'], ['back line 3: outer line', '#kata'], ['hamstrings and calf', '#legs'], ['myofascial: little toe → cheek', '#sinew']], { reverse: true });
  },
  kd(s) {
    const F = channelScene(s, 'KD');
    markPoint(s, F, 'KD1', { at: '#start', label: 'KD 1', ring: true });
  },
  gb(s) { channelScene(s, 'GB', { traceAt: '#head', dur: 9 }); },
  'gb-2'(s) {
    channelAgain(s, 'GB', [['GB 20, Feng Chi: Long Life point, step 2', '#gb20', 'red'], ['steps 16 and 17 work the hip', '#itb'], ['myofascial: fourth toe → cheek', '#sinew']], { reverse: true, points: [['GB20', 'GB 20', '#gb20'], ['GB30', 'GB 30', '#itb']] });
  },
  lv(s) { channelScene(s, 'LV', { traceAt: '#foot', dur: 6 }); },
  'lv-2'(s) {
    channelAgain(s, 'LV', [['step 43: top of the foot, LV 2', '#kata', 'red'], ['step 41: inner lower leg, Liver and Spleen', '#step41'], ['leg Yin myofascial: up to the genitals', '#sinew']], { points: [['LV2', 'LV 2', '#kata']] });
  },

  // ---------- Ren and Du ----------
  ren(s) { channelScene(s, 'REN', { traceAt: '#path', dur: 4 }); },
  du(s) { channelScene(s, 'DU', { traceAt: '#path', dur: 5 }); },

  // ---------- Recap ----------
  recap(s) {
    const F = figs(s);
    for (const k of LEG_YANG) traceChannel(s, F, k, { at: '#yang', dur: 3 });
    for (const k of LEG_YIN) traceChannel(s, F, k, { at: '#yin', dur: 3 });
    for (const k of ['REN', 'DU']) traceChannel(s, F, k, { at: '#dr', dur: 2, w: 0.8 });
    sidePanel(s, 'Recap', [['head → toes:', '#yang', 'red'], ['Stomach · Gall Bladder · Urinary Bladder', '#yang'], ['toes → trunk, inner leg:', '#yin', 'blue'], ['Spleen · Liver · Kidney', '#yin'], ['Ren front, Du back', '#dr']]);
  },

  closing(s) {
    const u = unit(s);
    const F = figs(s);
    for (const k of ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'UB', 'KD', 'PC', 'SJ', 'GB', 'LV', 'REN', 'DU']) traceChannel(s, F, k, { at: '#all', dur: 4, head: false });
    sidePanel(s, 'All fourteen', [['six arm, six leg, Du and Ren', '#all'], ['practice them on your own body', '#site']]);
    s.text('Study site: check each one in the Atlas', { x: s.cx + s.safe.w * 0.08, y: s.safe.bottom - u * 4, size: u * 4.2, font: 'display', align: 'left', at: '#site' });
  },
};

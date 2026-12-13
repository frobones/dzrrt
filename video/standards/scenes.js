// Scenes for "Standards of Practice": one card per scene in script.md (./lib/cards.js).
import { unit, heading } from './lib/ink.js';
import { card } from './lib/cards.js';

const RECAP = [
  ['allowed: bodywork within your training, records, referral', '#allowed'],
  ['never: diagnose, prescribe, share client information', '#not', 'red'],
  ['clean the same way for everyone', '#same'],
  ['the bodyworker always keeps the boundaries', '#bounds'],
];

export default {
  opening(s) {
    card(s, 'Standards of Practice', [['ethics', '#ethics'], ['hygiene and housekeeping', '#clean'], ['legal guidelines', '#law'], ['healthy relationships', '#bounds']], { titleAt: '#exam', markAt: '#exam', sub: 'Handbook 5.4' });
  },
  esoteric(s) {
    card(s, 'The Esoteric Principles', [['Professor Okazaki’s teachings', '#prof'], ['first aim: perfect your character', '#char', 'red'], ['gratitude: Heaven, Earth, Nature,', '#grat'], ['parents and teachers', '#grat'], ['gentle, modest; the fullest branch hangs lowest', '#modest'], ['honesty: the foundation of every virtue', '#honest', 'red']], { markAt: '#prof' });
  },
  code(s) {
    card(s, 'Code of Ethics', [['represent your training honestly', '#train'], ['do only what you are trained to do', '#train'], ['keep records; refer when needed', '#records'], ['keep everything confidential', '#private'], ['a clean, safe, private setting', '#safe'], ['bodywork and sex: completely separate', '#sex', 'red']], { markAt: '#pledge', sub: 'every student signs it' });
  },
  legal(s) {
    card(s, 'Legal guidelines', [['know the local regulations', '#know'], ['family and friends, unless the state forbids', '#family'], ['the training is not a license', '#family', 'red'], ['never diagnose, prescribe, or exceed training', '#never', 'red'], ['keep what clients say private', '#conf'], ['exception: disclosed abuse may be reported', '#abuse']], { markAt: '#know' });
  },
  bodyworker(s) {
    card(s, 'The bodyworker', [['short, smooth nails', '#hands'], ['nitrile, not latex, over a wound', '#hands'], ['no work when contagious', '#sick', 'red'], ['no work after alcohol', '#sick'], ['never touch broken skin', '#skin', 'red']], { markAt: '#hands' });
  },
  universal(s) {
    card(s, 'Universal Precautions', [['one routine for everyone', '#same', 'red'], ['you never have to guess', '#same'], ['wash hands, forearms, elbows', '#wash'], ['before and after every session', '#wash'], ['soap · friction · water · 15 seconds', '#four', 'red']], { markAt: '#same' });
  },
  housekeeping(s) {
    card(s, 'Housekeeping', [['fresh linens, folded inward', '#linens'], ['sanitize what the client touches', '#sanitize'], ['blood: gloves, 1 bleach to 10 water,', '#blood', 'red'], ['mixed fresh, then a cold rinse', '#blood'], ['ask about allergies; no double-dipping', '#oils']], { markAt: '#linens' });
  },
  different(s) {
    card(s, 'Clients who need different handling', [['broken skin: don’t touch it', '#broken'], ['contagious skin: avoid it; careful linens', '#contagious'], ['allergies: check oils; nitrile gloves', '#allergy'], ['serious infections: more training needed', '#serious', 'red'], ['everyone else: treated alike', '#alike']], { markAt: '#which' });
  },
  bounds(s) {
    card(s, 'Boundaries', [['the same respect for every client', '#respect'], ['private undressing, good draping', '#privacy'], ['the bodyworker keeps the boundaries', '#keep', 'red'], ['no dating during treatment', '#keep'], ['never the genitals, anus, nipples', '#keep'], ['hands, arms, elbows, feet only', '#tools']], { markAt: '#respect' });
  },
  consent(s) {
    card(s, 'Informed consent', [['before sensitive areas', '#sensitive', 'red'], ['1 say what you propose', '#parts'], ['2 explain why', '#parts'], ['3 agree on the goal together', '#parts'], ['4 accept or refuse, at any time', '#refuse', 'red']], { markAt: '#sensitive' });
  },
  safety(s) {
    card(s, 'Personal safety', [['your space, your boundaries', '#space'], ['an easy way out; know who is near', '#exit'], ['clear, direct, repeated; end if needed', '#clear', 'red'], ['trust your intuition', '#trust']], { markAt: '#space' });
  },
  records(s) {
    card(s, 'Client records', [['Client History Form: always', '#form', 'red'], ['reviewed, signed, dated, kept current', '#form'], ['notes after each visit', '#notes'], ['release only with written permission', '#release'], ['next day: better, worse, no change?', '#call']], { markAt: '#form' });
  },
  recap(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap');
    RECAP.forEach(([str, cue, c], i) => s.text(str, { y: s.safe.top + u * (28 + i * 11), size: u * 4.4, color: c || 'ink', at: cue }));
    s.text('When in doubt, check it out.', { y: s.safe.top + u * 76, size: u * 5, font: 'display', color: 'red', at: '#bounds' });
  },
  closing(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Recap', -1);
    RECAP.forEach(([str, , c], i) => s.text(str, { y: s.safe.top + u * (28 + i * 11), size: u * 4.4, color: c || 'ink', at: -1 }));
    s.text('When in doubt, check it out.', { y: s.safe.top + u * 76, size: u * 5, font: 'display', color: 'red', at: -1 });
    s.text('Study site: the DZRSI Exam tab, with quiz questions', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', color: 'red', at: '#site' });
  },
};

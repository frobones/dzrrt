// Scenes for "AJJF and DZRSI History": cards and a timeline (./lib/cards.js).
import { unit, heading } from './lib/ink.js';
import { card, timeline } from './lib/cards.js';

const RECAP = [
  ['AJJF: 1958 · Loyalty, Friendship, Service', '#ajjf'],
  ['DZRSI: 1983', '#dzrsi'],
  ['Okazaki: jujitsu, Lomi Lomi, Japan’s healing arts', '#okazaki'],
  ['China’s four texts · Japan’s medical arts', '#asia'],
  ['Ling: Swedish Movement Treatment · Kellogg: U.S.', '#west'],
];

export default {
  opening(s) {
    card(s, 'AJJF and DZRSI History', [['the AJJF and the DZRSI', '#orgs'], ['Hawaii and Professor Okazaki', '#hawaii'], ['China and Japan', '#asia'], ['Europe and America', '#west']], { titleAt: '#exam', markAt: '#exam', sub: 'Handbook 6.3' });
  },
  ajjf(s) {
    card(s, 'AJJF', [['American Judo and Jujitsu Federation', '#name'], ['founders: Estes, Law, Rickerts, Cahill', '#founders'], ['incorporated 1958', '#year', 'red'], ['seal by Lamar Fisher: L F S', '#seal'], ['Loyalty, Friendship, Service', '#seal', 'red']], { markAt: '#name' });
  },
  dzrsi(s) {
    card(s, 'DZRSI', [['Danzan Ryu Seifukujitsu Institute', '#name'], ['1983, a division of the AJJF', '#name', 'red'], ['founders: Ball, Hudson, Carr, Cross', '#founders'], ['kata compiled from students’ memories', '#kata'], ['2010: Danzan Ryu Restorative Therapy', '#rename', 'red']], { markAt: '#name' });
  },
  lomi(s) {
    card(s, 'Lomi Lomi', [['traditional Hawaiian bodywork', '#lomi'], ['break the body down, let it rebuild', '#lomi'], ['Okazaki studied it, and used it', '#okazaki', 'red'], ['away from the heart', '#swedish'], ['forearm and elbow', '#swedish']], { markAt: '#lomi' });
  },
  life(s) {
    const u = unit(s);
    s.camera([]);
    heading(s, 'Professor Henry S. Okazaki');
    timeline(s, [[1890, 'born in Japan', '#born'], [1906, 'moves to Hawaii', '#born'], [1924, 'tours Japan', '#tour'], [1951, 'dies', '#nikko']], 1885, 1955, { y: s.safe.bottom - u * 16 });
    const rows = [['restored by Master Tanaka with Seifukujitsu', '#ill'], ['learned judo from him in Hilo', '#ill'], ['vowed to spread the art', '#vow', 'red'], ['healed at his Nikko Sanatorium, Honolulu', '#nikko']];
    rows.forEach(([str, cue, c], i) => s.text(str, { y: s.safe.top + u * (24 + i * 9), size: u * 4.4, color: c || 'ink', at: cue }));
  },
  martial(s) {
    card(s, 'His martial art', [['many teachers, and Lua, the Hawaiian art', '#teachers'], ['Kappo · Seifukujitsu · Seigotsu', '#heal', 'red'], ['the Kodenkan: School of the Ancient Tradition', '#kodenkan'], ['any worthy student, regardless of race', '#kodenkan'], ['Danzan Ryu: Hawaiian Island System', '#name', 'red'], ['trained thousands of servicemen', '#war']], { markAt: '#teachers' });
  },
  healing(s) {
    card(s, 'His healing art', [['treated President Roosevelt for insomnia', '#fdr'], ['1930: revived a man struck by lightning', '#lightning'], ['Long Life Massage', '#longlife', 'red'], ['carried on by his family', '#family']], { markAt: '#fdr' });
  },
  china(s) {
    card(s, 'China: four texts', [['Huang Di Nei Jing: the Yellow Emperor’s Classic', '#neijing', 'red'], ['Tao Te Ching, Lao Tzu: Yin and Yang', '#tao'], ['I Ching, Book of Changes: Yin-Yang, Five Phases', '#iching'], ['Shang Han Lun: diseases from cold', '#shang']], { markAt: '#texts' });
  },
  japan(s) {
    card(s, 'Japan: the medical arts', [['brought from China with Buddhism', '#monks'], ['Seifukujitsu: restoration', '#seif', 'red'], ['Kappo and Katsu: revival', '#kappo'], ['Seigotsu: bone setting', '#seig']], { markAt: '#monks' });
  },
  'japan-2'(s) {
    card(s, 'Japan: the medical arts', [['Edo: Anma, massage', '#anma', 'red'], ['Do-In: self-healing', '#doin'], ['Ampuku: the abdomen', '#doin'], ['Taisho: Shiatsu, finger pressure', '#shiatsu', 'red'], ['Kiai-jutsu: healing with the shout', '#kiai']]);
  },
  west(s) {
    card(s, 'Europe and America', [['Henrik Ling, Sweden', '#ling', 'red'], ['Swedish Movement Treatment', '#ling'], ['1813: first European bodywork college', '#institute'], ['Dr. John Kellogg, America', '#kellogg', 'red'], ['The Art of Massage (6.12: of Bodywork)', '#kellogg'], ['Battle Creek Sanatorium, 1876', '#kellogg']], { markAt: '#ling' });
  },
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
    s.text('Study site: Standards and History, with quizzes', { y: s.safe.bottom - u * 4, size: u * 4.4, font: 'display', color: 'red', at: '#site' });
  },
};

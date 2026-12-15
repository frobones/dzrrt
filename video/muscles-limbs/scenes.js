// Scenes for "Muscles of the Limbs": one function per scene in script.md. Each muscle is
// drawn as its line of pull (./lib/pull.js) on the front and back figures.
import { unit, heading } from './lib/ink.js';
import { figurePair, sidePanel } from './lib/trace.js';
import { muscle, muscleScene, key, PANEL } from './lib/pull.js';

const CUFF = ['supraspinatus', 'infraspinatus', 'teres-minor', 'subscapularis'];
const QUADS = ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'vastus-intermedius'];
const HAMS = ['semitendinosus', 'semimembranosus', 'biceps-femoris-long-head', 'biceps-femoris-short-head'];
const FLEX = ['flexor-carpi-radialis', 'palmaris-longus', 'flexor-carpi-ulnaris', 'flexor-digitorum-superficialis'];
const EXT = ['extensor-carpi-radialis-longus', 'extensor-carpi-radialis-brevis', 'extensor-digitorum', 'extensor-carpi-ulnaris'];

const RECAP = [
  ['shoulder: rotator cuff · teres major · deltoid · chest wall', '#shoulder'],
  ['arm: biceps · brachialis · coracobrachialis · triceps · forearm', '#arm'],
  ['hip: gluteals · piriformis · iliopsoas · TFL', '#hip'],
  ['leg: quadriceps · hamstrings · adductors · shin · calf', '#leg'],
];

export default {
  // ---------- The limbs ----------
  opening(s) {
    s.camera([]);
    const F = figurePair(s);
    muscle(s, F, 'deltoid', '#list', 0);
    muscle(s, F, 'biceps-brachii', '#list', 1);
    muscle(s, F, 'gluteus-maximus', '#list', 2);
    muscle(s, F, 'rectus-femoris', '#list', 3);
    sidePanel(s, 'Muscles of the limbs', [['shoulder to ankle', '#list'], ['it pulls the insertion', '#pull', 'red'], ['toward the origin', '#pull', 'red']], { sub: 'Handbook 4.57-4.61', at: '#list', ...PANEL(s) });
    key(s, '#pull');
  },

  // ---------- The shoulder ----------
  cuff(s) {
    muscleScene(s, 'Rotator cuff: SITS', [
      [['supraspinatus'], '#supra', 'Supraspinatus', 'starts lifting the arm out'],
      [['infraspinatus'], '#infra', 'Infraspinatus', null],
      [['teres-minor'], '#minor', 'Teres minor', 'with infraspinatus: turn arm out'],
      [['subscapularis'], '#sub', 'Subscapularis', 'lesser tubercle; turns arm in'],
    ], { sub: 'hold the humerus in its socket' });
  },
  'shoulder-2'(s) {
    muscleScene(s, 'The shoulder', [
      [['teres-major'], '#major', 'Teres major', 'pulls the arm in, turns it in'],
      [['deltoid'], '#delt', 'Deltoid', 'front flexes, middle lifts out,'],
      [[], '#delt', 'back extends', null],
    ], { earlier: CUFF });
  },

  // ---------- The chest wall ----------
  chest(s) {
    muscleScene(s, 'The chest wall', [
      [['pectoralis-major'], '#pecmaj', 'Pectoralis major', 'flexes, adducts, turns arm in'],
      [['pectoralis-minor'], '#pecmin', 'Pectoralis minor', 'scapula forward and down'],
      [['serratus-anterior'], '#serr', 'Serratus anterior', 'scapula forward, against ribs'],
    ]);
  },

  // ---------- The upper arm ----------
  arm(s) {
    muscleScene(s, 'The upper arm', [
      [['biceps-brachii'], '#biceps', 'Biceps brachii', 'palm up; flexes the elbow'],
      [['brachialis'], '#brach', 'Brachialis', 'flexes the elbow'],
      [['coracobrachialis'], '#coraco', 'Coracobrachialis', null],
      [['triceps-brachii'], '#triceps', 'Triceps brachii', 'extends the elbow'],
    ]);
  },

  // ---------- The forearm ----------
  forearm(s) {
    muscleScene(s, 'The forearm', [
      [FLEX, '#flex', 'Flexors of wrist, fingers', 'medial epicondyle; flex them'],
      [EXT, '#ext', 'Extensors', 'lateral epicondyle; extend them'],
      [[], '#side', 'radial: toward the thumb', null],
      [[], '#side', 'ulnar: toward the little finger', null],
      [['brachioradialis'], '#br', 'Brachioradialis', 'flexes the elbow, thumb up'],
    ]);
  },

  // ---------- The hip ----------
  hip(s) {
    muscleScene(s, 'The hip', [
      [['gluteus-maximus'], '#max', 'Gluteus maximus', 'extends the thigh'],
      [['gluteus-medius'], '#med', 'Gluteus medius', null],
      [['gluteus-minimus'], '#min', 'Gluteus minimus', 'abduct; keep the pelvis level'],
      [['piriformis'], '#pir', 'Piriformis', 'turns the thigh out'],
    ]);
  },
  'hip-2'(s) {
    muscleScene(s, 'The front of the hip', [
      [['psoas-major', 'iliacus'], '#ilio', 'Iliopsoas: psoas, iliacus', 'lesser trochanter; flex the hip'],
      [['tensor-fasciae-latae'], '#tfl', 'Tensor fasciae latae', 'into the IT tract'],
    ]);
  },

  // ---------- The thigh ----------
  thigh(s) {
    muscleScene(s, 'The thigh', [
      [QUADS, '#quads', 'Quadriceps femoris', 'to the patella; extend the knee'],
      [[], '#quads', 'rectus femoris: flexes hip too', null],
      [['sartorius'], '#sart', 'Sartorius', 'ASIS to the inner tibia'],
    ]);
  },
  'thigh-2'(s) {
    muscleScene(s, 'The thigh', [
      [HAMS, '#ham', 'Hamstrings', 'extend the thigh, flex the knee'],
      [['adductor-longus', 'adductor-brevis', 'adductor-magnus'], '#add', 'Adductors', 'draw the thigh in'],
      [['gracilis'], '#grac', 'Gracilis', 'pubis to the inner tibia'],
    ], { earlier: QUADS });
  },

  // ---------- The lower leg ----------
  leg(s) {
    muscleScene(s, 'The lower leg', [
      [['tibialis-anterior'], '#tib', 'Tibialis anterior', 'lifts the foot, sole in'],
      [['fibularis-peroneus-longus', 'fibularis-peroneus-brevis'], '#fib', 'Fibularis longus, brevis', 'sole out'],
      [['gastrocnemius', 'soleus'], '#calf', 'Gastrocnemius, soleus', 'to the heel; point the foot'],
      [['tibialis-posterior'], '#tibpost', 'Tibialis posterior', null],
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
    s.text('Study site: the Anatomy page, in 3D', { y: s.safe.bottom - u * 4, size: u * 4.6, font: 'display', color: 'red', at: '#site' });
  },
};

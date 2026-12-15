/*
 * Muscle groups: the groups the exam muscle chart names as one row or heading (Handbook
 * 4.55-4.61, exam: true), groups of chart rows gathered as a study aid (the gluteals, the
 * abdominal wall, the fibularis pair), and the transversospinal group of Netter plate 3-10,
 * which study worksheets ask about. Where the chart names no members, a note says whose they are. Location and action are summaries in our own words of the
 * handbook chart and the book's plate text.
 *
 * Fields: id, n (name), aka (other names to search by, such as the worksheet's wording), exam
 * (the exam list names the group), ref (handbook label), plates, members (muscle ids), loc, act,
 * and an optional note.
 */
window.Atlas = window.Atlas || {};

Atlas.MUSCLE_GROUPS = [
  {
    id: "scalenes", n: "Scalenes", aka: ["scalene muscles"], exam: true, ref: "Handbook 4.55", plates: ["3-8"],
    members: ["anterior-scalene", "middle-scalene", "posterior-scalene"],
    loc: "The side of the neck, from the transverse processes of the cervical vertebrae down to the first and second ribs. They belong to the prevertebral muscles in front of the spine.",
    act: "Bend the neck to the side, and raise the first and second ribs, which helps with deep breathing in.",
  },
  {
    id: "rhomboids", n: "Rhomboids", aka: ["rhomboid major and minor", "rhomboid minor and major"], exam: true, ref: "Handbook 4.56", plates: ["3-9"],
    members: ["rhomboid-minor", "rhomboid-major"],
    loc: "The upper back under the trapezius, between the spinous processes of C7 to T5 and the medial border of the scapula. Minor sits above major.",
    act: "Pull the scapula toward the spine (retraction), rotate it so the glenoid turns down, and hold it against the chest wall.",
  },
  {
    id: "erector-spinae", n: "Erector spinae", aka: ["erectors", "spinal erectors"], exam: true, ref: "Handbook 4.56", plates: ["3-10"],
    members: ["iliocostalis", "longissimus", "spinalis"],
    loc: "Three vertical columns on each side of the spine, the middle layer of the deep back muscles: iliocostalis outermost, longissimus in the middle and spinalis next to the spinous processes. They share an origin on the sacrum, iliac crest and lower spine and climb to the ribs, the vertebrae and the skull.",
    act: "Extend the spine and head, and bend them to the side.",
  },
  {
    id: "transversospinal", n: "Transversospinalis", aka: ["transversospinal"], exam: false, ref: "Handbook 4.56", plates: ["3-10"],
    members: ["semispinalis", "multifidi", "rotatores"],
    loc: "The deepest layer of the back, under the erector spinae, packed into the groove between the transverse and spinous processes. The fibers run up and inward from a transverse process to a spinous process above: semispinalis spans many segments, the multifidi two to four, the rotatores one or two.",
    act: "Steady the spine segment by segment, extend it, and rotate it toward the opposite side. Semispinalis extends the head, neck and thorax and turns them.",
    note: "The book calls this group transversospinal. The exam list names semispinalis and multifidi on their own rather than as a group.",
  },
  {
    id: "abdominal-wall", n: "Anterior abdominal wall", aka: ["abdominals", "abs", "abdominal muscles"], exam: false, ref: "Handbook 4.56", plates: ["3-12"],
    members: ["rectus-abdominis", "external-abdominal-oblique", "internal-abdominal-oblique", "transversus-abdominis"],
    loc: "The front and sides of the abdomen. Rectus abdominis is a vertical strap on each side of the midline; three sheets wrap around the sides in layers, external oblique outermost, then internal oblique, then transversus abdominis.",
    act: "Compress the abdomen and raise the pressure inside it, as in lifting and forced breathing out. Rectus abdominis flexes the trunk, and the obliques flex and rotate it.",
    note: "A study group: the exam chart lists each of the four as its own row.",
  },
  {
    id: "rotator-cuff", n: "Rotator cuff", aka: ["SITS"], exam: true, ref: "Handbook 4.57", plates: ["3-17"],
    members: ["supraspinatus", "infraspinatus", "teres-minor", "subscapularis"],
    loc: "Around the shoulder joint, from the scapula to the head of the humerus: supraspinatus above the scapular spine, infraspinatus below it, teres minor along the lateral border, and subscapularis on the scapula's front, rib-side surface.",
    act: "Hold the head of the humerus in the shallow glenoid. Supraspinatus starts abduction, infraspinatus and teres minor rotate the arm outward, and subscapularis rotates it inward.",
  },
  {
    id: "forearm-flexors", n: "Flexors of the hand and wrist", aka: ["wrist and finger flexors", "forearm flexors", "flexors of the wrist"], exam: true, ref: "Handbook 4.58", plates: ["3-21"],
    members: ["flexor-carpi-radialis", "palmaris-longus", "flexor-carpi-ulnaris", "flexor-digitorum-superficialis"],
    loc: "The front, palm side of the forearm. A superficial layer starts from the medial epicondyle of the humerus and a deeper layer from the front of the radius, ulna and interosseous membrane; the tendons cross the wrist to the carpals, metacarpals and fingers.",
    act: "Flex the wrist and fingers. Flexor carpi radialis also tilts the wrist toward the thumb (abduction) and flexor carpi ulnaris toward the little finger (adduction).",
    note: "The exam chart's row is \"flexors of hand and wrist (multiple muscles)\" and names none; these four are the superficial flexors of Netter plate 3-21.",
  },
  {
    id: "forearm-extensors", n: "Extensors of the hand and wrist", aka: ["wrist and finger extensors", "forearm extensors", "extensors of the wrist"], exam: true, ref: "Handbook 4.59", plates: ["3-22"],
    members: ["extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis", "extensor-digitorum", "extensor-carpi-ulnaris"],
    loc: "The back of the forearm. A superficial layer starts from the lateral epicondyle and supracondylar ridge of the humerus and a deeper layer from the back of the radius, ulna and interosseous membrane; the tendons reach the metacarpals and the extensor expansions over the fingers.",
    act: "Extend the wrist and fingers. The two radialis muscles also abduct the wrist and extensor carpi ulnaris adducts it. Holding the wrist extended makes the grip stronger.",
    note: "The exam chart's row is \"extensors of hand and wrist (multiple muscles)\" and names none; these four are the superficial extensors of Netter plate 3-22.",
  },
  {
    id: "gluteals", n: "Gluteals", aka: ["glutes", "buttock muscles"], exam: false, ref: "Handbook 4.59", plates: ["3-25"],
    members: ["gluteus-maximus", "gluteus-medius", "gluteus-minimus"],
    loc: "The buttock. Gluteus maximus lies on the surface, from the back of the ilium, sacrum and coccyx to the iliotibial tract and femur; gluteus medius and minimus lie deeper, from the outer ilium to the greater trochanter.",
    act: "Gluteus maximus extends the hip and helps rotate it outward; it is the strongest muscle overall and does the work of standing up and climbing stairs. Medius and minimus abduct the hip and keep the pelvis level while the other foot is off the ground.",
    note: "A study group: the exam chart lists each gluteus as its own row.",
  },
  {
    id: "hamstrings", n: "Hamstrings", aka: ["hamstring group"], exam: true, ref: "Handbook 4.59", plates: ["3-26"],
    members: ["semitendinosus", "semimembranosus", "biceps-femoris-long-head", "biceps-femoris-short-head"],
    loc: "The back of the thigh (posterior compartment), from the ischial tuberosity down across the knee: semitendinosus and semimembranosus to the medial tibia, biceps femoris to the head of the fibula.",
    act: "Extend the hip and flex the knee; with the knee bent, the semis rotate the leg inward and biceps femoris rotates it outward.",
    note: "The book counts the short head of biceps femoris as not a true hamstring: it starts on the femur and only flexes the knee. The handbook's group lists biceps femoris as a whole.",
  },
  {
    id: "quadriceps", n: "Quadriceps femoris", aka: ["quads", "quadriceps"], exam: true, ref: "Handbook 4.60", plates: ["3-27"],
    members: ["rectus-femoris", "vastus-lateralis", "vastus-medialis", "vastus-intermedius"],
    loc: "The front of the thigh (anterior compartment): rectus femoris down the middle from the pelvis, vastus lateralis and medialis on either side, and vastus intermedius beneath rectus femoris. All four join into the patella and, through the patellar ligament, the tibial tuberosity.",
    act: "Extend the knee. Rectus femoris, the only one that crosses the hip, also helps flex the hip.",
  },
  {
    id: "thigh-adductors", n: "Thigh adductors", aka: ["thigh adductor group", "adductor group", "groin muscles"], exam: true, ref: "Handbook 4.60", plates: ["3-28"],
    members: ["adductor-longus", "adductor-brevis", "adductor-magnus"],
    loc: "The inner thigh (medial compartment), from the pubis and ischium to the back and inner femur: the linea aspera, gluteal tuberosity and adductor tubercle. Adductor brevis lies under longus, and adductor magnus is the largest and deepest.",
    act: "Pull the thigh in toward the midline at the hip. Some also flex the hip, and the hamstring part of adductor magnus extends it. A strain here is a groin pull.",
  },
  {
    id: "fibularis", n: "Fibularis longus and brevis", aka: ["peroneals", "peroneus longus and brevis", "fibulars"], exam: false, ref: "Handbook 4.60-4.61", plates: ["3-29"],
    members: ["fibularis-peroneus-longus", "fibularis-peroneus-brevis"],
    loc: "The outer side of the leg (lateral compartment), from the fibula down behind the lateral malleolus. Longus crosses under the foot to the 1st metatarsal and medial cuneiform; brevis ends on the 5th metatarsal.",
    act: "Evert the foot, turning the sole outward, and weakly point it (plantarflexion).",
    note: "A study group: the exam chart lists longus and brevis as their own rows.",
  },
];

/*
 * The exam muscles in the order of the handbook's exam chart (Handbook 4.55-4.61), head and
 * trunk first, then the arm, then the leg. Groups the chart names as one row are expanded to
 * their members. New review cards for muscles join in this order.
 */
Atlas.EXAM_MUSCLE_ORDER = [
  "platysma", "sternocleidomastoid", "anterior-scalene", "middle-scalene", "posterior-scalene",
  "serratus-posterior-superior", "serratus-posterior-inferior", "trapezius",
  "latissimus-dorsi", "rhomboid-minor", "rhomboid-major", "splenius-capitis",
  "splenius-cervicis", "iliocostalis", "longissimus", "spinalis", "semispinalis", "multifidi",
  "rectus-abdominis", "external-abdominal-oblique", "internal-abdominal-oblique",
  "transversus-abdominis", "diaphragm", "quadratus-lumborum", "levator-scapulae",
  "teres-major", "supraspinatus", "infraspinatus", "teres-minor", "subscapularis",
  "pectoralis-major", "pectoralis-minor", "serratus-anterior", "deltoid", "coracobrachialis",
  "triceps-brachii", "brachialis", "biceps-brachii", "flexor-carpi-radialis",
  "palmaris-longus", "flexor-carpi-ulnaris", "flexor-digitorum-superficialis",
  "brachioradialis", "extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis",
  "extensor-digitorum", "extensor-carpi-ulnaris", "gluteus-maximus", "gluteus-medius",
  "gluteus-minimus", "piriformis", "psoas-major", "iliacus", "semitendinosus",
  "semimembranosus", "biceps-femoris-long-head", "biceps-femoris-short-head",
  "tensor-fasciae-latae", "sartorius", "rectus-femoris", "vastus-lateralis", "vastus-medialis",
  "vastus-intermedius", "adductor-magnus", "adductor-brevis", "adductor-longus", "gracilis",
  "tibialis-anterior", "fibularis-peroneus-longus", "fibularis-peroneus-brevis",
  "gastrocnemius", "soleus", "tibialis-posterior"
];

/*
 * Body Terms: the Western anatomical vocabulary the handbook asks students to know.
 *
 * The term lists come from the Shoden worksheets reprinted in the Chuden handbook:
 * terms of relationship and movements (Handbook 4.8, from Netter plates 1-2 and 1-3),
 * the anatomical position, bony features and soft tissue (4.6) and palpable landmarks
 * (4.7). Netter defines the position (plate 1-1), the planes and terms of relationship
 * (1-2), the movements (1-3), fibrocartilage (1-7) and origin and insertion (1-10).
 * The rest are general knowledge and say so with `gen`; the Exam view shows a general
 * entry only when a worksheet asks for it (it has a `src` or `ref`).
 *
 * `plain` lists the everyday words this atlas uses in its point locations for the
 * same idea, and `re` finds them, so each term can show the points it describes.
 * `pts` adds points that sit on a landmark but don't name it in their text.
 */
window.Atlas = window.Atlas || {};

Atlas.TERMS = {
  positions: [
    {
      id: "western", t: "Western anatomical position", alt: "Skeleton standing with the arms at the sides and the palms forward",
      d: "Standing upright and facing forward, arms hanging at the sides with the palms forward, legs together with the feet slightly apart and pointing forward.",
      why: "Anatomical descriptions are measured from this pose, whatever position the body is actually in.",
      ref: "Netter plate 1-1; Handbook 4.6 asks for it",
    },
    {
      id: "tam", t: "T.A.M. anatomical position", alt: "Skeleton with the hands raised above the head: yin flows up, yang flows down",
      d: "Traditional Asian Medicine raises the hands above the head. In this pose the yin channels all flow upward, from yin earth toward yang heaven, and the yang channels all flow downward.",
      ref: "Handbook 3.31; drawn for homework in 3.8",
    },
  ],

  /* Paired terms of relationship (Netter plate 1-2; Handbook 4.8). Each id has its figure in terms3d.js. */
  directions: [
    {
      id: "si", a: "Superior", aAlt: "cranial or cephalad", b: "Inferior", bAlt: "caudal", plain: "above · below",
      da: "Upward, or nearer the head.", db: "Downward, or nearer the feet.",
      ex: "ST36 sits below the kneecap: the kneecap is superior to ST36.",
      re: /\b(above|below|superior|inferior|upper|lower)\b/i, ref: "Netter plate 1-2; Handbook 4.8",
    },
    {
      id: "ap", a: "Anterior", aAlt: "ventral", b: "Posterior", bAlt: "dorsal", plain: "front · back",
      da: "Nearer the front of the body.", db: "Nearer the back of the body.",
      ex: "The Ren vessel runs up the anterior midline and the Du vessel up the posterior midline.",
      re: /\b(front|back of|anterior|posterior|rear)\b/i, ref: "Netter plate 1-2; Handbook 4.8",
    },
    {
      id: "ml", a: "Medial", b: "Lateral", plain: "inner · outer",
      da: "Toward the midline of the body.", db: "Farther from the midline, toward the side.",
      ex: "The Liver and Spleen channels run up the medial lower leg; the Gall Bladder channel runs down its lateral side. Yin channels run on the anterior-medial surface of the limbs and yang channels on the posterior-lateral surface (Handbook 3.11, 2.44; Meridian part 2 slides 4 and 6).",
      re: /\b(medial|lateral|inner|outer|inside|outside)\b/i, ref: "Netter plate 1-2; Handbook 4.8",
    },
    {
      id: "pd", a: "Proximal", b: "Distal", plain: "nearer the trunk · farther from it",
      da: "Nearer to a reference point; on a limb, nearer the trunk.", db: "Farther from a reference point; on a limb, toward the fingers or toes.",
      ex: "The elbow is proximal to the wrist: LI11 at the elbow is proximal to LI4 at the web of the thumb.",
      re: /\b(proximal|distal)\b/i, ref: "Netter plate 1-2; Handbook 4.8",
    },
    {
      id: "sd", a: "Superficial", b: "Deep", plain: "near the surface · far below it",
      da: "Closer to the surface of the body.", db: "Farther from the surface.",
      ex: "Skin is superficial to muscle and muscle is superficial to bone. The Depth & Pain page shows how deep each channel layer sits.",
      re: /\b(superficial|deep|deeply)\b/i, ref: "Netter plate 1-2; Handbook 4.8",
    },
    {
      id: "ru", a: "Radial", b: "Ulnar", plain: "thumb side · little-finger side",
      da: "On the forearm and hand, the thumb side.", db: "On the forearm and hand, the little-finger side.",
      ex: "The Lung channel runs along the radial side of the forearm to the thumb; the Heart channel runs along the ulnar side to the little finger.",
      re: /\b(radial|ulnar|thumb side|little.finger)/i, gen: true,
    },
    {
      id: "pp", a: "Palmar · Plantar", b: "Dorsal (hand and foot)", plain: "palm, sole · back of the hand, top of the foot",
      da: "Palmar is the palm of the hand; plantar is the sole of the foot.", db: "Dorsal is the back of the hand or the top of the foot.",
      ex: "KD1 is on the sole of the foot.",
      re: /\b(palm|palmar|sole|plantar|back of the hand|top of the foot|dorsum|dorsal)\b/i, gen: true,
    },
    {
      id: "mid", a: "Midline", b: "Bilateral", plain: "midline · on both sides",
      da: "The vertical center line that divides the body into left and right.", db: "Found on both sides of the body. Every point on the 12 primary channels is bilateral; Ren and Du points sit on the midline.",
      ex: "Ren runs up the front midline and Du up the back midline. LI4 is bilateral, so there is one on each hand.",
      re: /\bmidline\b/i, gen: true,
    },
  ],

  planes: [
    { id: "sag", t: "Sagittal plane", d: "A vertical plane that divides the body into left and right parts. The midsagittal (median) plane runs exactly down the midline, into equal halves.", ex: "Other sagittal planes, parallel to it, are called parasagittal." },
    { id: "fro", t: "Frontal (coronal) plane", d: "A vertical plane that divides the body into front and back parts. The figures on this site are drawn in it.", ex: "It divides the body into anterior and posterior parts." },
    { id: "tra", t: "Transverse plane", d: "A horizontal plane that divides the body into upper and lower parts.", ex: "Also called a cross section, or an axial or horizontal plane." },
  ],

  /*
   * Movements. Netter plate 1-3 defines every movement here except lateral flexion
   * (`gen`); the first four pairs are on the Handbook 4.8 worksheet. Muscles are from
   * the Shoden chart (Handbook 4.47-4.49) or the Netter plate named, unless `musGen`
   * marks them as general knowledge.
   */
  moves: [
    {
      id: "flex", view: "The right elbow from the side, facing right",
      a: { t: "Flexion", st: "a", d: "Usually, bending a joint so its angle gets smaller." },
      b: { t: "Extension", st: "b", d: "Usually, straightening a joint so its angle gets larger." },
      mus: "Flexion: biceps brachii and brachialis at the elbow; deltoid and pectoralis major at the shoulder; the hamstrings at the knee. Extension: latissimus dorsi at the shoulder; the hamstrings at the hip.",
      kata: [37], ref: "Netter plate 1-3; Handbook 4.8",
    },
    {
      id: "abd", view: "The right shoulder from the front",
      a: { t: "Abduction", st: "a", d: "Moving away from a central reference point, such as the midline." },
      b: { t: "Adduction", st: "b", d: "Moving toward a central reference point, such as the midline." },
      mus: "Abduction: deltoid and supraspinatus at the shoulder; gluteus medius at the hip. Adduction: pectoralis major, latissimus dorsi and teres major at the shoulder; the adductor group at the hip.",
      kata: [8], ref: "Netter plate 1-3; Handbook 4.8",
    },
    {
      id: "rot", view: "The right shoulder from above, elbow bent, front of the body at the bottom",
      a: { t: "Lateral (external) rotation", st: "a", d: "Turning a bone or limb around its long axis, away from the midline." },
      b: { t: "Medial (internal) rotation", st: "b", d: "Turning a bone or limb around its long axis, toward the midline." },
      mus: "Lateral rotation: teres minor at the shoulder. Medial rotation: teres major and latissimus dorsi at the shoulder; gluteus medius, the adductors and the hamstrings at the hip.",
      kata: [8, 15], ref: "Netter plate 1-3; Handbook 4.8",
    },
    {
      id: "dorsi", view: "The right ankle from the side, toes to the right",
      a: { t: "Dorsiflexion", st: "a", d: "Lifting the foot at the ankle, so the toes rise toward the shin." },
      b: { t: "Plantarflexion", st: "b", d: "Moving the foot down at the ankle, pointing the toes." },
      mus: "Dorsiflexion: tibialis anterior. Plantarflexion: soleus and fibularis (peroneus) longus.",
      kata: [], ref: "Netter plate 1-3; Handbook 4.8",
    },
    {
      id: "pro", view: "The right forearm from the front and side, elbow bent",
      a: { t: "Supination", st: "a", d: "Turning the forearm so the palm faces forward, or up. The palm faces forward in anatomical position." },
      b: { t: "Pronation", st: "b", d: "Rotating the radius around the ulna so the palm faces backward, or down." },
      mus: "Supination: biceps brachii and supinator. Pronation: pronator teres and pronator quadratus. Handbook 4.28 asks you to name these four from Netter plate 3-20.",
      kata: [], ref: "Netter plates 1-3, 3-20; Handbook 4.28",
    },
    {
      id: "inv", view: "The right foot from the front, midline to the right",
      a: { t: "Inversion", st: "a", d: "Turning the sole of the foot medially, toward the other foot." },
      b: { t: "Eversion", st: "b", d: "Turning the sole of the foot laterally, away from the other foot." },
      mus: "Inversion: tibialis anterior and soleus. Eversion: fibularis (peroneus) longus.",
      kata: [], ref: "Netter plate 1-3; muscles from Handbook 4.47-4.49",
    },
    {
      id: "elev", view: "The shoulder blades from behind",
      a: { t: "Elevation", st: "a", d: "Lifting a part upward, as in shrugging the shoulders." },
      b: { t: "Depression", st: "b", d: "Moving a part downward, as in dropping the shoulders." },
      mus: "Elevation: upper trapezius and levator scapulae. Depression: lower trapezius.",
      musGen: true, kata: [], ref: "Netter plate 1-3",
    },
    {
      id: "prot", view: "The shoulder blades from behind and above",
      a: { t: "Protraction", st: "a", d: "Moving a part forward without bending a joint, as in rounding the shoulders so the shoulder blades slide apart." },
      b: { t: "Retraction", st: "b", d: "Moving a part backward without bending a joint, as in squeezing the shoulder blades together." },
      mus: "Protraction: serratus anterior. Retraction: rhomboids and middle trapezius.",
      musGen: true, kata: [], ref: "Netter plate 1-3",
    },
    {
      id: "lat", n: "Lateral flexion", view: "The trunk from the front",
      a: { t: "Lateral flexion to the right", st: "a", d: "Bending the trunk or neck sideways, here toward the client's right." },
      b: { t: "Lateral flexion to the left", st: "b", d: "The same movement toward the client's left." },
      mus: "Quadratus lumborum (Handbook 4.57) and the erector spinae (Handbook 4.56) bend the trunk to their own side.",
      gen: true, kata: [], ref: "General knowledge; the muscles are from the Chuden muscle chart",
    },
    {
      id: "circ", view: "The right shoulder from the front and side",
      a: { t: "Circumduction", st: "spin", d: "Moving a limb so it traces a circle or cone in space around a joint." },
      mus: "Every muscle around the joint works in turn.",
      musGen: true, kata: [47], ref: "Netter plate 1-3",
    },
  ],

  /*
   * Glossary. `cat` groups the entries; `src` says where the course asks for or defines the
   * term, and `gen` marks a definition from general knowledge.
   */
  cats: {
    land: "Landmarks you palpate",
    bone: "Bony features",
    soft: "Soft tissue",
    place: "Places in point locations",
    pos: "Client positions",
    meas: "Measurement",
    abbr: "Abbreviations",
  },
  glossary: [
    { t: "Acromion", cat: "land", d: "The flat outer tip of the shoulder blade that forms the point of the shoulder.", re: /acromion/i, src: "Handbook 4.7" },
    { t: "Spine of the scapula", cat: "land", d: "The ridge across the back of the shoulder blade, running from the acromion toward the spine.", re: /spine of the scapula|scapular spine/i, pts: ["SI11"], src: "Handbook 4.7" },
    { t: "Infraspinous fossa", cat: "land", d: "The broad hollow on the shoulder blade below its spine, filled by the infraspinatus muscle.", pts: ["SI11"], src: "Handbook 4.7" },
    { t: "Medial and lateral epicondyles", cat: "land", d: "The bony knobs on the inner and outer sides of the elbow, at the lower end of the humerus.", re: /epicondyle/i, src: "Handbook 4.7" },
    { t: "Olecranon", cat: "land", d: "The point of the elbow, the upper end of the ulna.", re: /olecranon/i, src: "Handbook 4.7" },
    { t: "Ulnar styloid process", cat: "land", d: "The small bony point on the little-finger side of the wrist. The radial styloid is its partner on the thumb side.", re: /ulnar styloid|styloid process of the ulna/i, src: "Handbook 4.7" },
    { t: "Iliac crest", cat: "land", d: "The curved upper rim of the hip bone, felt at the waist.", re: /iliac crest/i, src: "Handbook 4.7" },
    { t: "ASIS", alt: "anterior superior iliac spine", cat: "land", d: "The bony point at the front end of the iliac crest, at the front of the hip.", re: /\bASIS\b/, src: "Handbook 4.7" },
    { t: "PSIS", alt: "posterior superior iliac spine", cat: "land", d: "The bony point at the back end of the iliac crest, its most dorsal point.", re: /\bPSIS\b/, src: "Handbook 4.7" },
    { t: "Greater trochanter", cat: "land", d: "The large bony knob on the outer side of the upper thigh bone, felt at the side of the hip.", re: /trochanter/i, src: "Handbook 4.7" },
    { t: "Ischial tuberosity", cat: "land", d: "The \"sit bone\" at the bottom of the pelvis, where the hamstrings attach.", re: /ischial/i, src: "Handbook 4.7" },
    { t: "Tibial tuberosity", cat: "land", d: "The bump at the top of the shin bone, just below the kneecap, where the patellar ligament attaches.", re: /tibial tuberosity/i, pts: ["ST36"], src: "Handbook 4.7" },
    { t: "Medial and lateral malleoli", alt: "ankle bones", cat: "land", d: "The inner ankle bone (end of the tibia) and outer ankle bone (end of the fibula).", re: /malleol|ankle bone/i, src: "Handbook 4.7" },
    { t: "External occipital protuberance", cat: "land", d: "The bump at the center of the back of the skull.", re: /occipital protuberance/i, src: "Handbook 4.7" },
    { t: "Mastoid process", cat: "land", d: "The bony bump behind the ear.", re: /\bmastoid/i, src: "Handbook 4.7" },

    { t: "Process", cat: "bone", d: "Any projection or outgrowth of bone.", re: /process\b/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Spinous process", cat: "bone", d: "The bony point at the back of each vertebra, the bumps you feel down the spine.", re: /\bspinous/i, src: "Handbook 4.6 asks for it (process)", gen: true },
    { t: "Condyle", cat: "bone", d: "A rounded knob at the end of a bone where it meets another bone in a joint.", re: /\bcondyle/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Epicondyle", cat: "bone", d: "A smaller bump on or just above a condyle, where muscles and ligaments attach.", re: /epicondyle/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Crest", cat: "bone", d: "A prominent ridge of bone.", re: /\bcrest\b/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Spine", cat: "bone", d: "As a bony feature: a sharp, slender projection. (Also the common name for the vertebral column.)", src: "Handbook 4.6 asks for it", gen: true },
    { t: "Styloid", cat: "bone", d: "A slender, pointed projection, like a pen tip.", re: /styloid/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Tuberosity", cat: "bone", d: "A large, roughened bump where a muscle or tendon attaches.", re: /tuberosity/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Trochlea", cat: "bone", d: "A pulley-shaped surface that another bone glides in, as at the elbow.", src: "Handbook 4.6 asks for it", gen: true },
    { t: "Fossa", cat: "bone", d: "A shallow hollow or depression in a bone.", re: /fossa/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Foramen", cat: "bone", d: "A hole through a bone that nerves or vessels pass through.", re: /foram/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Canal", cat: "bone", d: "A tunnel-like passage through a bone.", src: "Handbook 4.6 asks for it", gen: true },
    { t: "Sinus", cat: "bone", d: "An air-filled cavity in a bone, as in the skull around the nose. (Also a channel for venous blood in the heart and brain.)", src: "Handbook 4.6 asks for it", gen: true },

    { t: "Tendon", cat: "soft", d: "A tough cord that attaches muscle to bone.", re: /tendon/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Ligament", cat: "soft", d: "A tough band that attaches bone to bone across a joint.", re: /ligament/i, src: "Handbook 4.6 asks for it", gen: true },
    { t: "Fibrocartilage", cat: "soft", d: "Dense, tough cartilage that absorbs shock, as in the discs between vertebrae and the knee menisci.", src: "Netter plate 1-7; Handbook 4.6" },
    { t: "Origin", cat: "soft", d: "The end of a muscle that stays fixed when it contracts, usually the proximal end.", src: "Netter plate 1-10; Handbook 4.6" },
    { t: "Insertion", cat: "soft", d: "The end of a muscle that moves when it contracts, usually the distal end.", src: "Netter plate 1-10; Handbook 4.6" },

    { t: "Crease", cat: "place", d: "A skin fold over a joint, such as the wrist, elbow or knee. Many points are measured from one.", re: /crease/i, gen: true },
    { t: "Cubital crease", alt: "elbow crease", cat: "place", d: "The crease at the front of the elbow.", re: /cubital|elbow crease/i, gen: true },
    { t: "Popliteal crease", alt: "crease behind the knee", cat: "place", d: "The crease at the back of the knee.", re: /popliteal|crease behind the knee|knee crease/i, gen: true },
    { t: "Axilla", alt: "armpit", cat: "place", d: "The armpit.", re: /axilla|armpit/i, gen: true },
    { t: "Intercostal space", cat: "place", d: "The gap between two neighboring ribs.", re: /intercostal/i, gen: true },
    { t: "Web", cat: "place", d: "The fold of skin between two fingers or toes.", re: /\bweb\b/i, gen: true },
    { t: "Umbilicus", alt: "navel", cat: "place", d: "The navel. Several abdominal points are measured from it.", re: /umbilic|navel/i, gen: true },
    { t: "Sternum", alt: "breastbone", cat: "place", d: "The breastbone, at the front center of the chest.", re: /\bstern(um|al)|breastbone/i, gen: true },
    { t: "Clavicle", alt: "collarbone", cat: "place", d: "The collarbone.", re: /clavic|collarbone/i, gen: true },
    { t: "Scapula", alt: "shoulder blade", cat: "place", d: "The shoulder blade.", re: /scapul|shoulder blade/i, gen: true },
    { t: "Patella", alt: "kneecap", cat: "place", d: "The kneecap.", re: /patell|kneecap/i, gen: true },
    { t: "Tibia", alt: "shin bone", cat: "place", d: "The shin bone, on the inner side of the lower leg.", re: /tibia|\bshin\b/i, gen: true },
    { t: "Fibula", cat: "place", d: "The thin bone on the outer side of the lower leg.", re: /fibula/i, gen: true },
    { t: "Metacarpals · metatarsals", cat: "place", d: "The long bones of the hand and of the foot, between the wrist or ankle and the digits.", re: /metacarp|metatars/i, gen: true },
    { t: "Vertebra (C, T, L)", cat: "place", d: "One bone of the spine. C1-C7 are cervical (neck), T1-T12 thoracic (ribs), L1-L5 lumbar (low back). Back points are located by the vertebra beside them.", re: /\b[CTL]\d{1,2}\b|vertebra/, gen: true },

    { t: "Supine", cat: "pos", d: "Lying face up. In the kata walkthrough, steps on the front figure are done supine.", src: "Handbook 2.41" },
    { t: "Prone", cat: "pos", d: "Lying face down. Steps on the back figure are done prone.", src: "Handbook 2.35" },
    { t: "Side-lying", cat: "pos", d: "Lying on one side, often with a pillow between the knees.", gen: true },

    { t: "Cun", alt: "body inch", cat: "meas", d: "The proportional inch of general TCM, scaled to each client's own body: about the width of the thumb at the knuckle, and four fingers together are about 3 cun. Most point locations in this atlas use it.", re: /\bcun\b/i, tcm: true },
    { t: "DZRRT", cat: "abbr", d: "Danzan Ryu Restorative Therapy: the DZRSI's name for this bodywork, adopted in 2010 to include its energetic side.", src: "Handbook 6.12" },
    { t: "DZRSI", cat: "abbr", d: "Danzan Ryu Seifukujitsu Institute: the AJJF division that runs the healing arts programs, founded in 1983.", src: "Handbook 6.5" },
    { t: "AJJF", cat: "abbr", d: "American Judo and Jujitsu Federation, founded by students of Professor Okazaki and incorporated in 1958.", src: "Handbook 6.4" },
    { t: "GCT", cat: "abbr", d: "General Circulation Therapy, which opens nearly every Seifukujitsu art. Professor Rickerts' notes called it General Circulation Massage.", src: "Handbook 2.49" },
    { t: "T.A.M.", cat: "abbr", d: "Traditional Asian Medicine, as in the T.A.M. anatomical position.", src: "Handbook 3.8" },
    { t: "ROM", cat: "abbr", d: "Range of motion. Reduced ROM marks the chronic stage of an injury.", src: "Handbook 2.60" },
    { t: "DSS, Reverse DSS", cat: "abbr", d: "Deep Stroke Stretch, run with the muscle fibers; Reverse DSS runs against them, as the client tolerates.", src: "Taught in the Zoom course, 2026" },
    { t: "OATS", cat: "abbr", d: "Olecranon Along Thoracic Spine: working along the thoracic spine with the point of the elbow.", src: "Taught in class, 2026" },
    { t: "QOSP", cat: "abbr", d: "An intake checklist that begins Quality, Onset, Severity; the notes don't record the last letter.", src: "Taught in class, 2026" },
    { t: "HTJJ", cat: "abbr", d: "Hua Tuo Jia Ji points, also written Huato Jiaji: points just beside the spine, worked by Back Line 1 of the kata. Line 1 is these points, not the Urinary Bladder channel.", src: "Handbook 2.35; Meridian Theory part 2, slide 3" },
    { t: "Hoku", cat: "abbr", d: "Another name for LI4, Hegu, 'Joining Valley'.", src: "Handbook" },
    { t: "Point codes", cat: "abbr", d: "A channel code and a number: LI4 is the fourth point of the Large Intestine channel. Points off the 14 channels have names instead, such as Yintang.", src: "Course convention" },
    { t: "LU, LI, ST, SP", cat: "abbr", d: "The Lung, Large Intestine, Stomach and Spleen channels.", src: "The channel codes on this site" },
    { t: "HT, SI, UB, KD", cat: "abbr", d: "The Heart, Small Intestine, Urinary Bladder and Kidney channels. Other books write BL for the Bladder and K or KI for the Kidney.", src: "The channel codes on this site" },
    { t: "PC, SJ, GB, LV", cat: "abbr", d: "The Pericardium, San Jiao (Triple Burner), Gall Bladder and Liver channels. Other books write P, TB or TE, and LR.", src: "The channel codes on this site" },
    { t: "Du, Ren (GV, CV)", cat: "abbr", d: "The Governing Vessel (Du) up the back midline and the Conception Vessel (Ren) up the front. Their points are coded GV and CV, as in GV20 and CV17.", src: "General TCM; this site's point codes" },
    { t: "Mod 2", cat: "abbr", d: "Module 2, the former name for Chuden Ichi. Chuden I is another former name.", src: "Course naming" },
  ],
};

/** A movement's term names as its figure labels them, without the second name in brackets. */
Atlas.moveLabels = (m) => [m.a, m.b].filter(Boolean).map((side) => side.t.replace(/ \(.*\)/, ""));

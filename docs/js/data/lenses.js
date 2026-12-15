/*
 * Content for the Two Lenses view: helping someone trained in Western medicine
 * see the body the way the course's Asian Medicine material does.
 *
 * Every item carries `ref` when it comes from the course. Items with `gen: true`
 * draw on general Western or TCM knowledge that the course does not state, and the
 * UI labels them as such.
 */
window.Atlas = window.Atlas || {};

Atlas.LENSES = {};

/* Ground rules: what the system does and does not claim. */
Atlas.LENSES.rules = [
  { t: "Two maps of one body.",
    d: "Western anatomy maps structures you can dissect and measure. The channel system maps how function, sensation and feeling move through the body. You need both maps. The course teaches anatomy and physiology alongside Asian Medicine for that reason.",
    ref: "Handbook 1.6-1.7, Section 4" },
  { t: "Qi is a working model, not a lab finding.",
    d: "The handbook itself says Qi cannot be measured or identified by modern science. Treat channels and Qi as a practical way of reading and touching the body, not as a rival claim about anatomy.",
    ref: "Handbook 3.12" },
  { t: "A pattern is not a diagnosis.",
    d: "A DZRRT bodyworker must not diagnose disease or prescribe medication. Recognizing a pattern, such as cold, excess or stagnant, tells you how to shape the session. It does not tell the client what is wrong with them.",
    ref: "Handbook 5.8" },
  { t: "When in doubt, check it out.",
    d: "The contraindications are written in Western medical terms, and the DZRSI does not offer DZRRT as a substitute for medical opinion. When something does not fit, refer the client to their medical provider.",
    ref: "Handbook 2.9" },
];

/*
 * Frame shifts: the habits of thought that change. ws and es are the Western habit and the
 * Eastern lens in one short line each, shown on the card; w and e are the full text in its fold.
 */
Atlas.LENSES.shifts = [
  { k: "Structure → function",
    ws: "An organ is a place in the body.", es: "An organ is a set of functions.",
    w: "An organ is a structure with a location, such as the spleen under the left ribs that filters blood.",
    e: "An 'organ' names a set of functions. The Spleen transforms food into Qi and Blood, holds Blood in the vessels, and governs the muscles and limbs. The handbook says the organ is not the actual organ but the function related to the name.",
    why: "Read every organ name as a verb, not a noun, and most of the confusion goes away.",
    ref: "Handbook 3.37, 3.42", wGen: true },
  { k: "Disease name → pattern",
    ws: "Name the condition.", es: "Describe the pattern with the Eight Principles.",
    w: "Find the condition and name it: lumbar strain, tension headache, gastritis.",
    e: "Describe the pattern instead. Is it Yin or Yang, interior or exterior, cold or hot, deficient or excess? The Eight Principles organize what you observe into the nature of the condition.",
    why: "Two clients with the same Western label can need opposite sessions.",
    ref: "Handbook 3.48-3.49", wGen: true },
  { k: "Same label, different person",
    ws: "Same label, same plan.", es: "Qi pain and Blood pain need different pressure.",
    w: "Two people with low back strain get the same treatment plan.",
    e: "One person's back is worst at the end of a busy day and eases with rest: Qi pain. The other is stiff and stabbing first thing in the morning and loosens with movement: Blood pain. The first needs you to start light and go deeper; the second needs firm, slow pressure that builds.",
    why: "The questions you ask matter more than the name of the problem.",
    ref: "Types of Pain handout; Handbook 3.97", wGen: true },
  { k: "Isolated parts → one system",
    ws: "Each part has its own specialist.", es: "Emotions, organs and phases are one system.",
    w: "Specialties divide the body: the mind goes to one doctor, the stomach to another.",
    e: "Everything is connected. Each emotion affects an organ (anger the Liver, worry the Spleen, grief the Lungs, fear the Kidneys). The Five Phases describe how each organ nourishes and restrains the others.",
    why: "A client's stress, digestion and shoulder pain may be one story, not three.",
    ref: "Handbook 3.37-3.40, 3.55", wGen: true },
  { k: "Measure → observe and ask",
    ws: "Tests and imaging decide.", es: "Look, listen and smell, ask, and palpate.",
    w: "Tests and imaging decide what is wrong.",
    e: "The Four Examinations: looking, listening and smelling, asking, and palpating. They look at the face, tongue, voice, pulse, and how the client describes their pain and life.",
    why: "Your hands and your questions are the assessment tools in DZRRT.",
    ref: "Handbook 3.59-3.61", wGen: true },
  { k: "Tissue damage → lack of flow",
    ws: "Pain means damaged tissue.", es: "Pain means flow has stopped.",
    w: "Pain signals tissue damage or irritated nerves.",
    e: "'Where there is flow, there is no pain; where there is no flow, there is pain.' Pain means Qi, Blood or fluids have stopped moving, from excess or from deficiency. The handout compares healthy flow to a river.",
    why: "The goal of a session becomes restoring movement, not just loosening a muscle.",
    ref: "Handbook 3.16; Types of Pain handout", wGen: true },
  { k: "Treat the spot → treat the channel",
    ws: "Work where it hurts.", es: "A distant point reaches it through the channel.",
    w: "Work where it hurts.",
    e: "A point far from the problem can reach it through the channel. LI 4 on the hand is used for facial pain and sinus congestion; ST 36 below the knee for digestion. Excess pain is often worked around and above and below before it is touched directly.",
    why: "Look along the whole line, not only at the sore spot.",
    ref: "Meridian Theory part 1; Types of Pain handout" },
  { k: "Structure and function, together",
    ws: "Anatomy is structure; physiology is function.", es: "Yin and Blood are structure; Yang and Qi are function.",
    w: "Anatomy studies structure; physiology studies function.",
    e: "Yin and Blood are the structure: tissues, hydration, the body's substance. Yang and Qi are the function: movement, warmth, activity. A stiff, dehydrated tendon is a Yin problem; a worn-out, achy muscle after a long day is a Yang problem.",
    why: "This is the most direct bridge between the two systems.",
    ref: "Types of Pain handout; Handbook 3.10-3.11" },
  { k: "Toward the heart → with the channels",
    ws: "Stroke toward the heart.", es: "Stroke with the channels.",
    w: "Swedish massage strokes from the limbs toward the heart to help venous and lymph return.",
    e: "Lomi Lomi works away from the heart. DZRRT moves with the channels, head to toe and medial to lateral, to smooth the channels and move the Qi. The handout adds that moving outward toward the limbs helps stuck Liver Qi.",
    why: "Stroke direction carries intention, not only mechanics.",
    ref: "Handbook 3.57-3.58; Pathogens and Emotions handout" },
];

/*
 * False friends: words that look familiar but mean something else, in groups. w is the everyday
 * Western sense (general knowledge); e is the course meaning, one short point per item, from the
 * handbook pages in ref. An organ names its Five Phase in phase.
 */
Atlas.LENSES.terms = [
  { h: "Organs", items: [
    { t: "Liver", phase: "wood", w: "Metabolizes nutrients and drugs, and makes bile.",
      e: ["Stores Blood", "Keeps Qi flowing smoothly", "Controls the sinews; opens into the eyes", "Anger and stress make its Qi stagnate"], ref: "3.43; Pathogens handout" },
    { t: "Heart", phase: "fire", w: "A muscular pump.",
      e: ["Governs Blood and the vessels", "Houses the Shen, the mind and spirit", "Joy and shock affect it"], ref: "3.41, 3.55" },
    { t: "Spleen", phase: "earth", w: "A lymphoid organ that filters blood and supports immunity.",
      e: ["The center of digestion", "Transforms food into Qi and Blood", "Keeps Blood in the vessels", "Governs the muscles and limbs", "Houses the Yi (intention)"], ref: "3.42" },
    { t: "Lung", phase: "metal", w: "Gas exchange.",
      e: ["Also governs Qi", "Spreads protective Wei Qi to the skin", "Holds grief"], ref: "3.42, 3.55" },
    { t: "Kidney", phase: "water", w: "Filters blood and makes urine.",
      e: ["Stores Jing (essence)", "Governs growth, reproduction, bones and marrow", "Opens into the ears; houses the Zhi (will)", "Fear affects it"], ref: "3.42, 3.55" },
  ] },
  { h: "Qi, Blood and channels", items: [
    { t: "Qi", w: "No direct equivalent.",
      e: ["Vital energy: 'matter on the verge of becoming energy'", "Transforms, protects, holds, moves and warms"], ref: "3.12-3.13" },
    { t: "Blood", w: "The fluid in the vessels: cells, plasma, measured by lab tests.",
      e: ["A dense, nourishing form of Qi", "Moistens the body and anchors the mind", "'Blood deficiency' describes a pattern (restlessness, poor sleep), not a blood test result"], ref: "3.18-3.19" },
    { t: "Channel / meridian", w: "Sounds like a nerve or a blood vessel. It is neither.",
      e: ["A pathway that carries Qi and Blood", "Links the surface to the organs", "The sinew channels follow real groups of muscles and tendons, the layer DZRRT works directly"], ref: "3.26-3.27; Meridian slides" },
  ] },
  { h: "Pathogens and patterns", items: [
    { t: "Wind", w: "Weather.",
      e: ["A pathogen whose signs come and go and move around", "Wandering pain, sudden onset, colds", "It can carry other pathogens"], ref: "3.51; Types of Pain handout" },
    { t: "Heat", w: "Temperature.",
      e: ["A pattern: red, warm to the touch", "Worse with heat, better with cold", "Close to what Western medicine calls inflammation"], ref: "3.52; Pathogens handout" },
    { t: "Damp", w: "Humidity.",
      e: ["Heaviness, swelling, foggy or sluggish feelings", "Worse in wet weather", "Hard to clear and likely to become chronic"], ref: "3.53; Types of Pain handout" },
    { t: "Deficient / excess", w: "A lab value below or above normal.",
      e: ["Too little or too much Qi, Blood or fluid in one place", "Found by pressure: deficient feels better with pressure, excess feels worse"], ref: "3.48; Types of Pain handout" },
  ] },
];

/*
 * Translate a complaint: how each lens describes a common complaint, with its sources.
 * `case` names the client case (data/cases.js) that works out a session for it.
 */
Atlas.LENSES.complaints = [
  { id: "headache", name: "Tension headache", case: "stress-headache",
    west: "Tight muscles in the neck, shoulders and scalp: upper trapezius, sternocleidomastoid, splenius and the suboccipitals. Often linked to posture and stress.", westRef: "Muscle chart, Handbook 4.55", westGen: true,
    east: "Headaches are often read through Wind (sudden, shifting, with colds) or stuck Liver Qi from stress and anger rising to the head. The neck points that expel Wind sit right over the tight Western muscles.",
    eastRef: "Handbook 3.51; Pathogens handout; Meridian slide 9" },
  { id: "back", name: "Low back pain", case: "blood-back",
    west: "Strain of the erector spinae and quadratus lumborum, irritated joints, or a disc pressing on a nerve root.", westRef: "Muscle chart, Handbook 4.55-4.57; disc injury, 2.12", westGen: true,
    east: "The low back is the home of the Kidneys and the Life Gate (Ming Men). A cold, achy low back can mean deficient Premier Fire; fear and poor posture show along the spine. The Bladder channel and the Hua Tuo Jia Ji points run right over the Western muscles.",
    eastRef: "Handbook 3.42, 3.96; Pathogens handout" },
  { id: "shoulder", name: "Stiff shoulder", case: "shoulder-art",
    west: "Tight upper trapezius and levator scapulae, or irritated rotator cuff muscles: supraspinatus, infraspinatus, teres minor and subscapularis.", westRef: "Muscle chart, Handbook 4.57-4.58", westGen: true,
    east: "The Small Intestine channel covers the back of the shoulder, and the kata's triceps lines follow the Small Intestine, Triple Burner and Large Intestine. Stress and anger make Liver Qi stagnate, and the handout points to the top of the shoulders.",
    eastRef: "Meridian part 2 slide 5; Handbook 2.38; Pathogens handout" },
  { id: "stress", name: "Stress and poor sleep", case: "poor-sleep",
    west: "A stress response driven by the sympathetic nervous system. Relaxation shifts the body toward parasympathetic 'rest and digest'.", westRef: "Handbook 4.72-4.73 (review material)", westGen: true,
    east: "Sleep belongs to the Shen, which the Heart houses and Blood anchors at night. Each emotion strains a different organ, so the strongest feeling points to where to focus.",
    eastRef: "Handbook 3.18, 3.22, 3.55; Pathogens handout" },
  { id: "digest", name: "Upset stomach", case: "upset-stomach",
    west: "The stomach and intestines: digestion, absorption, and the gut's sensitivity to stress.", westRef: "Organ plates 8-1, 8-9, 8-10; Handbook 4.71", westGen: true,
    east: "Digestion belongs to the Spleen and Stomach, the Earth phase. Overthinking 'knots' the Spleen's Qi; Damp clogs it. ST 36, a Long Life point, sits in the depths of the leg.",
    eastRef: "Handbook 3.42, 3.53, 3.55, 2.44; Meridian Theory part 1" },
];

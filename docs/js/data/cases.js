/*
 * Client cases for applying the course: a made-up client, then the steps of working out the
 * session. Each case is studied worked first, then with some steps blank, then fully blank.
 * Every answer restates course material already on the site, with its reference; the clients
 * are invented placeholders.
 *
 * Atlas.CASES is a list of { id, n (title), exam, client (the story), steps, refer }. A step is
 * { q, a, ref, fade (blank in the partly blank stage), go (optional [hash, label]) }. refer is
 * the referral and contraindication notes, always shown, each ending in its handbook label.
 */
window.Atlas = window.Atlas || {};

Atlas.CASES = [
  {
    id: "wind-headache", n: "Headache after a windy day", exam: "Asian Medicine",
    client: "Client A spent the day outdoors in a cold wind. That evening a headache started at the back of the head, with a stiff neck. They are not pregnant and have no fever.",
    steps: [
      { q: "Which external pathogen fits the story?", a: "Wind: it came on suddenly, the same evening, and Wind often brings Cold in with it.", ref: "Handbook 3.51; Types of Pain handout", fade: true },
      { q: "Before you press any Long Life point, what do you check?", a: "Pregnancy. Long Life points are never pressed for a pregnant client. This client is not pregnant.", ref: "Handbook 2.7, 2.33", fade: false },
      { q: "Which point at the base of the skull is named for Wind, and where is it in the kata?", a: "GB 20, Feng Chi, Wind Pool. Kata step 2 presses it at the neck, and step 58 again at the finish.", ref: "Handbook 2.35, 2.47", fade: true, go: ["p-GB20", "GB 20"] },
      { q: "Which hand point treats headache and acute Wind far from where it sits?", a: "LI 4, Hegu, Joining Valley: a point in the shallows, pressed at kata step 32.", ref: "Handbook 2.42; Meridian Theory part 1; Meridian part 2 slide 8", fade: false, go: ["p-LI4", "LI 4"] },
      { q: "What does moving the Qi do against Wind?", a: "Moving the Qi, especially the protective Wei Qi, helps expel it.", ref: "Handbook 3.51; Types of Pain handout", fade: true },
    ],
    refer: [
      "Fever means no bodywork (2.13).",
      "Treating headache or migraine as such is for trained practitioners; a general DZRRT session as tolerated is fine (2.13).",
      "Unexplained dizziness or new ringing in the ears: refer the client, and skip work on the front of the neck and neck stretches (2.7, 2.12, 2.18).",
    ],
  },
  {
    id: "grief", n: "Tight chest after a loss", exam: "Asian Medicine",
    client: "Client B lost a close relative last month. They sigh often, say their chest feels tight, and feel flat and tired.",
    steps: [
      { q: "Which emotion is this, and which phase and organ does it belong to?", a: "Grief: the Metal phase and the Lungs.", ref: "Handbook 3.55", fade: false, go: ["phases", "Five Phases"] },
      { q: "What does grief do to the Qi?", a: "Sadness dissolves the Qi. Grief lodges in the chest.", ref: "Handbook 3.55; Pathogens and Emotions handout", fade: true },
      { q: "Where does the handout suggest working?", a: "The pectorals and the scalp, including LU 1, CV 17 and GV 20.", ref: "Pathogens and Emotions handout", fade: true },
      { q: "How do you pace the session?", a: "Start calm and Yin, then build the stimulation slowly so the client leaves invigorated.", ref: "Pathogens and Emotions handout", fade: false },
      { q: "Where in the kata are you right beside LU 1, and where do you work the scalp?", a: "Step 27 works the hollow below the collarbone while the client breathes deeply; step 60 finishes with scalp work.", ref: "Handbook 2.41, 2.47", fade: true, go: ["p-LU1", "LU 1"] },
    ],
    refer: [
      "A pattern is not a diagnosis: you shape the session, you don't tell the client what is wrong (5.8).",
      "When in doubt, check it out: refer the client to their medical provider when something doesn't fit (2.9).",
    ],
  },
  {
    id: "blood-back", n: "Low back pain worst in the morning", exam: "Asian Medicine",
    client: "Client C has a sharp, fixed ache in the low back. It is worst first thing in the morning and eases once they move around gently. Nothing runs down the legs.",
    steps: [
      { q: "Which of the six pain types fits?", a: "Blood pain: sharp, stabbing and fixed, worse with inactivity and in the morning, better with gentle activity.", ref: "Handbook 3.97; Types of Pain handout", fade: true, go: ["depth", "Depth & Pain"] },
      { q: "How do you tell whether the area is deficient or excess?", a: "By pressure: deficient feels better with pressure, excess feels worse.", ref: "Handbook 3.48; Types of Pain handout", fade: false },
      { q: "How do you work Blood pain?", a: "Start slow with firm pressure (Yin), then grow more vigorous (Yang). Once it moves, it keeps moving, like a rolling boulder.", ref: "Types of Pain handout", fade: true },
      { q: "Which kata lines run over the low back, and what lies under them?", a: "The back lines: line 1 over the Hua Tuo Jia Ji points beside the spine, lines 2 and 3 over the Urinary Bladder channel and its Shu points.", ref: "Handbook 2.35", fade: true, go: ["kata-1", "Kata step 1"] },
    ],
    refer: [
      "Pain running into the legs, numbness, or unusual weakness: refer the client to a specialist (2.7).",
      "Disc injury: no deep pressure anywhere that sends pain outward (2.12).",
      "Sciatica: avoid any area that makes the symptoms worse (2.18).",
    ],
  },
  {
    id: "damp", n: "Heavy and foggy in rainy weather", exam: "Asian Medicine",
    client: "Client D says their legs feel heavy and their head foggy, worse in wet, rainy weeks. It has gone on for months.",
    steps: [
      { q: "Which pathogen and pain type fit?", a: "Damp: heavy, foggy and sluggish, worse in wet, humid or rainy weather.", ref: "Handbook 3.53; Types of Pain handout", fade: true },
      { q: "Why does it matter that it has lasted months?", a: "Damp is the pain most likely to become chronic, so expect to work it over time.", ref: "Types of Pain handout", fade: true },
      { q: "What does the session aim to move?", a: "Fluids, Qi and Blood, deeply and over time.", ref: "Types of Pain handout", fade: false },
      { q: "Which Long Life point lies in the depths of the leg, and what do you check before pressing it?", a: "ST 36, Leg Three Miles, at kata step 40. Check for pregnancy first: no Long Life points for a pregnant client.", ref: "Handbook 2.44, 2.7, 2.33; Meridian Theory part 1", fade: true, go: ["p-ST36", "ST 36"] },
    ],
    refer: [
      "When in doubt, check it out: the course does not offer DZRRT in place of medical opinion (2.9).",
    ],
  },
  {
    id: "shoulder-art", n: "Stiff shoulders from desk work", exam: "Kata and arts",
    client: "Client E works long hours at a desk. The tops of both shoulders are stiff and sore, and turning the head feels tight. The shoulder joints move freely.",
    steps: [
      { q: "Which Seifukujitsu art fits?", a: "Art #20, Kata no Kori: shoulder stiffness.", ref: "Handbook 2.58", fade: false, go: ["art-20", "Art #20"] },
      { q: "How does the art work, and what is the warning?", a: "Hot applications, GCT and deep work on the stiff muscles, but don't over-treat: too much makes the stiffness worse.", ref: "Handbook 2.58", fade: true },
      { q: "Which channels cross the shoulder?", a: "Small Intestine over the back of the shoulder blade, Large Intestine and San Jiao over the joint, Gall Bladder over the top.", ref: "Meridian part 2 slide 5", fade: true },
      { q: "Stress and long hours: which emotion and organ does the handout tie to the tops of the shoulders?", a: "Anger and stress make Liver Qi stagnate; the handout treats the top of the shoulders.", ref: "Handbook 3.55; Pathogens and Emotions handout", fade: true },
    ],
    refer: [
      "Frozen shoulder: never force the joint (2.14).",
      "Rotator cuff problems: don't force the joint, and use deep pressure with caution (2.17).",
      "Shoulder joint work: don't over-abduct or over-rotate (2.37).",
    ],
  },
];

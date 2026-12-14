/*
 * The Kata in theory reading page: the two Kata and arts goals a written answer can show
 * (Handbook 2.3): explaining what the kata does in Chinese medicine terms, and knowing some
 * contraindications, pregnancy included. Summarized in our own words from the handbook and the
 * Meridian Theory class slides. Same fields as data/asian.js; review cards are keyed "kt:" + id.
 */
window.Atlas = window.Atlas || {};

Atlas.KATA_THEORY = {
  t: "The kata in theory",
  ref: "Handbook 2.3, 2.7, 2.17, 2.33, 2.35-2.47, 3.58",
  lead: "The course asks you to explain the kata in Chinese medicine terms rather than Western ones, and to know when to change or hold back the work. Test yourself on it in the study guide.",
  note: "This is the course's traditional framework for a bodywork session, not medical advice. When in doubt, check it out (Handbook 2.9).",
  sections: [
    {
      id: "channels", t: "What the kata works", ref: "3.58; Meridian Theory slides",
      lead: "DZRRT works mainly the myofascial (sinew) channels; the primary channels are reached only at points.",
      groups: [
        { items: [
          "The myofascial channels run from the fingers and toes toward the trunk and bind to the joints, so long strokes along the limbs follow them.",
          "The kata moves with the channels: head to toe, and medial to lateral.",
          "It regulates and balances the Qi, increases circulation, and restores balance.",
          "The primary channels and their organs are reached through the points the kata presses, such as the Long Life points.",
        ] },
      ],
      cards: [
        { id: "channels-which", q: "Which channels does DZRRT mainly work, and how are the primary channels reached?", a: "The myofascial (sinew) channels. The primary channels are reached only at points." },
        { id: "channels-dir", q: "In what directions does the kata move?", a: "With the channels: head to toe, and medial to lateral." },
        { id: "channels-why", q: "Explain in Chinese medicine terms what the kata does.", a: "It moves and balances the Qi along the myofascial channels, increases circulation of Qi and Blood, and reaches the primary channels through the points it presses." },
      ],
      watch: ["v-bodywork~6", "Video: DZRRT"],
      see: [["am-effects", "Effects of bodywork"], ["lenses", "Two Lenses"]],
    },
    {
      id: "lines", t: "The three back lines", ref: "2.35; Meridian Theory pt 2 slides 2-3",
      fig: "backlines",
      lead: "Step 1 traces three lines down the back, each over a different pathway.",
      groups: [
        { items: [
          "Line 1, beside the spinous processes: the Hua Tuo Jia Ji points (HTJJ), not the Urinary Bladder channel.",
          "Line 2, on the ridge of the longissimus: the medial branch of the Urinary Bladder channel, with the Back-Shu points of the organs.",
          "Line 3, along the medial border of the scapula: the lateral branch of the Urinary Bladder channel.",
          "The class handout uses Line 1 as the treatment zone for fear (the Kidney).",
        ] },
      ],
      cards: [
        { id: "lines-one", q: "What does Back Line 1 run over?", a: "The Hua Tuo Jia Ji points, beside the spinous processes. It is not the Urinary Bladder channel." },
        { id: "lines-two", q: "What does Back Line 2 run over, and which points lie on it?", a: "The medial branch of the Urinary Bladder channel, with the Back-Shu points." },
        { id: "lines-three", q: "What does Back Line 3 run over?", a: "The lateral branch of the Urinary Bladder channel, medial to the scapula." },
      ],
      see: [["kata-1", "Kata step 1"]],
    },
    {
      id: "map", t: "Channels under the kata", ref: "Meridian Theory pt 2 slides 2-6; Meridian Theory pt 1",
      lead: "Which channel lies under each part of the kata.",
      groups: [
        { show: "tiles", wide: true, items: [
          "Hamstrings and calf (gastrocnemius): the Urinary Bladder channel.",
          "Lateral hip and thigh, over the iliotibial band and tensor fasciae latae (steps 16-19): the Gall Bladder channel.",
          "Medial lower leg, supine (step 41): the Liver and Spleen channels.",
          "Back of the shoulder and the ulnar side of the arm: the Small Intestine channel.",
          "LI 4 (step 32) is a \"shallows\" point and ST 36 (step 40) a \"depths\" point, in the class's ocean picture of channel depth.",
        ] },
      ],
      cards: [
        { id: "map-lateral", q: "Which channel lies under the lateral hip and thigh work (steps 16-19)?", a: "The Gall Bladder channel, over the iliotibial band and tensor fasciae latae." },
        { id: "map-medial", q: "Which channels does the supine medial lower leg work (step 41) cover?", a: "The Liver and Spleen channels." },
        { id: "map-hams", q: "Which channel lies under the hamstrings and calf?", a: "The Urinary Bladder channel." },
        { id: "map-shoulder", q: "Which channel runs over the back of the shoulder and the ulnar side of the arm?", a: "The Small Intestine channel." },
        { id: "map-depth", q: "Which Long Life point is a \"shallows\" point and which a \"depths\" point?", a: "LI 4 (step 32) is a shallows point; ST 36 (step 40) is a depths point." },
      ],
      see: [["depth", "Depth & Pain"], ["kata", "Kata"]],
    },
    {
      id: "pregnancy", t: "Bodywork during pregnancy", ref: "2.7, 2.17, 2.33",
      lead: "Further training is needed for pregnancy bodywork; these are the handbook's limits.",
      groups: [
        { h: "Always", items: [
          "Never press the Long Life points.",
          "No deep pressure anywhere; avoid every point where the kata pauses with sustained pressure, especially on the abdomen.",
          "No hot packs on the abdomen or the side of the torso, and no eucalyptus oil or Satsuzai.",
          "Avoid fully supine and fully prone positions after 13 weeks.",
        ] },
        { h: "Don't work at all, and refer", items: [
          "Leg pain, sometimes with redness and swelling: it could be a clot (deep venous thrombosis). The client should contact their medical provider at once.",
          "High blood pressure, or abnormal swelling, until their provider has checked it.",
          "Anything that would rule out bodywork for a client who isn't pregnant.",
        ] },
        { show: "tiles", wide: true, h: "Positions", items: [
          "Instead of prone: right or left lateral oblique with pillows, to reach the back, gluteals and leg.",
          "Instead of supine: left recumbent oblique (semi-supine, pillows under the right back) for the front of the arms and legs.",
          "Never the right recumbent oblique: it presses on the inferior vena cava.",
        ] },
        { h: "First trimester", items: ["Some bodyworkers wait until the second trimester before taking on a new pregnant client, because miscarriage is most common in the first. An established client may continue with a trained bodyworker."] },
      ],
      cards: [
        { id: "pregnancy-ll", q: "Which points are never pressed for a pregnant client?", a: "The Long Life points, and any point where the kata pauses with sustained pressure, especially on the abdomen." },
        { id: "pregnancy-pressure", q: "What pressure does the handbook allow for a pregnant client?", a: "No deep pressure. It describes it as medium to light (2.7) or moderate (2.17)." },
        { id: "pregnancy-stop", q: "When should you not give bodywork to a pregnant client?", a: "Leg pain with redness or swelling (possible clot: refer at once), high blood pressure, abnormal swelling, or any condition that rules out bodywork anyway." },
        { id: "pregnancy-position", q: "Which position must you never use for a pregnant client, and why?", a: "The right recumbent oblique: it puts pressure on the inferior vena cava." },
        { id: "pregnancy-13", q: "After how many weeks should you avoid fully supine and prone positions?", a: "13 weeks." },
      ],
      note: "The handbook gives the pressure three ways: medium to light (2.7), moderate (2.17), and no deep pressure (2.33).",
    },
    {
      id: "interview", t: "Before every session", ref: "2.7, 2.9",
      lead: "The pre-session questions, and what each answer changes.",
      groups: [
        { show: "tiles", wide: true, items: [
          "Ill or feverish (\"I don't feel good\"): no bodywork today.",
          "Communicable disease: ask anyway, though Universal Precautions treat everyone as contagious; gloves and masks when needed.",
          "Skin condition: ask whether it is contagious.",
          "Topical allergies: say what oil you'll use and keep its ingredient list handy.",
          "Contact lenses: don't rest your fingertips on the eyelids.",
          "Long-standing tinnitus or dizziness the client's provider knows about: proceed. If it was never checked, skip the front of the neck and the neck stretches.",
          "Refer to a medical specialist for unusual weakness or numbness, a body part that pain stops from moving, or pain running from the neck down an arm or from the back down a leg.",
          "When in doubt, check it out.",
        ] },
      ],
      cards: [
        { id: "interview-ill", q: "A client says they don't feel well and has a fever. What do you do?", a: "No bodywork that day." },
        { id: "interview-refer", q: "Which symptoms should send a client to a medical specialist?", a: "Unusual weakness or loss of sensation, being unable to move a body part for pain, or pain that runs from the neck down an arm or from the back down a leg." },
        { id: "interview-tinnitus", q: "A client has unexplained dizziness they've never had checked. What do you leave out?", a: "Rubbing the front of the neck and the neck stretches." },
        { id: "interview-rule", q: "What is the handbook's rule for anything you're unsure of?", a: "When in doubt, check it out: refer to a medical provider." },
      ],
      see: [["cases", "Client cases"]],
    },
  ],
};

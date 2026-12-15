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
      id: "channels", t: "What the kata works", ref: "3.27-3.28, 3.58; Meridian Theory slides",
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
        { id: "channels-which", q: "Which channels does DZRRT mainly work, and how are the primary channels reached?", a: "The myofascial (sinew) channels. The primary channels are reached only at points.", x: ["The primary channels. The myofascial (sinew) channels are reached only at points.","The extraordinary vessels. The primary channels are reached only through the Du and Ren.","The Luo (connecting) channels. The primary channels are reached only by long strokes."] },
        { id: "channels-dir", q: "In what directions does the kata move?", a: "With the channels: head to toe, and medial to lateral.", x: ["Against the channels: toe to head, and lateral to medial.","With the channels: toe to head, and lateral to medial.","Across the channels: side to side, and deep to shallow."] },
        { id: "channels-why", q: "Explain in Chinese medicine terms what the kata does.", a: "It moves and balances the Qi along the myofascial channels, increases circulation of Qi and Blood, and reaches the primary channels through the points it presses.", x: ["It drains excess Qi from the primary channels, slows circulation of Qi and Blood, and reaches the myofascial channels only through the Back-Shu points.","It tonifies the organs directly through the skin, warms the Life Gate fire, and works the primary channels along their whole length with long strokes.","It sedates the Qi along the extraordinary vessels, cools the Blood to calm the Shen, and reaches the organs only through the Hua Tuo Jia Ji points."] },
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
        { id: "lines-one", q: "What does Back Line 1 run over?", a: "The Hua Tuo Jia Ji points, beside the spinous processes. It is not the Urinary Bladder channel.", x: ["The medial branch of the Urinary Bladder channel, on the ridge of the longissimus.","The Du channel, directly over the spinous processes. It is not the Hua Tuo Jia Ji points.","The lateral branch of the Urinary Bladder channel, along the medial border of the scapula."] },
        { id: "lines-two", q: "What does Back Line 2 run over, and which points lie on it?", a: "The medial branch of the Urinary Bladder channel, with the Back-Shu points.", x: ["The lateral branch of the Urinary Bladder channel, with the Long Life points.","The Du channel over the spinous processes, with the Back-Shu points.","The Gall Bladder channel beside the spine, with the Hua Tuo Jia Ji points."] },
        { id: "lines-three", q: "What does Back Line 3 run over?", a: "The lateral branch of the Urinary Bladder channel, medial to the scapula.", x: ["The medial branch of the Urinary Bladder channel, on the ridge of the longissimus.","The Small Intestine channel, over the back of the shoulder blade.","The Gall Bladder channel, along the lateral border of the scapula."] },
      ],
      see: [["kata-1", "Kata step 1"]],
    },
    {
      id: "map", t: "Channels under the kata", ref: "Meridian Theory pt 2 slides 2-6; Meridian Theory pt 1; Handbook 2.39-2.40, 2.44",
      lead: "Which channel lies under each part of the kata.",
      groups: [
        { show: "tiles", wide: true, items: [
          "Hamstrings and calf (gastrocnemius): the Urinary Bladder channel.",
          "Side of the hip and thigh, over the iliotibial band and tensor fasciae latae: the Gall Bladder channel. Line 3 of the hamstrings and the calf (steps 19 and 20) follows it.",
          "Medial lower leg, supine (step 41): the Liver and Spleen channels.",
          "Back of the shoulder and the ulnar side of the arm: the Small Intestine channel.",
          "LI 4 (step 32) is a \"shallows\" point and ST 36 (step 40) a \"depths\" point, in the class's ocean picture of channel depth.",
        ] },
      ],
      cards: [
        { id: "map-lateral", q: "Which channel runs down the side of the body over the iliotibial band and tensor fasciae latae?", a: "The Gall Bladder channel; Line 3 of steps 19 and 20 follows it.", x: ["The Stomach channel; Line 3 of steps 19 and 20 follows it.","The Urinary Bladder channel; Line 2 of steps 19 and 20 follows it.","The Kidney channel; Line 1 of steps 19 and 20 follows it."] },
        { id: "map-medial", q: "Which channels does the supine medial lower leg work (step 41) cover?", a: "The Liver and Spleen channels.", x: ["The Stomach and Gall Bladder channels.","The Lung and Large Intestine channels.","The Heart and Small Intestine channels."] },
        { id: "map-hams", q: "Which channel lies under the hamstrings and calf?", a: "The Urinary Bladder channel.", x: ["The Gall Bladder channel.","The Small Intestine channel.","The Large Intestine channel."] },
        { id: "map-shoulder", q: "Which channel runs over the back of the shoulder and the ulnar side of the arm?", a: "The Small Intestine channel.", x: ["The Large Intestine channel.","The Pericardium channel.","The Gall Bladder channel."] },
        { id: "map-depth", q: "Which Long Life point is a \"shallows\" point and which a \"depths\" point?", a: "LI 4 (step 32) is a shallows point; ST 36 (step 40) is a depths point.", x: ["ST 36 (step 40) is a shallows point; LI 4 (step 32) is a depths point.","KD 1 (step 24) is a shallows point; SI 11 (step 6) is a depths point.","GB 20 (step 2) is a shallows point; KD 1 (step 24) is a depths point."] },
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
        { id: "pregnancy-ll", q: "Which points are never pressed for a pregnant client?", a: "The Long Life points, and any point where the kata pauses with sustained pressure, especially on the abdomen.", x: ["Only the points on the abdomen, since the Long Life points are safe with light pressure.","The Back-Shu points, and any point on the lower legs, especially the Liver and Spleen channels.","The Hua Tuo Jia Ji points, and any point on the back, especially along Back Line 1 beside the spine."] },
        { id: "pregnancy-pressure", q: "What pressure does the handbook allow for a pregnant client?", a: "No deep pressure. It describes it as medium to light (2.7) or moderate (2.17).", x: ["Deep pressure only on the back. It describes it as firm (2.7) or strong (2.17).","No pressure at all. It allows only light stroking over clothing (2.7, 2.17).","Any pressure the client likes. It describes it as normal (2.7) or firm (2.17)."] },
        { id: "pregnancy-stop", q: "When should you not give bodywork to a pregnant client?", a: "Leg pain with redness or swelling (possible clot: refer at once), high blood pressure, abnormal swelling, or any condition that rules out bodywork anyway.", x: ["Morning sickness or tiredness (common: work lightly), low back ache, heartburn after meals, or any client in the second trimester.","Low blood pressure (dizzy: work seated), a cold low back, a stuffy nose, or any client who has not yet felt the baby move.","Back pain without redness (normal strain: work gently), food cravings, leg cramps at night, or any client over 13 weeks along."] },
        { id: "pregnancy-position", q: "Which position must you never use for a pregnant client, and why?", a: "The right recumbent oblique: it puts pressure on the inferior vena cava.", x: ["The left recumbent oblique: it puts pressure on the inferior vena cava.","The right lateral oblique: it puts pressure on the abdominal aorta.","Seated upright: it puts pressure on the abdomen and the diaphragm."] },
        { id: "pregnancy-13", q: "After how many weeks should you avoid fully supine and prone positions?", a: "13 weeks.", x: ["20 weeks.","8 weeks.","28 weeks."] },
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
        { id: "interview-ill", q: "A client says they don't feel well and has a fever. What do you do?", a: "No bodywork that day.", x: ["Lighter pressure that day.","Skip the Long Life points.","Work with gloves on."] },
        { id: "interview-refer", q: "Which symptoms should send a client to a medical specialist?", a: "Unusual weakness or loss of sensation, being unable to move a body part for pain, or pain that runs from the neck down an arm or from the back down a leg.", x: ["General stiffness or tiredness, mild soreness after exercise, or an ache that stays in one spot in the low back and eases with movement.","Tinnitus their provider already knows about, cold hands and feet, or a dull ache in the shoulders that eases after a hot shower or a massage.","Tight hamstrings, a stiff neck in the morning, or pain that is worse in the morning or after rest and better with activity."] },
        { id: "interview-tinnitus", q: "A client has unexplained dizziness they've never had checked. What do you leave out?", a: "Rubbing the front of the neck and the neck stretches.", x: ["The back lines and all pressure on the spine.","The Long Life points and the abdominal work.","Kneading the feet and the leg stretches."] },
        { id: "interview-rule", q: "What is the handbook's rule for anything you're unsure of?", a: "When in doubt, check it out: refer to a medical provider.", x: ["When in doubt, leave it out: skip that part of the kata.","When in doubt, work it out: use lighter pressure and go on.","When in doubt, ask the client: do what they feel is right."] },
      ],
      see: [["cases", "Client cases"]],
    },
  ],
};

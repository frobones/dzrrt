/*
 * Channel data: the 12 primary channels plus Du and Ren.
 *
 * The lines drawn on the figures are Atlas.CH2D (body-2d.js), from Acu361. They run in
 * the order of the point numbers, which is the direction the primary channel flows
 * (Handbook 3.31-3.32), so animating along them shows that flow. Sinew (myofascial)
 * flow always runs from the digits toward the trunk (Handbook 3.27-3.28);
 * `sinewReverse` marks channels whose primary flow runs the other way.
 */
window.Atlas = window.Atlas || {};

Atlas.ELEMENTS = {
  wood:  { name: "Wood",  hz: "木", color: "--wood" },
  fire:  { name: "Fire",  hz: "火", color: "--fire" },
  earth: { name: "Earth", hz: "土", color: "--earth" },
  metal: { name: "Metal", hz: "金", color: "--metal" },
  water: { name: "Water", hz: "水", color: "--water" },
};

/*
 * The sinew (myofascial) channels in four groups of three, by where they lie on the limbs and
 * where they end (Meridian Theory pt 2 slides; each channel's start and end, Handbook 3.27-3.28).
 * The figures shade each group's area: docs/img/sinew-<id>-<view>.png and docs/models/sinew.glb,
 * made by tools/anatomy/export_body.py from the skin near the group's channels. The areas are
 * approximate. The colors only tell the groups apart; they are not Five Phase colors.
 */
Atlas.SINEW_GROUPS = [
  { id: "armYin", name: "Arm Yin", chs: ["LU", "HT", "PC"], on: "the front of the arm", end: "the chest", color: "#d06aa8" },
  { id: "armYang", name: "Arm Yang", chs: ["LI", "SI", "SJ"], on: "the back of the arm", end: "the forehead", color: "#e8893d" },
  { id: "legYin", name: "Leg Yin", chs: ["SP", "KD", "LV"], on: "the inner leg", end: "the lower abdomen and genitals", color: "#2ea7a0" },
  { id: "legYang", name: "Leg Yang", chs: ["ST", "UB", "GB"], on: "the outer leg", end: "the cheek and face", color: "#7f86d6" },
];
/** The sinew group a channel belongs to; Du and Ren have none. */
Atlas.sinewGroup = (code) => Atlas.SINEW_GROUPS.find((g) => g.chs.includes(code));

Atlas.CHANNELS = {
  LU: {
    name: "Lung", hz: "肺", yy: "yin", limb: "Arm", div: "Tai Yin", el: "metal",
    pair: "LI", time: [3, 5], sinewStart: "Thumb", sinewEnd: "Chest",
    surface: "Lateral and anterior surface of the arm",
    sinewReverse: true,
    organ: "Governs Qi and respiration; disperses and descends Qi; controls skin and hair; opens into the nose; houses the Po.",
    ref: "Handbook 3.29, 3.31-3.32, 3.42",
  },
  LI: {
    name: "Large Intestine", hz: "大肠", yy: "yang", limb: "Arm", div: "Yang Ming", el: "metal",
    pair: "LU", time: [5, 7], sinewStart: "Index finger", sinewEnd: "Forehead",
    surface: "Lateral and posterior surface of the arm",
    organ: "Separates pure from turbid, forms stool, reabsorbs fluids.",
    ref: "Handbook 3.29, 3.31-3.32, 3.45",
  },
  ST: {
    name: "Stomach", hz: "胃", yy: "yang", limb: "Leg", div: "Yang Ming", el: "earth",
    pair: "SP", time: [7, 9], sinewStart: "2nd and 3rd toes", sinewEnd: "Cheek",
    surface: "Anterior and lateral surface of the leg",
    sinewReverse: true,
    organ: "Rots and ripens food; sends Qi downward; origin of fluids.",
    ref: "Handbook 3.29, 3.31-3.32, 3.45",
  },
  SP: {
    name: "Spleen", hz: "脾", yy: "yin", limb: "Leg", div: "Tai Yin", el: "earth",
    pair: "ST", time: [9, 11], sinewStart: "Big toe", sinewEnd: "Genitalia",
    surface: "Medial surface of the leg",
    organ: "Governs transformation and transport; holds Blood in the vessels; raises Qi; controls muscles and limbs; houses the Yi.",
    ref: "Handbook 3.29, 3.31-3.32, 3.42",
  },
  HT: {
    name: "Heart", hz: "心", yy: "yin", limb: "Arm", div: "Shao Yin", el: "fire",
    pair: "SI", time: [11, 13], sinewStart: "Little finger", sinewEnd: "Chest",
    surface: "Medial and anterior surface of the arm",
    sinewReverse: true,
    organ: "Governs Blood and the vessels; houses the Shen; opens into the tongue; shows in the complexion.",
    ref: "Handbook 3.29, 3.31-3.32, 3.41",
  },
  SI: {
    name: "Small Intestine", hz: "小肠", yy: "yang", limb: "Arm", div: "Tai Yang", el: "fire",
    pair: "HT", time: [13, 15], sinewStart: "Little finger", sinewEnd: "Forehead",
    surface: "Medial and posterior surface of the arm",
    organ: "Receives and transforms; separates pure from turbid.",
    ref: "Handbook 3.29, 3.31-3.32, 3.43",
  },
  UB: {
    name: "Urinary Bladder", hz: "膀胱", yy: "yang", limb: "Leg", div: "Tai Yang", el: "water",
    pair: "KD", time: [15, 17], sinewStart: "Little toe", sinewEnd: "Cheek",
    surface: "Posterior surface of the leg",
    sinewReverse: true,
    organ: "Stores and excretes urine; removes water by Qi transformation.",
    ref: "Handbook 3.29, 3.31-3.32, 3.45",
  },
  KD: {
    name: "Kidney", hz: "肾", yy: "yin", limb: "Leg", div: "Shao Yin", el: "water",
    pair: "UB", time: [17, 19], sinewStart: "Sole of the foot", sinewEnd: "Genitalia",
    surface: "Medial surface of the leg",
    organ: "Stores Jing; foundation of Yin and Yang; Ming Men; governs water, bones, marrow; receives Qi; houses the Zhi.",
    ref: "Handbook 3.29, 3.31-3.32, 3.42",
  },
  PC: {
    name: "Pericardium", hz: "心包", yy: "yin", limb: "Arm", div: "Jue Yin", el: "fire",
    pair: "SJ", time: [19, 21], sinewStart: "Middle finger", sinewEnd: "Chest",
    surface: "Anterior middle of the arm",
    sinewReverse: true,
    organ: "Protects the Heart; shares most Heart functions; calms or stimulates the mind.",
    ref: "Handbook 3.29, 3.31-3.32, 3.41",
  },
  SJ: {
    name: "San Jiao", hz: "三焦", yy: "yang", limb: "Arm", div: "Shao Yang", el: "fire",
    pair: "PC", time: [21, 23], sinewStart: "Ring finger", sinewEnd: "Forehead",
    surface: "Posterior middle of the arm",
    alias: "Triple Burner / Triple Warmer",
    organ: "System of body cavities; moves Yuan Qi; controls the water passages (upper mist, middle foam, lower ditch).",
    ref: "Handbook 3.29, 3.31-3.32, 3.44",
  },
  GB: {
    name: "Gall Bladder", hz: "胆", yy: "yang", limb: "Leg", div: "Shao Yang", el: "wood",
    pair: "LV", time: [23, 1], sinewStart: "4th toe", sinewEnd: "Cheek",
    surface: "Lateral surface of the leg",
    sinewReverse: true,
    organ: "Stores and excretes bile; governs judgement and decisiveness.",
    ref: "Handbook 3.29, 3.31-3.32, 3.45",
  },
  LV: {
    name: "Liver", hz: "肝", yy: "yin", limb: "Leg", div: "Jue Yin", el: "wood",
    pair: "GB", time: [1, 3], sinewStart: "Big toe", sinewEnd: "Genitalia",
    surface: "Medial surface of the leg",
    organ: "Stores Blood; ensures the smooth flow of Qi; controls the sinews; opens into the eyes; houses the Hun.",
    ref: "Handbook 3.29, 3.31-3.32, 3.43",
  },
  REN: {
    name: "Ren Mai", hz: "任脉", yy: "yin", limb: "Trunk", div: "Extraordinary", el: null,
    alias: "Conception Vessel, Sea of Yin", time: null,
    surface: "The midline on the front of the body",
    organ: "Sea of Yin; associated with conception; one of only two extraordinary vessels with its own points.",
    ref: "Handbook 3.34-3.36, 3.86",
  },
  DU: {
    name: "Du Mai", hz: "督脉", yy: "yang", limb: "Trunk", div: "Extraordinary", el: null,
    alias: "Governing Vessel, Sea of Yang", time: null,
    surface: "The midline on the back of the body",
    organ: "Sea of Yang; governs the spine and brain; one of only two extraordinary vessels with its own points.",
    ref: "Handbook 3.34-3.36, 3.83",
  },
};

/* Horary (24-hour) order, starting with LU at 3am (Handbook 3.31-3.32). */
Atlas.HORARY = ["LU", "LI", "ST", "SP", "HT", "SI", "UB", "KD", "PC", "SJ", "GB", "LV"];

/* Point categories: label, short explanation, and whether it is course material. */
Atlas.CATEGORIES = {
  longlife:   { label: "Long Life point", course: true, tip: "The DZRRT Long Life points (Handbook 2.35-2.47, 3.8). Never pressed during pregnancy (2.7, 2.33)." },
  kata:       { label: "In the kata", course: true, tip: "Named in the 60-step DZRRT kata (Handbook 2.35-2.47)." },
  handout:    { label: "Class handout", course: true, tip: "Named in the 2026 class handouts or slides." },
  handbook:   { label: "Handbook", course: true, tip: "Named elsewhere in the handbook, outside the kata." },
  source:     { label: "Source (Yuan)", tip: "Where the channel's Original Qi surfaces (Handbook 3.13, glossary 3.86)." },
  luo:        { label: "Luo (connecting)", tip: "Where the Luo vessel branches to the paired channel. The course covers the Luo vessels (Handbook 3.30), not their points." },
  shu:        { label: "Back-Shu", tip: "Back point linked directly to an organ; palpated on the back (Handbook 3.61)." },
  mu:         { label: "Front-Mu", tip: "Front point where an organ's Qi gathers; palpated on the trunk (Handbook 3.61)." },
  command:    { label: "Command point", tip: "One of the classical command points that treat a whole region." },
  confluent:  { label: "Confluent point", tip: "Opens one of the eight extraordinary vessels." },
  influential:{ label: "Influential point", tip: "Gathering point for a tissue or substance (Qi, Blood, bone, marrow...)." },
  well:       { label: "Jing-Well", tip: "First or last point at the tip of a digit, where channel Qi is most shallow." },
  sea:        { label: "He-Sea", tip: "At the elbow or knee, where channel Qi dives deep toward the organ." },
  spirit:     { label: "Spirit point", tip: "Outer Bladder line point named for one of the Five Spirits. The course covers the spirits (Handbook 3.93), not these points." },
  extra:      { label: "Extra point", tip: "Not on one of the 14 channels." },
};

/*
 * The handbook's exam study guides as checklists: Asian Medicine (Handbook 3.4-3.7 and the 3.8
 * homework), Anatomy (4.54), Kata and arts (2.2-2.3), Standards of Practice (5.4) and History
 * (6.3). Each item is a study guide topic in our own words.
 *
 * Atlas.GUIDES is a list of guides: { id, exam (an Atlas.NAV Learn group name), n, ref, note
 * (optional), items }. Each item is { id, t (the topic), ref (where the handbook covers it), go
 * (links: [hash, label]), cards (optional: review deck key prefixes whose cards count towards
 * it) }. A video link names the chapter that covers the topic.
 */
window.Atlas = window.Atlas || {};

Atlas.GUIDES = [
  {
    id: "asian", exam: "Asian Medicine", n: "Asian Medicine", ref: "Handbook 3.4-3.8",
    note: "The guide lists \"Heart\" among the emotions; the emotions chart (3.55) shows it should be Shock.",
    items: [
      { id: "tao", t: "The Tao and the order of creation", ref: "3.9", go: [["intro~1", "Intro video: The Tao"]] },
      { id: "yi", t: "Yi, intention", ref: "3.9", go: [["intro~2", "Intro video: Yi, intention"]] },
      { id: "yinyang", t: "Yin and Yang: the principles, and sorting things by their Yin or Yang qualities", ref: "3.10-3.11", go: [["intro~3", "Intro video: Yin and Yang"]] },
      { id: "substances", t: "Telling apart the five fundamental substances: Qi, Blood, Fluids, Jing and Shen", ref: "3.12-3.24", go: [["intro~4", "Intro video: Qi to Jing and Shen"]] },
      { id: "qi", t: "Qi: what it does, how it goes wrong, and the signs", ref: "3.12-3.16", go: [["intro~4", "Intro video: Qi, The types of Qi, When Qi goes wrong"]] },
      { id: "jing", t: "Pre-natal and post-natal Jing", ref: "3.21-3.22", go: [["intro~8", "Intro video: Jing and Shen"]] },
      { id: "blood", t: "Blood: its basic properties and disharmonies", ref: "3.18-3.19", go: [["intro~7", "Intro video: Blood and Body Fluids"]] },
      { id: "treasures", t: "The Three Treasures and what each stands for", ref: "3.23", go: [["intro~9", "Intro video: The Three Treasures"]] },
      { id: "channels", t: "What channels are, and how DZRRT affects a person's Qi", ref: "3.26, 3.58", go: [["v-channels", "Video: What channels do"], ["depth", "Depth & Pain"]] },
      { id: "trace", t: "Trace the 14 channels, Du and Ren included", ref: "3.29-3.35, 3.64-3.81", go: [["atlas", "Atlas"], ["v-arm-channels", "Video: Arm channels"], ["v-leg-channels", "Video: Leg channels"]] },
      { id: "kinds", t: "The kinds of channel: cutaneous, myofascial (sinew), Luo, primary and divergent", ref: "3.27-3.33", go: [["v-channels~1", "Video: Six layers to Divergent channels"], ["depth", "Depth & Pain"]] },
      { id: "inward", t: "How disease moves inward through the channels, and what that means for DZRRT", ref: "3.26, 3.58", go: [["v-channels~7", "Video: How disease moves inward"]] },
      { id: "phases", t: "The Five Phases: what the theory is for, the five phases, the Sheng circle and the Ko star, and drawing the diagram", ref: "3.37-3.40", go: [["phases", "Five Phases"], ["v-five-phases", "Video: The Five Phases"]], cards: ["ph:"] },
      { id: "zangfu", t: "Which organs are Zang (Yin, solid, storing) and which are Fu (Yang, hollow, moving)", ref: "3.41-3.45", go: [["v-zang-fu~1", "Video: Zang and Fu"], ["clock", "Body Clock"]] },
      { id: "pillars", t: "The Three Pillars (bodywork, acupuncture, herbs as topicals or taken inside), and the topicals used in DZRRT", ref: "3.46-3.47", go: [["v-bodywork", "Video: The Three Pillars, Topicals"]] },
      { id: "styles", t: "The Asian bodywork styles the guide lists, from Amma and Tuina to Kappo and Lomi Lomi", ref: "3.47, 3.86", go: [["v-bodywork~3", "Video: Asian bodywork styles"]] },
      { id: "eight", t: "The Eight Principles: what they are for, the four pairs, and sorting pain by them", ref: "3.48-3.49", go: [["depth", "Depth & Pain"], ["v-eight-principles", "Video: The Eight Principles"]] },
      { id: "external", t: "The six external pathogens: Wind, Heat, Cold, Damp, Dryness and Summer Heat", ref: "3.50-3.54", go: [["v-causes~1", "Video: The six external pathogens"], ["lenses", "Two Lenses"]] },
      { id: "emotions", t: "The emotions as internal causes of disease", ref: "3.55", go: [["phases", "Five Phases"], ["v-causes~7", "Video: The seven emotions"]] },
      { id: "misc", t: "The miscellaneous causes: diet, exercise, breath, sleep and trauma", ref: "3.56", go: [["v-causes~9", "Video: Miscellaneous causes"]] },
      { id: "effects", t: "What Western, Asian, Hawaiian and DZRRT bodywork each do, and which channels DZRRT works directly", ref: "3.57-3.58", go: [["v-bodywork~4", "Video: Two views of bodywork, Lomi Lomi, DZRRT"], ["lenses", "Two Lenses"]] },
      { id: "exams", t: "The Four Examinations: looking, listening and smelling, asking, and palpating with the pulse", ref: "3.59-3.61", go: [["v-assessment", "Video: Four ways to assess"]] },
      { id: "longlife", t: "Homework: the Long Life points LI 4, SI 11, ST 36 and KD 1", ref: "3.8", go: [["p-LI4", "LI 4 in the Atlas"], ["v-bodywork~7", "Video: Long Life points"]], cards: ["p:LI4", "p:SI11", "p:ST36", "p:KD1"] },
    ],
  },
  {
    id: "anatomy", exam: "Anatomy", n: "Anatomy", ref: "Handbook 4.54",
    items: [
      { id: "bones", t: "The skull, the spine and the limbs (not the single bones of the hands and feet)", ref: "4.54", go: [["anatomy", "Anatomy: Bones and joints"], ["v-bones~1", "Video: The skull, The spine, The limbs"]] },
      { id: "landmarks", t: "The bony landmarks you feel during bodywork", ref: "4.54, 4.64", go: [["v-bones~4", "Video: Palpable landmarks"]] },
      { id: "knee", t: "The knee: its cartilage, ligaments, tendons and bones", ref: "4.54", go: [["joint-" + encodeURIComponent("Knee (tibiofemoral) joint"), "The knee joint"], ["v-bones~5", "Video: The knee"]] },
      { id: "terms", t: "Terms for the anatomical planes, position and direction", ref: "4.54, 4.5-4.7", go: [["terms", "Body Terms"], ["v-body-terms", "Video: Body terms"]] },
      { id: "muscles", t: "Each listed muscle's name, origin, insertion and action", ref: "4.55-4.61", go: [["anatomy", "Anatomy: Muscles"], ["v-muscles-trunk", "Video: Trunk muscles"], ["v-muscles-limbs", "Video: Limb muscles"]], cards: ["m:"] },
      { id: "organs", t: "The major organs: their names, where they sit, and which system each belongs to", ref: "4.54, 4.63", go: [["v-organs", "Video: The organs"]] },
      { id: "ailments", t: "Some common ailments and complaints", ref: "4.54", go: [["lenses", "Two Lenses: complaints"]] },
    ],
  },
  {
    id: "kata", exam: "Kata and arts", n: "Kata and arts", ref: "Handbook 2.2-2.3",
    note: "Kata and Seifukujitsu are assessed through the course rather than in a written exam; at the end, some arts are demonstrated and graded pass or fail (2.2).",
    items: [
      { id: "perform", t: "Perform the kata in its latest revision", ref: "2.3, 2.35-2.47", go: [["kata", "Kata"]], cards: ["k:"] },
      { id: "explain", t: "Explain what the kata does in Chinese medicine terms, not Western stand-ins", ref: "2.3", go: [["kata", "Kata"], ["lenses", "Two Lenses"]] },
      { id: "history", t: "The history of the DZRSI kata, and why it is kept", ref: "2.3, 6.6-6.7", go: [["dzrsi", "DZRSI Exam: His healing art"]] },
      { id: "arts", t: "Seifukujitsu arts #1-22 and #50: the theory and the technique of each", ref: "2.2-2.3, 2.51-2.59", go: [["arts", "Seifukujitsu"]], cards: ["art:"] },
      { id: "contra", t: "Some contraindications for bodywork, pregnancy included", ref: "2.3, 2.7, 2.33", go: [["kata", "Kata: the reminder under each step"]] },
    ],
  },
  {
    id: "standards", exam: "DZRSI exam", n: "Standards of Practice", ref: "Handbook 5.4",
    items: [
      { id: "esoteric", t: "The Esoteric Principles of Danzan Ryu Jujitsu", ref: "5.5", go: [["dzrsi", "DZRSI Exam"], ["v-standards~1", "Video: Ethics"]], cards: ["dz:s-eso"] },
      { id: "code", t: "The DZRSI Code of Ethics", ref: "5.6", go: [["dzrsi", "DZRSI Exam"], ["v-standards~1", "Video: Ethics"]], cards: ["dz:s-code"] },
      { id: "hygiene", t: "Hygiene: when you are ill, when the client is ill, boundaries, and Universal Precautions", ref: "5.9-5.12", go: [["dzrsi", "DZRSI Exam"], ["v-standards~3", "Video: Hygiene"]], cards: ["dz:s-universal", "dz:s-sick", "dz:s-glove", "dz:s-skin"] },
      { id: "different", t: "Which client conditions need different handling, and how", ref: "5.9-5.14", go: [["dzrsi", "DZRSI Exam"]] },
      { id: "housekeeping", t: "Housekeeping: sanitizing the workplace, handwashing and linens", ref: "5.13", go: [["dzrsi", "DZRSI Exam"], ["v-standards~3", "Video: Hygiene"]], cards: ["dz:s-wash", "dz:s-linen", "dz:s-bleach", "dz:s-dip"] },
      { id: "legal", t: "Legal guidelines: your responsibilities and client confidentiality", ref: "5.8", go: [["dzrsi", "DZRSI Exam"], ["v-standards~2", "Video: Legal guidelines"]], cards: ["dz:s-confid", "dz:s-scope"] },
      { id: "relationships", t: "The client relationship and its boundaries", ref: "5.14-5.17", go: [["dzrsi", "DZRSI Exam"], ["v-standards~4", "Video: Relationships"]], cards: ["dz:s-boundary", "dz:s-romance", "dz:s-sensual", "dz:s-arousal", "dz:s-consent", "dz:s-respect"] },
      { id: "records", t: "Client history records: why you keep them and how", ref: "5.20-5.22", go: [["dzrsi", "DZRSI Exam"], ["v-standards~5", "Video: Client records"]], cards: ["dz:s-form", "dz:s-release", "dz:s-followup"] },
      { id: "scope", t: "What a DZRRT bodyworker may and may not do", ref: "5.8, 1.6-1.7", go: [["dzrsi", "DZRSI Exam"]], cards: ["dz:s-never", "dz:s-use"] },
    ],
  },
  {
    id: "history", exam: "DZRSI exam", n: "History", ref: "Handbook 6.3",
    items: [
      { id: "ajjf", t: "The AJJF: what it stands for, its founders, its year of incorporation, and its seal", ref: "6.4", go: [["dzrsi", "DZRSI Exam"], ["v-history~1", "Video: AJJF and DZRSI"]], cards: ["dz:h-ajjf", "dz:h-seal"] },
      { id: "dzrsi", t: "The DZRSI: what it stands for and its founders", ref: "6.5, 6.7, 6.12", go: [["dzrsi", "DZRSI Exam"], ["v-history~1", "Video: AJJF and DZRSI"]], cards: ["dz:h-dzrsi", "dz:h-dzrrt-name", "dz:h-kata"] },
      { id: "lomi", t: "Lomi Lomi", ref: "6.5, 3.7", go: [["dzrsi", "DZRSI Exam"], ["v-history~2", "Video: Hawaii"]], cards: ["dz:h-lomi"] },
      { id: "okazaki", t: "Professor Henry S. Okazaki: his life, his martial art and his healing art", ref: "6.5-6.7", go: [["dzrsi", "DZRSI Exam"], ["v-history~2", "Video: Hawaii"]], cards: ["dz:h-born", "dz:h-hawaii", "dz:h-tanaka", "dz:h-1924", "dz:h-nikko", "dz:h-lua", "dz:h-kodenkan", "dz:h-danzan", "dz:h-ww2", "dz:h-fdr", "dz:h-baron", "dz:h-lightning", "dz:h-longlife", "dz:h-amma"] },
      { id: "china", t: "The major texts written in China", ref: "6.8", go: [["dzrsi", "DZRSI Exam"], ["v-history~3", "Video: China and Japan"]], cards: ["dz:h-neijing", "dz:h-iching", "dz:h-taoteching", "dz:h-shanghan"] },
      { id: "japan", t: "The Japanese medical arts, and what each is", ref: "6.9-6.10", go: [["dzrsi", "DZRSI Exam"], ["v-history~3", "Video: China and Japan"]], cards: ["dz:h-katsu", "dz:h-seigotsu", "dz:h-kamakura", "dz:h-701", "dz:h-anma", "dz:h-doin", "dz:h-ampuku", "dz:h-sakoku", "dz:h-shiatsu", "dz:h-kyo"] },
      { id: "west", t: "John Kellogg and Henrik Ling", ref: "6.11-6.12", go: [["dzrsi", "DZRSI Exam"], ["v-history~4", "Video: Europe and America"]], cards: ["dz:h-kellogg", "dz:h-ling", "dz:h-hippocrates"] },
    ],
  },
];

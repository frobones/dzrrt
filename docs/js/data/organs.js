/*
 * The Organs and systems reading page: the Anatomy exam's organs line (Handbook 4.54), the
 * systems list (4.9) and the Chuden worksheets that ask about systems, regions, bone structure
 * and the organs (4.63, 4.69, 4.71), answered from the Netter plates they name. Summarized in
 * our own words. Same fields as data/asian.js; review cards are keyed "or:" + id, and a
 * group or card marked gen is general anatomy, not from the course.
 */
window.Atlas = window.Atlas || {};

/* Each organ's body system (the "system" extra on the nodes of organs.glb): its name and its color on the 3D body. */
Atlas.ORGAN_SYSTEMS = {
  heart: { n: "Cardiovascular", color: 0xb3263a }, respiratory: { n: "Respiratory", color: 0xe3a2a0 },
  digestive: { n: "Digestive", color: 0xd29a5c }, urinary: { n: "Urinary", color: 0x9e4a3a },
  endocrine: { n: "Endocrine", color: 0x8f6bb3 }, lymphoid: { n: "Immune (lymphoid)", color: 0x7a3d6b },
  genital: { n: "Reproductive", color: 0xd98aa0 },
};

/*
 * The organs to find on the 3D body: sys, its system (also names a second one); where it sits, from
 * the plate or page in ref; sec, the section that covers it; parts, its pieces in organs.glb.
 */
Atlas.ORGAN_LIST = [
  { id: "heart", n: "Heart", sys: "heart", where: "In the middle of the chest, between the lungs, resting on the diaphragm.", ref: "Netter plate 5-3", sec: "heart",
    parts: ["Left atrium", "Right atrium", "Left ventricle", "Right ventricle"] },
  { id: "lungs", n: "Lungs", sys: "respiratory", where: "In the chest, one on each side of the heart.", ref: "Netter plate 5-3", sec: "breathing",
    parts: ["Superior lobe of left lung", "Inferior lobe of left lung", "Superior lobe of right lung", "Middle lobe of right lung", "Inferior lobe of right lung"] },
  { id: "trachea", n: "Trachea", sys: "respiratory", where: "In front of the esophagus, from below the larynx down into the chest, where it splits into the two main bronchi.", ref: "Netter plate 7-5", sec: "breathing", parts: ["Trachea"] },
  { id: "salivary", n: "Salivary glands", sys: "digestive", where: "Around the mouth: the parotid in front of the ear, the submandibular under the jaw and the sublingual under the tongue, on each side.", ref: "Netter plate 8-2", sec: "digestion",
    parts: ["Parotid gland.l", "Parotid gland.r", "(Accessory parotid gland).l", "(Accessory parotid gland).r", "Submandibular gland.l", "Submandibular gland.r", "Sublingual gland.l", "Sublingual gland.r"] },
  { id: "esophagus", n: "Esophagus", sys: "digestive", where: "Behind the trachea and the heart, from the pharynx (throat) down to the stomach.", ref: "Netter plates 5-3, 7-5, 8-1", sec: "digestion", parts: ["Oesophagus"] },
  { id: "stomach", n: "Stomach", sys: "digestive", where: "Upper left of the abdomen, in front of the pancreas.", ref: "Netter plates 8-1, 8-10", sec: "digestion", parts: ["Stomach"] },
  { id: "liver", n: "Liver", sys: "digestive", where: "Upper right of the abdomen, under the ribs and the diaphragm.", ref: "Netter plates 8-1, 8-9", sec: "glands", parts: ["Liver"] },
  { id: "gallbladder", n: "Gallbladder", sys: "digestive", where: "Upper right of the abdomen, under the liver.", ref: "Netter plates 8-1, 8-9", sec: "glands", parts: ["Gallbladder"] },
  { id: "pancreas", n: "Pancreas", sys: "digestive", also: "endocrine", where: "Behind the stomach, its head in the curve of the duodenum and its tail touching the spleen.", ref: "Handbook 4.71; Netter plate 8-10", sec: "glands", parts: ["Pancreas"] },
  { id: "smallint", n: "Small intestine", sys: "digestive", where: "Coiled in the middle and lower abdomen, inside the frame the large intestine makes. Its first part, the duodenum, curves around the head of the pancreas.", ref: "Netter plates 8-1, 8-10", sec: "digestion", parts: ["Duodenum", "Jejunum", "Ileum"] },
  { id: "largeint", n: "Large intestine", sys: "digestive", where: "Around the small intestine: up the right side, across, down the left side, then to the rectum in the pelvis.", ref: "Netter plate 8-1", sec: "digestion",
    parts: ["Cecum", "Vermiform appendix", "Ascending colon", "Transverse colon", "Descending colon", "Sigmoid colon", "Rectum"] },
  { id: "kidneys", n: "Kidneys", sys: "urinary", where: "High on the back wall of the abdomen, one on each side, in front of the deep back muscles.", ref: "Netter plate 9-1", sec: "urinary", parts: ["Kidney.l", "Kidney.r"] },
  { id: "ureters", n: "Ureters", sys: "urinary", where: "From each kidney down to the bladder, along the back of the abdomen.", ref: "Netter plate 9-1", sec: "urinary", parts: ["Ureter.l", "Ureter.r"] },
  { id: "bladder", n: "Urinary bladder", sys: "urinary", where: "In the front of the pelvis, behind the pubic symphysis.", ref: "Netter plates 9-1, 9-5", sec: "urinary", parts: ["Urinary bladder"] },
  { id: "urethra", n: "Urethra", sys: "urinary", where: "From the bottom of the bladder to the outside; in the male it passes through the prostate.", ref: "Netter plate 9-5", sec: "urinary", parts: ["Urethra"] },
  { id: "pituitary", n: "Pituitary gland", sys: "endocrine", where: "In the head, in a saddle of the sphenoid bone, hanging from the hypothalamus.", ref: "Netter plate 11-2", sec: "endocrine", parts: ["Adenohypophysis", "Neurohypophysis"] },
  { id: "thyroid", n: "Thyroid gland", sys: "endocrine", where: "In the front of the neck, over the trachea, just below the larynx.", ref: "Netter plate 11-4", sec: "endocrine", parts: ["Thyroid gland"] },
  { id: "adrenals", n: "Adrenal glands", sys: "endocrine", where: "On top of each kidney, under the diaphragm.", ref: "Netter plate 11-5", sec: "endocrine", parts: ["Suprarenal gland.l", "Suprarenal gland.r"] },
  { id: "thymus", n: "Thymus", sys: "lymphoid", also: "endocrine", where: "In the upper chest, over the top of the heart. It is large in babies and shrinks after puberty.", ref: "Handbook 4.9; Netter plates 5-3, 6-4, 11-1", sec: "systems", parts: ["Left lobe of thymus", "Right lobe of thymus"] },
  { id: "spleen", n: "Spleen", sys: "lymphoid", where: "Upper left of the abdomen, behind and to the side of the stomach, under the lower ribs.", ref: "Handbook 4.9; Netter plate 6-5", sec: "glands", parts: ["Spleen"] },
  { id: "prostate", n: "Prostate", sys: "genital", where: "Around the urethra, where it leaves the bladder.", ref: "Handbook 4.63; Netter plate 10-6", sec: "regions", parts: ["Prostate"] },
  { id: "testes", n: "Testes", sys: "genital", where: "In the scrotum, outside the abdominopelvic cavity.", ref: "Handbook 4.63; Netter plate 10-6", sec: "regions", parts: ["Testis.l", "Testis.r", "Epididymis.l", "Epididymis.r"] },
];

Atlas.ORGANS = {
  t: "Organs and systems",
  ref: "Handbook 4.9, 4.54, 4.62-4.71",
  lead: "For the organs, the exam asks each one's name, where it sits and which system it belongs to. The Chuden worksheets add the body's systems, three regions, how a long bone is built, and the heart, vessels, gut and urinary tract. Test yourself on it in the study guide.",
  sections: [
    {
      id: "where", t: "Where the organs sit", ref: "4.54, 4.63; Netter chapters 5 to 11",
      lead: "The exam asks three things about each major organ: its name, where it sits and its system.",
      groups: [{ show: "table", cols: ["Organ", "Where it sits", "System"], items: Atlas.ORGAN_LIST.map((o) =>
        [o.n, o.where, [o.sys, o.also].filter(Boolean).map((k) => Atlas.ORGAN_SYSTEMS[k].n).join("; also ")]) }],
      cards: [
        { id: "where-heart", q: "Where is the heart, and which system is it part of?", a: "In the middle of the chest, between the lungs, resting on the diaphragm. Cardiovascular.", x: ["In the right side of the chest, beside the lungs, above the collarbone. Lymphatic.", "In the upper abdomen, under the diaphragm, in front of the liver. Cardiovascular.", "At the back of the chest, behind the esophagus, against the spine. Respiratory."] },
        { id: "where-stomach", q: "Where is the stomach, and which system is it part of?", a: "In the upper left of the abdomen, in front of the pancreas. Digestive.", x: ["In the upper right of the abdomen, behind the liver. Digestive.", "In the lower left of the abdomen, behind the bladder. Urinary.", "In the middle of the chest, in front of the trachea. Endocrine."] },
        { id: "where-trachea", q: "Which lies in front, the trachea or the esophagus, and which system is each part of?", a: "The trachea (respiratory) lies in front of the esophagus (digestive).", x: ["The esophagus (digestive) lies in front of the trachea (respiratory).", "The trachea (digestive) lies in front of the esophagus (respiratory).", "They lie side by side: trachea left (endocrine), esophagus right (digestive)."] },
        { id: "where-largeint", q: "How does the large intestine run through the abdomen?", a: "Up the right side, across, down the left side, then to the rectum.", x: ["Up the left side, across, down the right side, then to the rectum.", "Down the right side, across, up the left side, then to the stomach.", "Down the middle, then around the bladder, and then to the rectum."] },
        { id: "where-thymus", q: "Where are the thymus and the pituitary gland?", a: "The thymus is in the upper chest, over the top of the heart; the pituitary is in the head, in the sphenoid bone.", x: ["The thymus is in the neck, in front of the trachea; the pituitary is in the chest, behind the sternum.", "The thymus is in the upper abdomen, on top of the kidneys; the pituitary is in the neck, below the larynx.", "The thymus is in the head, above the sphenoid bone; the pituitary is in the abdomen, behind the stomach."] },
      ],
      watch: ["v-organs", "Video: The organs"], see: [["organ-all", "Find them on the 3D body"]],
      note: "The 3D body is male, so it has no uterus or ovaries. The Regions section says where they sit.",
    },
    {
      id: "systems", t: "The 12 systems of the body", ref: "4.9, 4.63",
      lead: "The handbook names twelve systems and what each contains.",
      groups: [
        { show: "tiles", wide: true, items: [
          "Skeletal: the bones, with the periosteum that covers them and the ligaments that join them.",
          "Muscular: skeletal, cardiac and smooth muscle.",
          "Cardiovascular (circulatory): the heart, arteries, capillaries and veins.",
          "Lymphatic: vessels that help the veins bring tissue fluid back.",
          "Nervous: the central nervous system (brain and spinal cord) and the peripheral nerves.",
          "Endocrine: glands that release hormones into the tissue fluid and blood.",
          "Integument: the skin and its glands, with sensory receptors, vessels and immune cells.",
          "Respiratory: the upper tract runs from the nose to the larynx; the lower from the trachea to the lungs.",
          "Digestive: breaking down, digesting and absorbing food, and getting rid of what is left.",
          "Urinary: two kidneys, two ureters, the urinary bladder and the urethra.",
          "Immune (lymphoid): the organs of defense, the thymus, bone marrow, spleen, lymph nodes and tonsils; it also clears damaged or abnormal cells.",
          "Reproductive: not taught in this course, but know where the prostate, testes, uterus and ovaries are.",
        ] },
      ],
      cards: [
        { id: "systems-twelve", q: "Name the 12 systems of the body.", a: "Skeletal, muscular, cardiovascular, lymphatic, nervous, endocrine, integument, respiratory, digestive, urinary, immune (lymphoid) and reproductive.", x: ["Skeletal, muscular, cardiovascular, nervous, endocrine, integument, respiratory, digestive, urinary, reproductive, sensory and connective.","Skeletal, articular, muscular, cardiovascular, nervous, sensory, endocrine, respiratory, digestive, excretory, adipose and reproductive.","Skeletal, muscular, cardiovascular, lymphatic, nervous, vestibular, integument, respiratory, hepatic, urinary, visual and reproductive."] },
        { id: "systems-urinary", q: "What are the main structures of the urinary system?", a: "Two kidneys, two ureters, the urinary bladder and the urethra.", x: ["Two kidneys, two adrenal glands, the gallbladder and the urethra.","Two kidneys, the liver, the urinary bladder and the rectum.","Two kidneys, two ureters, the spleen and the prostate gland."] },
        { id: "systems-immune", q: "Which organs make up the immune (lymphoid) system?", a: "The thymus, bone marrow, spleen, lymph nodes and tonsils.", x: ["The thyroid, pancreas, liver, adrenal glands and kidneys.","The pituitary, thyroid, gallbladder, pancreas and liver.","The liver, kidneys, gallbladder, stomach and the lungs."] },
        { id: "systems-resp", q: "Where does the upper respiratory tract end and the lower begin?", a: "The upper runs from the nose to the larynx; the lower from the trachea to the lungs.", x: ["The upper runs from the nose to the pharynx; the lower from the larynx to the lungs.","The upper runs from the nose to the trachea; the lower from the bronchi to the lungs.","The upper runs from the nose to the sinuses; the lower from the pharynx to the lungs."] },
        { id: "systems-skeletal", q: "Besides the bones, what two structures belong to the skeletal system?", a: "The periosteum, which covers the bones, and the ligaments, which join them.", x: ["The tendons, which pull on the bones, and the fascia, which wraps them.","The bursae, which cushion the joints, and the nerves, which supply them.","The muscles, which move the bones, and the tendons, which join them to bone."] },
        { id: "systems-cardio", q: "What makes up the cardiovascular system?", a: "The heart, arteries, capillaries and veins.", x: ["The heart, lungs, lymph nodes and spleen.","The heart, lungs, trachea and bronchi.","The lymph vessels, lymph nodes and thymus."] },
      ],
      watch: ["v-organs~1", "Video: The body's systems"],
    },
    {
      id: "muscletissue", t: "The three kinds of muscle", ref: "4.9; 4.4",
      lead: "The muscular system holds three kinds of muscle tissue.",
      groups: [
        { show: "tiles", items: [
          "Skeletal muscle: the muscles that move the bones, under voluntary control. It is the striated (striped) kind.",
          "Cardiac muscle: the wall of the heart.",
          "Smooth muscle: in the walls of the hollow organs (the viscera) and of the blood vessels.",
        ] },
        { h: "Voluntary or not", gen: true, items: ["Skeletal muscle moves when you choose; cardiac and smooth muscle work on their own. Cardiac muscle is striated too."] },
      ],
      cards: [
        { id: "muscletissue-three", q: "Name the three kinds of muscle tissue.", a: "Skeletal, cardiac and smooth.", x: ["Skeletal, voluntary and visceral.","Skeletal, tendinous and fascial.","Cardiac, smooth and connective."] },
        { id: "muscletissue-smooth", q: "Where is smooth muscle found?", a: "In the walls of the hollow organs (the viscera) and of the blood vessels.", x: ["In the wall of the heart and around the openings of the major vessels.","In the muscles that move the bones, under voluntary control.","In the tendons and ligaments that cross the major limb joints."] },
        { id: "muscletissue-striated", q: "Which kind of muscle is \"striated\" muscle?", a: "Skeletal muscle (cardiac muscle is striated too).", x: ["Smooth muscle (found in the blood vessel walls).","Visceral muscle (found in the walls of the gut).","Tendon tissue (the fibrous ends of a muscle)."] },
      ],
      note: "The Shoden study guide (4.4) lists the three types as skeletal, striated and cardiac. Striated is another name for skeletal muscle and smooth muscle is missing; the systems list at 4.9 gives the right three.",
    },
    {
      id: "regions", t: "Regions and the reproductive organs", ref: "4.63; Netter plates 1-1, 10-1, 10-6",
      lead: "The worksheet asks where three regions are and where four reproductive organs sit.",
      groups: [
        { show: "tiles", wide: true, h: "Regions", items: [
          "Axillary: the axilla, or armpit.",
          "Popliteal: the hollow at the back of the knee.",
          "Inguinal: the groin.",
        ] },
        { show: "tiles", wide: true, h: "Reproductive organs", items: [
          "Prostate: a walnut-sized gland around the urethra where it leaves the urinary bladder.",
          "Testes: in the scrotum, outside the abdominopelvic cavity.",
          "Uterus: in the female pelvis, between the bladder in front and the rectum behind.",
          "Ovaries: one on each side, hung between the side wall of the pelvis and the uterus.",
        ] },
      ],
      cards: [
        { id: "regions-three", q: "Where are the axillary, popliteal and inguinal regions?", a: "Axillary: the armpit. Popliteal: the back of the knee. Inguinal: the groin.", x: ["Axillary: the groin. Popliteal: the front of the elbow. Inguinal: the armpit.","Axillary: the back of the knee. Popliteal: the groin. Inguinal: the armpit.","Axillary: the side of the neck. Popliteal: the calf. Inguinal: the navel."] },
        { id: "regions-prostate", q: "Where does the prostate sit?", a: "Around the urethra, where it leaves the urinary bladder.", x: ["In the male pelvis, just above the urinary bladder, beside the ends of the ureters.","In the scrotum, just below the testes, around the end of the urethra.","In the lower abdomen, just behind the rectum, against the sacrum and coccyx."] },
        { id: "regions-testes", q: "Where are the testes?", a: "In the scrotum, outside the abdominopelvic cavity.", x: ["In the pelvis, just below the bladder.","In the abdomen, beside the kidneys.","In the groin, inside the inguinal canal."] },
        { id: "regions-uterus", q: "Where are the uterus and the ovaries?", a: "The uterus is in the pelvis between the bladder and the rectum; an ovary hangs on each side, between it and the pelvic wall.", x: ["The uterus is in the pelvis in front of the bladder; an ovary lies just behind the rectum.","The uterus is in the abdomen above the navel; the ovaries lie below the kidneys.","The uterus is in the pelvis behind the rectum; both ovaries lie in front of the bladder."] },
      ],
    },
    {
      id: "bone", t: "How a long bone is built", ref: "4.62-4.63; Netter plates 2-1, 1-6, 1-7, 2-15",
      fig: "longbone",
      lead: "Bone is living tissue with a set structure.",
      groups: [
        { fold: true, items: [
          "Bone is a specialized, mineralized connective tissue.",
          "Epiphysis: each end of a long bone, covered with articular cartilage where it forms a joint.",
          "Diaphysis: the shaft between the ends, around the marrow cavity.",
          "Periosteum: a tough fibrous sheath around the shaft. It does not cover the articular surfaces.",
          "Compact bone forms the dense outer wall; spongy (trabecular) bone fills the ends.",
        ] },
        { h: "Where the connective tissues are", items: [
          "Tendons and ligaments are dense connective tissue: many fibers and few cells.",
          "Fibrocartilage is tough, fibrous cartilage that cushions and steadies joints: the intervertebral discs, the menisci of the knee and the pubic symphysis.",
        ] },
        { h: "Tendons and ligaments", gen: true, items: ["Ligaments join bone to bone, across joints. Tendons join muscle to bone."] },
      ],
      cards: [
        { id: "bone-tissue", q: "Bone is a specialized form of what tissue?", a: "Connective tissue (mineralized).", x: ["Epithelial tissue (hardened).","Muscle tissue (calcified).","Nervous tissue (mineralized)."] },
        { id: "bone-epiphysis", q: "Where is the epiphysis, and what covers it?", a: "At each end of a long bone; articular cartilage covers it where it forms a joint.", x: ["Along the shaft of a long bone; periosteum covers it along its whole length.","In the middle of a long bone; a fibrous sheath of fascia covers it all round.","At each end of a long bone; periosteum covers it, including the joint surfaces."] },
        { id: "bone-diaphysis", q: "What is the diaphysis?", a: "The shaft of a long bone.", x: ["The end of a long bone.","The marrow inside a bone.","The joint surface of a bone."] },
        { id: "bone-periosteum", q: "What is the periosteum, and where is it not found?", a: "A tough fibrous sheath around the shaft of a bone. It isn't found on the articular (joint) surfaces.", x: ["A smooth layer of cartilage at the ends of a bone. It isn't found along the shaft (diaphysis).","A soft lining of the marrow cavity of a bone. It isn't found at the ends (the epiphyses).","A tough fibrous sheath around the whole bone. It covers the articular (joint) surfaces too."] },
        { id: "bone-fibro", q: "Where is fibrocartilage found?", a: "In the intervertebral discs, the menisci of the knee and the pubic symphysis.", x: ["On the ends of the long bones at the hip, shoulder and elbow joints.","In the outer ear, the tip of the nose and the epiglottis of the throat.","In the skull sutures, the growth plates and the interosseous membrane."] },
      ],
      watch: ["v-bones~0", "Video: What the exam asks"],
      see: [["anatomy", "Anatomy: bones and joints"]],
      note: "Netter names the discs and menisci as fibrocartilage (plate 1-7) and the pubic symphysis disc (plate 2-15).",
    },
    {
      id: "skeleton", t: "The skeleton and its joints", ref: "4.54; Netter plates 1-7, 1-8, 1-9",
      lead: "The exam focuses on bones, muscles, joints and organs. Netter divides the skeleton in two and sorts joints by what holds the bones together.",
      groups: [
        { show: "tiles", wide: true, h: "Two parts of the skeleton", items: [
          "Axial: the skull, the vertebral column, the ribs and the sternum, the body's central axis (80 bones).",
          "Appendicular: the limbs with the shoulder (pectoral) and pelvic girdles that attach them to the axial skeleton (134 bones).",
        ] },
        { show: "tiles", wide: true, h: "Three kinds of joint", items: [
          "Fibrous: bones held by fibrous tissue, with little or no movement, such as the skull sutures and the interosseous membrane of the forearm.",
          "Cartilaginous: bones held by cartilage, such as the growth plates and the intervertebral discs.",
          "Synovial: the commonest kind; a capsule around a cavity of synovial fluid, with articular cartilage on the bone ends. Most movement, and most easily injured.",
        ] },
        { show: "tiles", wide: true, h: "Six kinds of synovial joint", items: [
          "Hinge: flexion and extension in one plane, like the elbow.",
          "Pivot: rotation, like the atlas turning on the axis to shake the head no.",
          "Saddle: two planes plus circumduction, like the base of the thumb.",
          "Condyloid (ellipsoid): two planes plus circumduction, like the knuckles.",
          "Plane (gliding): sliding, like the acromioclavicular joint.",
          "Ball-and-socket: every direction, rotation included, like the hip and shoulder.",
        ] },
        { h: "Bursae", items: [
          "A bursa is a small sac of synovial fluid that cushions a tendon where it slides over bone. Bursitis is its inflammation.",
        ] },
      ],
      cards: [
        { id: "skeleton-two", q: "What are the axial and appendicular skeletons?", a: "Axial: the skull, vertebral column, ribs and sternum. Appendicular: the limbs with the shoulder and pelvic girdles.", x: ["Axial: the skull, vertebral column and pelvic girdle. Appendicular: the limbs, ribs, sternum and shoulder girdles.","Axial: the limbs with the shoulder and pelvic girdles. Appendicular: the skull, vertebral column, ribs and sternum.","Axial: the vertebral column and the limbs. Appendicular: the skull, ribs, sternum and the shoulder girdle."] },
        { id: "skeleton-joints", q: "Name the three kinds of joint, with an example of each.", a: "Fibrous (skull sutures), cartilaginous (intervertebral discs) and synovial (the elbow, hip and most limb joints).", x: ["Fibrous (the elbow and hip), cartilaginous (skull sutures) and synovial (intervertebral discs and most of the spine).","Hinge (the elbow), pivot (atlas on axis) and ball-and-socket (the hip, shoulder and most other limb joints).","Bony (skull sutures), muscular (the rotator cuff) and ligamentous (the knee, ankle and most limb joints)."] },
        { id: "skeleton-synovial", q: "What makes a joint synovial?", a: "A capsule around a cavity of synovial fluid, with articular cartilage covering the bone ends.", x: ["A pad of fibrocartilage between the bones, with no cavity and only slight movement allowed.","Fibrous tissue binding the bone ends tightly together, with little or no movement between them.","A bursa of synovial fluid outside the joint, where a tendon slides over the bone end."] },
        { id: "skeleton-types", q: "Name the six kinds of synovial joint.", a: "Hinge, pivot, saddle, condyloid (ellipsoid), plane (gliding) and ball-and-socket.", x: ["Hinge, pivot, suture, condyloid (ellipsoid), symphysis and ball-and-socket.","Fibrous, cartilaginous, saddle, hinge (ginglymus), pivot and ball-and-socket.","Hinge, pivot, saddle, gomphosis (peg), syndesmosis and ball-and-socket."] },
        { id: "skeleton-examples", q: "Give a joint that is a hinge, a pivot, a saddle and a ball-and-socket.", a: "Hinge: the elbow. Pivot: atlas on axis. Saddle: base of the thumb. Ball-and-socket: the hip or shoulder.", x: ["Hinge: the shoulder. Pivot: the knuckles. Saddle: the hip. Ball-and-socket: atlas on axis.","Hinge: atlas on axis. Pivot: base of the thumb. Saddle: the hip. Ball-and-socket: the elbow.","Hinge: base of the thumb. Pivot: the hip. Saddle: the elbow. Ball-and-socket: the knuckles."] },
        { id: "skeleton-bursa", q: "What is a bursa?", a: "A small sac of synovial fluid that cushions a tendon where it slides over bone.", x: ["A band of fibrous tissue that joins one bone to another across a joint.","A pad of fibrocartilage that cushions the bones inside the knee joint.","A tough fibrous sheath that covers the shaft of a long bone."] },
      ],
      see: [["anatomy", "Anatomy: bones and joints"]],
    },
    {
      id: "heart", t: "The heart", ref: "4.69; Netter plates 5-2, 5-4",
      fig: "heart",
      lead: "A four-chambered pump in the chest, between the lungs, driving two loops.",
      groups: [
        { fold: true, h: "Two circuits", items: [
          "Pulmonary circuit: from the right side of the heart to the lungs, where the blood picks up oxygen, and back to the left side.",
          "Systemic circuit: from the left side of the heart out to all the body's tissues, and back to the right side.",
          "Arteries carry blood away from the heart; veins bring it back. The heart pumps oxygenated blood into the aorta and receives blood from the venae cavae and the pulmonary veins.",
        ] },
        { h: "Chambers and valves", items: [
          "Two atria receive blood; two ventricles pump it out.",
          "Between each atrium and its ventricle: the tricuspid valve on the right, the mitral valve on the left.",
          "Where blood leaves the ventricles: the pulmonary valve (right ventricle to pulmonary trunk) and the aortic valve (left ventricle to aorta). These are the semilunar valves.",
        ] },
      ],
      cards: [
        { id: "heart-pulm", q: "What does the pulmonary circuit do?", a: "Carries deoxygenated blood from the right side of the heart to the lungs, and freshly oxygenated blood back to the left side.", x: ["Carries oxygenated blood from the left side of the heart to the lungs, and deoxygenated blood back to the right side.","Carries oxygenated blood from the left side of the heart to the body's tissues, and returns used blood to the right side.","Supplies the heart muscle itself with oxygenated blood, and drains it back into the right atrium."] },
        { id: "heart-sys", q: "What does the systemic circuit do?", a: "Carries oxygenated blood from the left side of the heart to the body's tissues and returns deoxygenated blood to the right side.", x: ["Carries deoxygenated blood from the right side of the heart to the lungs and returns oxygenated blood to the left side.","Carries oxygenated blood from the right side of the heart to the body's tissues and returns deoxygenated blood to the left side.","Carries tissue fluid from the body's tissues back toward the veins and returns it to the heart through the lymph nodes."] },
        { id: "heart-mitral", q: "Which valve lies between the left atrium and the left ventricle?", a: "The mitral valve.", x: ["The tricuspid valve.","The pulmonary valve.","The aortic valve."] },
        { id: "heart-tricuspid", q: "Which valve lies between the right atrium and the right ventricle?", a: "The tricuspid valve.", x: ["The mitral valve.","The aortic valve.","The pulmonary valve."] },
        { id: "heart-aortic", q: "Which valve lets blood out into the aorta?", a: "The aortic (semilunar) valve, between the left ventricle and the aorta.", x: ["The mitral (bicuspid) valve, between the left atrium and the left ventricle.","The pulmonary (semilunar) valve, between the right ventricle and the aorta.","The tricuspid valve, between the right atrium and the right ventricle."] },
        { id: "heart-arteries", q: "Arteries carry blood ___ the heart; veins carry it ___.", a: "Away from; back to.", x: ["Back to; away from.","Into; away from.","Around; through."] },
      ],
      watch: ["v-organs~3", "Video: Heart and vessels"],
      note: "The worksheet (4.69) asks for the valve \"between the left atrium and the aorta\". The aorta leaves the left ventricle, so the answer is the aortic valve, between the left ventricle and the aorta.",
    },
    {
      id: "vessels", t: "Vessels and pulse points", ref: "4.69; Netter plates 5-7, 5-12, 5-13, 5-21",
      fig: "bloodflow",
      lead: "Arteries branch to capillaries, which drain to veins.",
      groups: [
        { h: "Capillaries", items: [
          "Networks of extremely thin vessels, only a lining layer thick, where gases and nutrients pass between blood and tissue.",
          "They receive oxygenated blood from small arterioles and drain into small venules.",
        ] },
        { show: "tiles", wide: true, h: "Pulse points of the head and neck", gen: true, items: [
          "Carotid: in the neck, beside the windpipe in front of the sternocleidomastoid. Press lightly and on one side only.",
          "Superficial temporal: just in front of the ear.",
          "Facial: where the artery crosses the lower edge of the jaw, in front of the masseter.",
        ] },
        { show: "tiles", wide: true, h: "Pulse points of the upper limb", items: [
          "Brachial: inside the upper arm, pressing the artery against the humerus.",
          "Cubital: in the front of the elbow, inside the biceps tendon.",
          "Radial: at the wrist on the thumb side, the usual place to take a pulse.",
          "Ulnar: at the wrist on the little-finger side.",
        ] },
        { show: "tiles", wide: true, h: "Pulse points of the lower limb", items: [
          "Femoral: in the groin just below the inguinal ligament.",
          "Popliteal: behind the knee.",
          "Posterior tibial: just above and behind the inner ankle (medial malleolus).",
          "Dorsalis pedis: on top of the foot, the pulse farthest from the heart.",
        ] },
        { h: "Veins of the legs", items: [
          "Limb veins have valves that stop blood flowing back; leg muscles squeeze the blood upward. Weakened valves let veins swell into varicose veins.",
          "Pain in the leg, sometimes with redness and swelling, could mean a clot in a deep leg vein (deep venous thrombosis). The handbook says to send a pregnant client with these signs to their medical provider (2.33), and not to rub a limb with phlebitis (2.17).",
        ] },
      ],
      cards: [
        { id: "vessels-cap", q: "What do capillaries do, and what feeds and drains them?", a: "They let gases and nutrients pass between blood and tissue. Arterioles feed them; venules drain them.", x: ["They carry blood away from the heart under high pressure. Venules feed them; arterioles drain them.","They return tissue fluid to the veins through the lymph nodes. Lymph vessels feed them; veins drain them.","They store blood and release it when the heart beats faster. The aorta feeds them; the venae cavae drain them."] },
        { id: "vessels-head", gen: true, q: "Name the pulse points of the head and neck.", a: "Carotid (side of the neck), superficial temporal (in front of the ear) and facial (lower edge of the jaw).", x: ["Radial (thumb side of the wrist), brachial (inside the upper arm) and ulnar (little-finger side of the wrist).","Femoral (in the groin), popliteal (behind the knee) and dorsalis pedis (on the top of the foot).","Aortic (behind the breastbone), coronary (on the surface of the heart) and cubital (front of the elbow)."] },
        { id: "vessels-upper", q: "Name the pulse points of the upper limb.", a: "Brachial, cubital (at the elbow), radial and ulnar.", x: ["Femoral, popliteal (at the knee), tibial and pedal.","Carotid, temporal (at the ear), facial and occipital.","Aortic, carotid (at the neck), temporal and facial."] },
        { id: "vessels-lower", q: "Name the pulse points of the lower limb.", a: "Femoral, popliteal, posterior tibial and dorsalis pedis.", x: ["Brachial, cubital (at the elbow), radial and ulnar.","Carotid, superficial temporal, facial and subclavian.","Iliac, saphenous, fibular and plantar digital."] },
        { id: "vessels-distal", q: "Which pulse is the farthest from the heart?", a: "The dorsalis pedis, on top of the foot.", x: ["The posterior tibial, behind the ankle.","The radial, on the thumb side of the wrist.","The popliteal, at the back of the knee."] },
        { id: "vessels-dvt", q: "What are the signs of a clot in a deep leg vein, and what do you do?", a: "Pain in the leg, sometimes with redness and swelling. Don't work the limb; refer the client to their medical provider.", x: ["Coldness, pallor and numbness, often with cramp. Work the limb firmly; it will move the clot along.","Bruising and itching, often with a rash. Massage above the clot; the pressure helps break it up.","Stiffness and a dull ache, often after rest. Stretch the calf gently; then work the limb as usual."] },
        { id: "vessels-valves", q: "What helps blood in the leg veins flow back to the heart?", a: "Valves in the veins, and the squeeze of the leg muscles.", x: ["The pumping of the arteries, and the pull of gravity.","Valves in the arteries, and the stretch of the vein walls.","Pressure from the lymph vessels, and the pull of gravity."] },
      ],
      watch: ["v-organs~3", "Video: Heart and vessels"],
      note: "The worksheet (4.69) heads one pulse question \"Arteries of Head & Neck\"; in the 3rd edition, plate 5-12 is the arteries of the upper limb, so the site answers with the arm's pulse points, and adds the head and neck pulses from general anatomy.",
    },
    {
      id: "breathing", t: "The respiratory tract", ref: "4.9, 4.66; Netter plates 3-14, 7-1",
      fig: "airway",
      lead: "Air from the nose to the air sacs.",
      groups: [
        { fold: true, items: [
          "Air passes the nose and sinuses, pharynx, larynx and trachea, then the bronchi branch down to the alveoli, tiny air sacs in the lungs.",
          "The system filters, warms and moistens the air, swaps oxygen and carbon dioxide with the blood, and helps with the voice and smell.",
        ] },
        { h: "The diaphragm", items: [
          "The main muscle of breathing in. It domes up almost to the level of the 8th thoracic vertebra, and contracting pulls its central tendon down, which enlarges the chest.",
        ] },
        { h: "Openings in the diaphragm", gen: true, items: [
          "Three large structures pass through it: the inferior vena cava (about T8), the esophagus (about T10) and the aorta (about T12).",
        ] },
      ],
      cards: [
        { id: "breathing-path", q: "Trace the air from the nose to the lungs.", a: "Nose and sinuses, pharynx, larynx, trachea, bronchi, then the alveoli in the lungs.", x: ["Nose and sinuses, larynx, pharynx, bronchi, trachea, then the alveoli in the lungs.","Nose and sinuses, esophagus, larynx, trachea, bronchi, then the alveoli in the lungs.","Nose and sinuses, trachea, pharynx, alveoli, larynx, then the bronchi in the lungs."] },
        { id: "breathing-diaphragm", q: "How high does the diaphragm rise?", a: "Almost to the level of the 8th thoracic vertebral body.", x: ["Almost to the level of the 12th thoracic vertebral body.","Almost to the level of the 2nd lumbar vertebral body.","Almost to the level of the 4th thoracic vertebral body."] },
        { id: "breathing-openings", gen: true, q: "Which three structures pass through openings in the diaphragm?", a: "The inferior vena cava, the esophagus and the aorta.", x: ["The superior vena cava, the trachea and the aorta.","The inferior vena cava, the trachea and the spinal cord.","The pulmonary trunk, the esophagus and the trachea."] },
        { id: "breathing-alveoli", q: "What are the alveoli?", a: "Tiny air sacs in the lungs, where oxygen and carbon dioxide pass to and from the blood.", x: ["Small tubes in the lungs, which carry air from the trachea into each of the lobes.","Tiny blood vessels in the lungs, where nutrients pass between blood and tissue.","Thin folds in the larynx, which vibrate as air passes to make the sounds of the voice."] },
      ],
      watch: ["v-organs~4", "Video: Respiratory"],
    },
    {
      id: "digestion", t: "The digestive tract", ref: "4.71; Netter plate 8-1",
      fig: "gut",
      lead: "A tube about 25 feet long, from the mouth to the anal canal.",
      groups: [
        { fold: true, h: "In order", items: [
          "Mouth (oral cavity), pharynx, esophagus, stomach, small intestine, large intestine.",
          "The small intestine has three parts: duodenum, jejunum and ileum.",
          "The large intestine: cecum, ascending, transverse, descending and sigmoid colon, rectum and anal canal.",
        ] },
        { fold: true, h: "The glands that join it", items: ["The salivary glands, the liver, the gallbladder and the pancreas."] },
      ],
      cards: [
        { id: "digestion-order", q: "List the main parts of the digestive tract in the order food passes.", a: "Mouth, pharynx, esophagus, stomach, small intestine, large intestine.", x: ["Mouth, esophagus, pharynx, stomach, large intestine, small intestine.","Mouth, pharynx, larynx, stomach, small intestine, large intestine.","Mouth, pharynx, esophagus, small intestine, stomach, large intestine."] },
        { id: "digestion-small", q: "Name the three parts of the small intestine.", a: "Duodenum, jejunum and ileum.", x: ["Cecum, colon and rectum.","Duodenum, cecum and colon.","Pylorus, jejunum and cecum."] },
        { id: "digestion-large", q: "Name the parts of the large intestine in order.", a: "Cecum, ascending colon, transverse colon, descending colon, sigmoid colon, rectum and anal canal.", x: ["Ileum, ascending colon, transverse colon, descending colon, sigmoid colon, rectum and anal canal.","Cecum, descending colon, transverse colon, ascending colon, sigmoid colon, rectum and anal canal.","Cecum, ascending colon, sigmoid colon, transverse colon, descending colon, rectum and anal canal."] },
      ],
      watch: ["v-organs~5", "Video: Digestive"],
    },
    {
      id: "glands", t: "Liver, gallbladder, pancreas and spleen", ref: "4.71; Netter plates 6-5, 8-9, 8-10",
      lead: "The large organs of the upper abdomen.",
      groups: [
        { show: "tiles", wide: true, items: [
          "Liver: high on the right under the ribs; the largest solid organ (and largest gland) in the body. It stores, processes, detoxifies or discards what the blood brings from the gut.",
          "Gallbladder: under the liver; stores and concentrates bile, which helps digest fat.",
          "Pancreas: behind the stomach. It is both exocrine (digestive enzymes for proteins, starches and fats) and endocrine (hormones), so it belongs to two systems.",
          "Spleen: on the left behind the stomach, under the lower ribs; part of the lymphatic and immune systems.",
        ] },
      ],
      cards: [
        { id: "glands-liver", q: "What is the largest solid organ in the body, and where is it?", a: "The liver, high on the right side of the abdomen, under the ribs.", x: ["The spleen, high on the left side of the abdomen, under the ribs.","The pancreas, deep in the abdomen, behind the stomach.","The kidney, high on the back wall of the abdomen."] },
        { id: "glands-pancreas", q: "The pancreas is both an ___ and an ___ organ. What does it lie behind?", a: "Exocrine and endocrine. It lies behind (posterior to) the stomach.", x: ["Exocrine and lymphatic. It lies behind (posterior to) the liver.","Endocrine and immune. It lies in front of (anterior to) the stomach.","Exocrine and urinary. It lies on top of (superior to) the kidney."] },
        { id: "glands-enzymes", q: "What does the pancreas secrete for digestion?", a: "Enzymes that digest proteins, starches and fats.", x: ["Bile, which breaks fat into small droplets.","Hydrochloric acid, which digests protein only.","Insulin, which digests the starches in food."] },
        { id: "glands-gall", q: "What does the gallbladder do?", a: "Stores and concentrates bile, which helps digest fat.", x: ["Makes enzymes that digest proteins, starches and fats.","Stores and concentrates urine, which carries out waste.","Filters the blood and makes urine from what is left."] },
        { id: "glands-spleen", q: "Where is the spleen, and which system is it part of?", a: "On the left, behind the stomach under the lower ribs. It is part of the lymphatic and immune systems.", x: ["On the right, under the liver at the lower ribs. It is part of the digestive and endocrine systems.","On the left, behind the stomach under the lower ribs. It is part of the digestive and urinary systems.","In the pelvis, just above the urinary bladder. It is part of the endocrine and reproductive systems."] },
      ],
      watch: ["v-organs~5", "Video: Digestive"],
    },
    {
      id: "urinary", t: "The urinary tract", ref: "4.71; Netter plates 9-1, 9-2",
      fig: "urinary",
      lead: "Kidneys, ureters, bladder, urethra.",
      groups: [
        { fold: true, items: [
          "Kidneys (a pair): high on the back wall of the abdomen, in front of the deep back muscles. They filter the blood and make urine.",
          "Ureters (a pair): carry urine down to the bladder.",
          "Urinary bladder: in the front of the pelvis; stores urine and releases it.",
          "Urethra: carries urine out of the body.",
        ] },
      ],
      cards: [
        { id: "urinary-four", q: "List the major structures of the urinary tract.", a: "Kidneys (pair), ureters (pair), urinary bladder and urethra.", x: ["Kidneys (pair), adrenals (pair), gallbladder and urethra.","Kidneys (pair), ureters (pair), prostate and rectum.","Kidney (single), urethras (pair), urinary bladder and ureter."] },
        { id: "urinary-bladder", q: "What is the function of the urinary bladder?", a: "To store urine and release it through the urethra.", x: ["To filter the blood and make urine from its waste.","To store bile and release it into the small intestine.","To make urine and send it up through the ureters."] },
        { id: "urinary-kidneys", q: "Where do the kidneys sit?", a: "High on the back wall of the abdomen, in front of the deep back muscles.", x: ["Low in the front of the pelvis, just behind the pubic bones.","High on the front wall of the abdomen, just under the rectus abdominis.","Low in the pelvis, on each side of the uterus or prostate."] },
      ],
      watch: ["v-organs~6", "Video: Urinary"],
    },
    {
      id: "endocrine", t: "Endocrine glands", ref: "4.9; Netter plate 11-1",
      lead: "Glands that send hormones through the blood.",
      groups: [
        { items: [
          "Hypothalamus and pituitary in the head; thyroid and parathyroids in the neck; thymus in the chest; adrenal glands on top of the kidneys; the pancreas; the ovaries or testes.",
        ] },
      ],
      cards: [
        { id: "endocrine-what", q: "How do endocrine glands reach their targets?", a: "They release hormones into the tissue fluid and blood.", x: ["They send nerve signals along the peripheral nerves.","They release secretions through ducts onto a surface.","They pass hormones directly through the lymph nodes."] },
        { id: "endocrine-where", q: "Where are the thyroid and the adrenal glands?", a: "The thyroid is in the neck; the adrenal glands sit on top of the kidneys.", x: ["The thyroid is in the chest; the adrenal glands sit beside the bladder.","The thyroid is in the head; the adrenal glands sit behind the stomach.","The thyroid sits on the kidneys; the adrenal glands are in the neck."] },
      ],
      watch: ["v-organs~7", "Video: Endocrine"],
    },
    {
      id: "skin", t: "Skin and nerves", ref: "4.9; Netter plates 1-11, 1-12",
      lead: "The body's largest organ, and the two parts of the nervous system.",
      groups: [
        { items: [
          "The skin is the largest organ: an outer epidermis, a thicker dermis, and a fatty layer beneath. It protects, controls temperature through sweat and blood flow, and senses touch, pain and temperature.",
          "The central nervous system is the brain and spinal cord; the peripheral nerves branch out from it.",
        ] },
      ],
      cards: [
        { id: "skin-layers", q: "Name the layers of the skin.", a: "The epidermis (outer), the dermis, and a fatty layer beneath.", x: ["The dermis (outer), the epidermis, and a muscle layer beneath.","The epidermis (outer), the fascia, and the periosteum beneath.","The mucosa (outer), the submucosa, and a muscle layer beneath."] },
        { id: "skin-cns", q: "What makes up the central nervous system?", a: "The brain and spinal cord.", x: ["The brain and cranial nerves.","The spinal cord and spinal nerves.","The peripheral nerves and ganglia."] },
      ],
      watch: ["v-organs~2", "Video: Skin and nerves"],
    },
  ],
};

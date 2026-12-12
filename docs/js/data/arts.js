/*
 * The Seifukujitsu arts of Chuden Ichi: #1-22 plus #50 (Handbook 2.49-2.59). Chuden Ni
 * covers #23-52 (2.51).
 *
 * The handbook prints Professor Rickerts' "Classical Descriptions" intact as heritage and
 * notes that some are outdated or unclear (2.49). The technique summaries here are in our
 * own words and leave out the outdated advice, such as laxatives or a list of causes; a
 * `heritage` note says where the classical text has it. `refer` carries the handbook's
 * Exposition on seeing a medical professional.
 *
 * Fields: n (art number), jp, en (the condition), words (the handbook's word-by-word
 * reading of the Japanese name, where it gives one), areas (where the work goes), tech,
 * refer (advise | when-needed | ask | asap, or absent), heritage, ref (handbook label).
 * GCT is General Circulation Therapy, which opens nearly every art (2.49).
 */
window.Atlas = window.Atlas || {};

Atlas.ARTS_REFER = {
  advise: "Advise the client to see a medical professional.",
  "when-needed": "Advise the client to see a medical professional when needed.",
  ask: "The client should ask their medical professional whether bodywork is advised.",
  asap: "Advise the client to see a medical professional as soon as possible.",
};

Atlas.ARTS = [
  { n: 1, jp: "Gambyo", en: "Eye disorder", words: "gan: eyes; byo: suffering", ref: "2.51",
    areas: ["Back and sides of the neck at the base of the skull", "Forehead over the eyes", "Muscles around the eyes, nose and face"],
    tech: "GCT, then deep elbow and fingertip work on the back and sides of the neck near the base of the skull to release the muscles there, then the forehead over the eyes and the muscles around the eyes, nose and face." },
  { n: 2, jp: "Gankyu Kinniku Ensho", en: "Inflamed eye muscle", words: "en: inflammation; sho: illness or symptom", ref: "2.51",
    areas: ["Back and sides of the neck at the base of the skull", "Forehead over the eyes", "Muscles around the eyes, nose and face"],
    tech: "The same as #1 Gambyo: GCT, deep elbow and fingertip work on the neck near the base of the skull, then the forehead and the muscles around the eyes, nose and face." },
  { n: 3, jp: "Bishitsu", en: "Nasal illness", words: "bi: nose; shitsu: massage", ref: "2.51",
    areas: ["Back and sides of the neck at the base of the skull", "Top, front and sides of the nose"],
    tech: "GCT, deep elbow and fingertip work on the back and sides of the neck near the base of the skull, then gentle but deep fingertip work over the top, front and sides of the nose." },
  { n: 4, jp: "Shitsu", en: "Toothache", words: "shi: tooth; tsu: pass", ref: "2.52", refer: "advise",
    areas: ["Shoulder muscles", "Back of the neck", "Along the jawline"],
    tech: "GCT, then fingertip work on the shoulder muscles, the back of the neck and along the jawline; a kiai may be used. A toothache that persists may come from an abscess or a problem deep in the root." },
  { n: 5, jp: "Domori", en: "Stutter", ref: "2.52",
    areas: ["Upper thoracic spine, around T5 to T7"],
    tech: "GCT, then deep elbow and fingertip work over the upper thoracic spine, around the fifth to seventh thoracic vertebrae.",
    heritage: "The classical description says this is very painful and to keep working deeply regardless. It is kept as heritage (2.49); follow your instructor on pressure." },
  { n: 6, jp: "Hentosen", en: "Tonsils", words: "hen: small; to: peach; sen: gland", ref: "2.52", refer: "advise",
    areas: ["Supraspinatus", "Collarbone up to under the jaw", "Side and front of the neck to the angle of the jaw", "Behind the ear to the cheek"],
    tech: "GCT, deep fingertip work on the supraspinatus, then from the middle of the collarbone up under the jawbone, along the side and front of the neck up to the angle of the jaw, and deep finger strokes from behind the ear to the cheek." },
  { n: 7, jp: "Kotoen", en: "Vocal cord constriction", words: "ko: throat; to: head; en: inflammation", ref: "2.53",
    areas: ["Base of the sternum up to the larynx, near the midline of the throat"],
    tech: "GCT, then fingertip work up and down between the base of the sternum and the larynx, close to the midline of the throat. Hot applications beforehand help a great deal." },
  { n: 8, jp: "Zensoku", en: "Asthma", words: "zen: panting, breathing hard; soku: breath", ref: "2.53", refer: "when-needed",
    areas: ["Back and neck muscles up to the skull", "Beside the middle of the spine", "Abdomen", "Behind and below the collarbone and the upper chest", "Throat and nose, gently"],
    tech: "GCT, deep work on the back and neck muscles up to the base of the skull and beside the middle of the spine, abdominal work, deep fingertip work behind and below the collarbone and on the upper chest, and gentle fingertip work on the throat and nose." },
  { n: 9, jp: "Zutsu", en: "Headache", ref: "2.53",
    areas: ["Beside the spine from the sacrum to the base of the skull", "Scalp", "Neck muscles", "Skull (pressure)"],
    tech: "GCT, deep work on the muscles beside the spine from the sacrum to the base of the skull, scalp work, fingertip work on the neck muscles, adjusting the neck vertebrae, and pressure to the skull." },
  { n: 10, jp: "Ichobyo", en: "Stomach and intestine disorders", words: "i: stomach; cho: intestines; byo: suffering", ref: "2.54", refer: "advise",
    areas: ["Back from T7 down to the end of the spine", "Scalp and back of the neck", "Outer front of the legs", "Abdomen: four points of the colon and beside the navel"],
    tech: "GCT, deep work on the back from the seventh thoracic vertebra to the end of the spine, the scalp and back of the neck, thorough work on the outer front of the legs, and abdominal work with deep elbow pressure at four points along the colon and deep stimulation on either side of the navel." },
  { n: 11, jp: "Chiku Nosho", en: "Abscess in the nose", words: "chiku: retention; no: pus or discharge; sho: illness or symptom", ref: "2.54", refer: "advise",
    areas: ["Both sides of the skull", "Around the abscess, usually in the cheek just below the eye beside the nose"],
    tech: "GCT and fingertip work on both sides of the skull and around the abscessed area, which is usually in the cheek just below the eye, close to the nose. The classical text says the same work helps hay fever." },
  { n: 12, jp: "Seki Dome", en: "Cough and bronchitis", words: "seki: cough; dome: stop or block", ref: "2.55",
    areas: ["Back between the shoulder blades", "Chest above and below the collarbones", "Abdomen"],
    tech: "GCT, deep work on the back between the shoulder blades, fingertip work on the chest above and below the collarbones, and abdominal work." },
  { n: 13, jp: "Miminari", en: "Ringing in the ear", words: "mimi: ear; nari: sound or ringing", ref: "2.55",
    areas: ["Beside the spine from the sacrum to the base of the skull", "Side of the nose and cheek", "Around the ears", "Scalp", "Abdomen"],
    tech: "GCT, deep elbow work beside the spine from the sacrum to the base of the skull, fingertip work on the side of the nose, the cheek and around the ears, gently pulling the ear open, plus scalp and abdominal work." },
  { n: 14, jp: "Ikaiyo", en: "Stomach ulcer", words: "i: stomach; kai: break; yo: carbuncle", ref: "2.55", refer: "advise",
    areas: ["Abdomen and left side, lightly", "Outer front of the legs"],
    tech: "GCT, light work on the abdomen and left side, and deep work on the outer front of the legs. Take care not to cause too much pain in the abdomen." },
  { n: 15, jp: "Chu Bu", en: "Paralysis and stroke", words: "chu: center or middle; bu: wind", ref: "2.56", refer: "ask",
    areas: ["The affected areas"],
    tech: "GCT, deep massage of the affected areas, nerve stimulation and hot applications.",
    heritage: "The classical description lists causes of stroke and promises cures that are outdated; it is kept as heritage (2.49)." },
  { n: 16, jp: "Hifu Byo", en: "Acne and skin disease", words: "hi, fu: skin; byo: suffering", ref: "2.56",
    areas: ["Lumbar region beside the spine", "Base of the neck"],
    tech: "GCT, then deep, vigorous work on the lumbar region close to the spine and on the base of the neck, classically after a steam bath. The client should drink plenty of fresh water between meals.",
    heritage: "The classical text also advises cathartics. The handbook says only a medical professional should suggest laxatives or cathartics (2.56)." },
  { n: 17, jp: "Rokkan Shinketsu", en: "Intercostal neuralgia", words: "roku: rib; kan: interval; shin: mind; kei: channel; tsu: pain", ref: "2.57",
    areas: ["Beside the spine", "Between the ribs"],
    tech: "For inflamed nerves between the ribs: GCT with the elbow close to the spine, then fingertip strokes between the ribs, away from the spine as the client breathes in and toward it as they breathe out." },
  { n: 18, jp: "Shinketsu", en: "Cranial nerve disorder", words: "shin: mind; kei: channel; tsu: pain", ref: "2.57", refer: "advise",
    areas: ["Whole body (GCT)"],
    tech: "Look for the cause and work accordingly, with GCT daily over six to fifteen weeks; where the cause is mental, offer a sympathetic ear and suggest psychological help. The client should drink plenty of fresh water.",
    heritage: "The classical description lists causes, with separate lists for men and women, that are outdated; it is kept as heritage (2.49)." },
  { n: 19, jp: "Zakotsu Shinketsu", en: "Sciatica", words: "za: sit; kotsu: bone; shin: mind; kei: channel; tsu: pain", ref: "2.58",
    areas: ["Low back and buttocks over the sciatic notch", "Muscles around the sciatic foramen", "Legs (joint movements)"],
    tech: "Hot applications to the low back and buttocks over the sciatic notch, GCT, deep elbow work on the muscles around the sciatic foramen, then joint movements: stretching and flexing the legs in every direction, and circumduction." },
  { n: 20, jp: "Kata no Kori", en: "Shoulder stiffness", words: "kata: shoulder; no: with; kori: stiffness", ref: "2.58",
    areas: ["The stiff shoulder muscles"],
    tech: "Hot applications, GCT and deep work on the affected muscles. Don't over-treat: too much makes the stiffness worse." },
  { n: 21, jp: "Fumin Sho", en: "Insomnia", words: "fu: not; min: sleep; sho: illness or symptom", ref: "2.58",
    areas: ["Skull (stroking)", "Back of the neck and between the shoulder blades", "Feet: tops, pressure, and pulling the toes"],
    tech: "GCT, stroking the skull, deep work on the back of the neck and between the shoulder blades, and thorough foot work: deep work on the tops of the feet, pressure to the foot, and pulling the toes." },
  { n: 22, jp: "Ko Ketsu Atsu Sho", en: "High blood pressure", words: "ko: tall; ketsu: blood; atsu: press; sho: illness or symptom", ref: "2.59", refer: "asap",
    areas: ["Up the front of the face and down the back of the head to the shoulders", "Arms and legs, toward the hands and feet"],
    tech: "GCT, stroking up the front of the face and down the back of the head toward the shoulders, and working the arms and legs out toward the hands and feet.",
    heritage: "The classical text also advises laxatives. The DZRSI notes that only a qualified professional should suggest them; the reference is historical (2.59)." },
  { n: 50, jp: "Daboku Sho", en: "Bone bruise", ref: "2.59",
    areas: ["Around the bruise, toward it", "Over the bruise and the opposite side (palms)"],
    tech: "For an impact injury, right away: work the area around the bruise toward it, then rest one palm over it and the other over the opposite side with light pressure for at least five minutes, which limits congestion and discoloration. Then GCT, and work as close to the bruise as possible." },
];

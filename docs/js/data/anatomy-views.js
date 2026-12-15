/*
 * How the Quizzes show a muscle for Find it and Name it. The body is peeled to the muscle's own
 * layer (Atlas.MUSCLE_LAYERS) and seen from the side Atlas.MUSCLES gives it (v). The muscles
 * here need more than that to be seen and clicked:
 *   v     a better side: "front", "back", "left" (the client's left) or a direction [x, y, z]
 *   hide  muscles on the same layer, or a deeper one, that cover it, taken off as well
 *   also  model pieces that cover it but belong to no muscle in Atlas.MUSCLES, named without their side
 *   ribs  true lifts the rib cage away, for a muscle between it and the shoulder blade
 *   near  how close the first click zooms in (metres), for a muscle too small to hit from the usual 0.6
 *   off   how the caption names what hide, also and ribs took off
 * The views were chosen by measuring how much of each muscle shows on the 3D body, so check
 * them again if the models or the layers change.
 */
window.Atlas = window.Atlas || {};

Atlas.MUSCLE_VIEWS = {
  "anterior-scalene": { near: 0.3 },
  "middle-scalene": { v: [0.6, 0, 0.8], near: 0.3 },
  "posterior-scalene": { v: [0.9, 0.4, 0], near: 0.3 },
  "serratus-anterior": { v: "left" },
  "flexor-carpi-ulnaris": { v: "back" },
  "extensor-carpi-radialis-longus": { v: "left" },
  "fibularis-peroneus-longus": { v: "left" },
  "fibularis-peroneus-brevis": { v: "left" },
  "rectus-abdominis": { hide: ["external-abdominal-oblique", "internal-abdominal-oblique", "transversus-abdominis"], also: ["Linea alba", "Pyramidalis muscle"],
    off: "the obliques, the transversus abdominis and their sheath" },
  "psoas-major": { hide: ["transversus-abdominis"], also: ["Inguinal ligament"], off: "the transversus abdominis" },
  "serratus-posterior-superior": { hide: ["rhomboid-major", "rhomboid-minor"], off: "the rhomboids" },
  "multifidi": { hide: ["semispinalis", "rotatores", "levatores-costarum"], also: ["Interspinales colli muscles", "Interspinales thoracis muscles", "Interspinales lumborum muscles"],
    off: "the semispinalis and the small muscles between the vertebrae" },
  "extensor-carpi-radialis-brevis": { v: [0.94, 0, 0.33], hide: ["extensor-carpi-radialis-longus", "brachioradialis"], off: "the brachioradialis and the extensor carpi radialis longus" },
  "subscapularis": { v: "front", ribs: true, hide: ["serratus-posterior-superior", "serratus-posterior-inferior", "serratus-anterior", "iliocostalis", "longissimus", "spinalis",
    "semispinalis", "multifidi", "rotatores", "external-intercostals", "internal-intercostals", "innermost-intercostals", "transversus-thoracis", "levatores-costarum",
    "transversus-abdominis", "quadratus-lumborum", "diaphragm"], also: ["Interspinales colli muscles", "Interspinales thoracis muscles", "Interspinales lumborum muscles"],
    off: "the rib cage and the muscles on it" },
  /* Netter's other muscles, asked under Everything */
  "rotatores": { v: "back" },
  "levatores-costarum": { v: "back" },
  "external-intercostals": { v: "left" },
  "innermost-intercostals": { v: "left" },
  "extensor-digitorum-longus": { v: "left" },
  "buccinator": { v: "left", near: 0.3 },
  "temporalis": { v: "left", near: 0.3 },
  "masseter": { v: "left", near: 0.3 },
  "middle-pharyngeal-constrictor": { v: "left", near: 0.3 },
  "obliquus-capitis-superior": { v: "left", near: 0.3 },
  "fibularis-peroneus-tertius": { v: "left", near: 0.3 },
  "abductor-digiti-minimi-foot": { v: "left", near: 0.3 },
  "quadratus-plantae": { v: "left", near: 0.3 },
  "nasalis": { v: "left", near: 0.3 },
  "rectus-capitis-posterior-minor": { v: "back", near: 0.3 },
  "levator-ani": { v: "back", near: 0.3 },
  "coccygeus-ischiococcygeus": { v: "back", near: 0.3 },
  "dorsal-interossei-hand": { v: "back", near: 0.3 },
  "gemellus-superior": { v: "back", near: 0.3 },
  "gemellus-inferior": { v: "back", near: 0.3 },
  "orbicularis-oris": { near: 0.3 }, "levator-palpebrae-superioris": { near: 0.3 }, "sternothyroid": { near: 0.3 },
  "thyrohyoid": { near: 0.3 }, "omohyoid": { near: 0.3 }, "longus-colli": { near: 0.3 },
  "longus-capitis": { near: 0.3 }, "rectus-capitis-posterior-major": { near: 0.3 }, "obliquus-capitis-inferior": { near: 0.3 },
  "transversus-thoracis": { near: 0.3 }, "subclavius": { near: 0.3 }, "anconeus": { near: 0.3 },
  "pronator-teres": { near: 0.3 }, "flexor-pollicis-longus": { near: 0.3 }, "pronator-quadratus": { near: 0.3 },
  "extensor-digiti-minimi": { near: 0.3 }, "supinator": { near: 0.3 }, "abductor-pollicis-longus": { near: 0.3 },
  "extensor-pollicis-brevis": { near: 0.3 }, "extensor-pollicis-longus": { near: 0.3 }, "extensor-indicis": { near: 0.3 },
  "abductor-pollicis-brevis": { near: 0.3 }, "flexor-pollicis-brevis": { near: 0.3 }, "adductor-pollicis": { near: 0.3 },
  "abductor-digiti-minimi-hand": { near: 0.3 }, "obturator-internus": { near: 0.3 }, "extensor-hallucis-longus": { near: 0.3 },
  "dorsal-interossei-foot": { near: 0.3 },
};

/*
 * The muscles Find it and Name it leave out: the 3D body has no pieces for them, shows too little
 * of them from the front, back or side (the eye, tongue, palate and sole), or draws two as one (the
 * hand's lumbricals). From clues and Action still ask them.
 */
Atlas.MUSCLES_UNSEEN = new Set([
  "levator-labii-superioris", "mentalis", "lateral-pterygoid", "medial-pterygoid", "superior-rectus",
  "inferior-rectus", "medial-rectus", "lateral-rectus", "superior-oblique", "inferior-oblique",
  "genioglossus", "hyoglossus", "styloglossus", "palatoglossus", "levator-veli-palatini",
  "tensor-veli-palatini", "palatopharyngeus", "musculus-uvulae", "superior-pharyngeal-constrictor", "inferior-pharyngeal-constrictor",
  "salpingopharyngeus", "stylopharyngeus", "digastric", "mylohyoid", "stylohyoid",
  "rectus-capitis-anterior", "rectus-capitis-lateralis", "subcostales", "opponens-pollicis", "flexor-digiti-minimi-brevis-hand",
  "opponens-digiti-minimi", "palmar-interossei-hand", "lumbricals-1-and-2-hand", "lumbricals-3-and-4-hand", "abductor-hallucis",
  "flexor-digitorum-brevis", "lumbricals-foot", "flexor-hallucis-brevis", "adductor-hallucis", "flexor-digiti-minimi-brevis-foot",
  "plantar-interossei-foot",
]);

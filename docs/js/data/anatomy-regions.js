/*
 * Body regions for the Anatomy muscle explorer: a guided tour of one area's muscles, head to
 * foot. A region lists its muscles by where your hands find them, the movements they make, and
 * where the course works the area. Main movers for the limbs follow the book's summaries of upper and
 * lower limb muscles (Netter plates 3-24 and 3-32); for the neck and trunk, which have no
 * summary plate, they follow each muscle's action in its plate. Helpers come from each
 * muscle's own action. Muscles off the exam list may appear where the book names them as main
 * movers; the card marks them "(Everything)".
 *
 * Region fields: id, n (name), aka (other names to search by), plates, parts [{id, n}] (the
 * movement rows), intro (paragraphs in our own words), areas [{n, d, top, under, deep}] (each
 * area's muscles by layer, surface first; general anatomy, as each muscle's find text places it),
 * moves [{id, n, term, of (a part id), prime, help}], course [{t, ref}], cautions [{t, ref}].
 *
 * Atlas.MUSCLE_GUIDE adds to an exam muscle's card, keyed by muscle id:
 *   does: where it sits and when you use it, in plain words. The card shows the book's action
 *     right after it, so don't restate the action here.
 *   tight: what you may notice when it is tight or weak. General anatomy, not course material;
 *     the card labels it so. Keep it to common, uncontroversial signs.
 *   find: how to find it by touch, using the site's bony landmarks.
 *   course: [{t, ref}] where course material names it: the kata, arts, slides and class.
 */
window.Atlas = window.Atlas || {};

/** An area's muscles, surface first. */
Atlas.areaMuscles = (a) => [...a.top, ...a.under, ...a.deep];

Atlas.MUSCLE_REGIONS = [
  {
    id: "neck", n: "Neck", aka: ["neck muscles", "cervical", "head and neck", "stiff neck"],
    plates: ["3-7", "3-8", "3-9", "3-10"],
    parts: [{ id: "head", n: "The head and neck" }, { id: "ribs", n: "Breathing" }],
    intro: [
      "The neck carries the head on seven small cervical vertebrae and lets it nod, tip and turn. The front and sides hold the sternocleidomastoid and the scalenes; the back holds layers of muscle from the trapezius on top to the splenius and semispinalis underneath.",
      "Neck muscles do double duty. The scalenes also lift the first two ribs when you breathe hard, and the trapezius and levator scapulae also move the shoulder blade, so a tense shoulder and a stiff neck usually go together.",
    ],
    areas: [
      { n: "Front and side of the neck", d: "From behind the ear down to the collarbone, beside the windpipe: client face up.",
        top: ["platysma", "sternocleidomastoid"], under: ["anterior-scalene", "middle-scalene", "posterior-scalene"], deep: [] },
      { n: "Back of the neck", d: "From the base of the skull down to the top of the shoulders: client face down.",
        top: ["trapezius"], under: ["levator-scapulae", "splenius-capitis", "splenius-cervicis"], deep: ["semispinalis"] },
    ],
    moves: [
      { id: "flex", n: "Nod the head forward", term: "Flexion", of: "head", prime: ["sternocleidomastoid"], help: [] },
      { id: "extend", n: "Tip the head back", term: "Extension", of: "head", prime: ["splenius-capitis", "splenius-cervicis", "semispinalis"], help: [] },
      { id: "side", n: "Tip the ear toward the shoulder", term: "Lateral flexion", of: "head", prime: ["anterior-scalene", "middle-scalene", "posterior-scalene", "sternocleidomastoid"], help: ["splenius-capitis", "splenius-cervicis"] },
      { id: "rotate", n: "Turn the head", term: "Rotation: the sternocleidomastoid turns the face to the opposite side, the splenius to the same side", of: "head", prime: ["sternocleidomastoid", "splenius-capitis", "splenius-cervicis"], help: ["semispinalis"] },
      { id: "ribs-up", n: "Lift the upper ribs", term: "Accessory inspiration", of: "ribs", prime: ["anterior-scalene", "middle-scalene", "posterior-scalene"], help: [] },
    ],
    course: [
      { t: "Kata step 2 works the neck: the sub-occipitals, C5-6, an upper trapezius lift and circles beside C2, with Long Life point GB 20.", ref: "Handbook 2.35" },
      { t: "The kata finishes on the neck in steps 49 to 51: fingertip circles from T2 up to C1, ironing strokes, then a gentle stretch to center, left and right. Step 58 returns to GB 20.", ref: "Handbook 2.46, 2.47" },
      { t: "Many arts work the neck: the back and sides of the neck at the base of the skull for eye and nose conditions (#1-#3), the side and front of the neck for the tonsils (#6), and the neck muscles for headache (#9).", ref: "Handbook 2.51-2.53" },
      { t: "GB 20 sits in the hollow between the trapezius and sternocleidomastoid attachments below the skull.", ref: "Meridian slide 9" },
    ],
    cautions: [
      { t: "Neck stretch: never more than 90 degrees, and skip it for frail or elderly clients, atherosclerosis or unexplained dizziness.", ref: "Handbook 2.46" },
      { t: "Atherosclerosis: don't stretch the neck or work the front of the neck.", ref: "Handbook 2.10" },
      { t: "Disc injury: avoid deep pressure anywhere that produces radiating pain.", ref: "Handbook 2.12" },
    ],
  },
  {
    id: "shoulder", n: "Shoulder", aka: ["shoulder girdle", "shoulder joint", "scapula muscles", "shoulder blade"],
    plates: ["2-10", "2-11", "3-17", "3-18", "3-24"],
    parts: [{ id: "arm", n: "The arm" }, { id: "blade", n: "The shoulder blade" }],
    intro: [
      "The shoulder is two working parts. The shoulder girdle, the clavicle and the scapula, glides over the back of the rib cage and is tied to the trunk only by the clavicle. The glenohumeral joint, a shallow ball and socket, hangs from it.",
      "A shallow socket and a loose capsule make it the body's most mobile joint and one of the most often dislocated. Four rotator cuff tendons hold the head of the humerus in the socket. Past about 20 degrees of lifting the arm out to the side, the scapula starts to turn so the socket faces up, so arm and shoulder blade always work together.",
    ],
    areas: [
      { n: "Back of the shoulder", d: "Over and around the shoulder blade: client face down.",
        top: ["trapezius", "latissimus-dorsi"], under: ["rhomboid-major", "rhomboid-minor", "levator-scapulae", "supraspinatus", "infraspinatus", "teres-minor", "teres-major"], deep: [] },
      { n: "Cap of the shoulder", d: "The rounded point over the joint, wrapping the front, side and back.",
        top: ["deltoid"], under: [], deep: [] },
      { n: "Front and chest", d: "Below the collarbone and down the front of the arm: client face up.",
        top: ["pectoralis-major", "biceps-brachii"], under: ["pectoralis-minor", "coracobrachialis"], deep: [] },
      { n: "Side of the chest and armpit", d: "Along the ribs below the arm, and into the back of the armpit.",
        top: ["serratus-anterior"], under: [], deep: ["subscapularis"] },
      { n: "Back of the arm", d: "From the shoulder blade down to the point of the elbow.",
        top: ["triceps-brachii"], under: [], deep: [] },
    ],
    moves: [
      { id: "flex", n: "Raise the arm forward", term: "Flexion", of: "arm", prime: ["pectoralis-major", "coracobrachialis"], help: ["deltoid", "biceps-brachii"] },
      { id: "extend", n: "Swing the arm back", term: "Extension", of: "arm", prime: ["latissimus-dorsi", "teres-major"], help: ["deltoid"] },
      { id: "abduct", n: "Lift the arm out to the side", term: "Abduction", of: "arm", prime: ["deltoid", "supraspinatus"], help: [] },
      { id: "adduct", n: "Bring the arm down to the side", term: "Adduction", of: "arm", prime: ["pectoralis-major", "latissimus-dorsi"], help: ["coracobrachialis", "subscapularis"] },
      { id: "rot-in", n: "Turn the arm in", term: "Medial rotation", of: "arm", prime: ["subscapularis", "teres-major", "pectoralis-major", "latissimus-dorsi"], help: ["deltoid"] },
      { id: "rot-out", n: "Turn the arm out", term: "Lateral rotation", of: "arm", prime: ["infraspinatus", "teres-minor"], help: ["deltoid"] },
      { id: "elevate", n: "Shrug", term: "Elevation", of: "blade", prime: ["levator-scapulae", "trapezius"], help: [] },
      { id: "depress", n: "Pull the shoulder blade down", term: "Depression", of: "blade", prime: ["pectoralis-minor"], help: ["trapezius"] },
      { id: "protract", n: "Push the shoulder blade forward", term: "Protraction", of: "blade", prime: ["serratus-anterior"], help: [] },
      { id: "retract", n: "Squeeze the shoulder blades together", term: "Retraction", of: "blade", prime: ["rhomboid-minor", "rhomboid-major", "trapezius"], help: [] },
      { id: "rot-up", n: "Turn the socket up", term: "Upward rotation", of: "blade", prime: ["serratus-anterior", "trapezius"], help: [] },
      { id: "rot-down", n: "Turn the socket down", term: "Downward rotation", of: "blade", prime: ["rhomboid-minor", "rhomboid-major"], help: ["levator-scapulae"] },
    ],
    course: [
      { t: "The prone kata works the shoulder in steps 5 to 8: three arcs around the scapula over the upper trapezius, SI 11 in the infraspinatus, ironing strokes, then the shoulder joint itself.", ref: "Handbook 2.37" },
      { t: "Supine, steps 27 to 29 work the hollow below the clavicle, the front of the shoulder joint and the biceps.", ref: "Handbook 2.41" },
      { t: "Art #20 Kata no Kori, shoulder stiffness: heat, General Circulation Therapy, and deep work on the stiff muscles, without over-treating.", ref: "Handbook 2.58" },
      { t: "Three channels cross the shoulder: Small Intestine over the back of the scapula, Large Intestine and San Jiao over the joint, Gall Bladder over the top. The handout's zone for anger and stress is the top of the shoulders.", ref: "Meridian slides; Pathogens handout" },
      { t: "In class, the area around the scapula was described as stagnating along the outer UB line where it meets the SI myofascial channel; the trapezius and rhomboids share the scapula, so easing the back lets the shoulder settle.", ref: "Class, 12 December 2026" },
    ],
    cautions: [
      { t: "Frozen shoulder: never force the joint.", ref: "Handbook 2.14" },
      { t: "Rotator cuff syndrome: don't force the joint, and use deep pressure with caution.", ref: "Handbook 2.17" },
      { t: "Shoulder joint work in the kata: don't over-abduct or over-rotate.", ref: "Handbook 2.37" },
    ],
  },
  {
    id: "back", n: "Back", aka: ["spine", "back muscles", "low back", "lower back", "spinal muscles", "posture"],
    plates: ["3-9", "3-10", "3-14"],
    parts: [{ id: "spine", n: "The spine" }, { id: "ribs", n: "The ribs" }],
    intro: [
      "The back is built in layers. On top, the trapezius, latissimus dorsi and rhomboids move the shoulder blades and arms. Under them, two thin serratus posterior muscles help with breathing. Deepest are the true back muscles: the erector spinae, three long columns from the sacrum to the skull, and the short transversospinalis muscles that link one vertebra to the next.",
      "The erector spinae hold you upright and arch the spine; the small deep muscles steady each segment and twist it. In the low back the quadratus lumborum joins in, bending the trunk to the side and holding the twelfth rib.",
    ],
    areas: [
      { n: "Across the back", d: "The broad sheets you meet first: client face down.",
        top: ["trapezius", "latissimus-dorsi"], under: ["rhomboid-major", "rhomboid-minor", "serratus-posterior-superior", "serratus-posterior-inferior"], deep: [] },
      { n: "Along the spine", d: "The ropes either side of the spine, under the broad sheets, then the small muscles between the vertebrae.",
        top: [], under: ["iliocostalis", "longissimus", "spinalis"], deep: ["semispinalis", "multifidi", "rotatores"] },
      { n: "Low back, out to the side", d: "Between the last rib and the hip bone, outside the erector spinae: client side-lying.",
        top: [], under: [], deep: ["quadratus-lumborum"] },
    ],
    moves: [
      { id: "extend", n: "Arch the back", term: "Extension", of: "spine", prime: ["iliocostalis", "longissimus", "spinalis"], help: ["semispinalis", "quadratus-lumborum", "rotatores"] },
      { id: "side", n: "Bend to the side", term: "Lateral flexion", of: "spine", prime: ["quadratus-lumborum", "iliocostalis", "longissimus"], help: ["spinalis"] },
      { id: "rotate", n: "Twist", term: "Rotation", of: "spine", prime: ["semispinalis", "rotatores"], help: [] },
      { id: "steady", n: "Hold the spine steady", term: "Stabilization", of: "spine", prime: ["multifidi"], help: ["rotatores"] },
      { id: "ribs-up", n: "Lift the upper ribs", term: "Rib elevation", of: "ribs", prime: ["serratus-posterior-superior"], help: [] },
      { id: "ribs-down", n: "Lower the lower ribs", term: "Rib depression", of: "ribs", prime: ["serratus-posterior-inferior"], help: [] },
    ],
    course: [
      { t: "The prone kata traces three lines down the back. Line 1, right beside the spine, is the Hua Tuo Jia Ji points; Lines 2 and 3 follow the Bladder channel over the erector spinae.", ref: "Handbook 2.35; Meridian slides 2-3" },
      { t: "Step 3 works each line with fingertip circles, palm circles and a forearm rock; step 4 the thoracic area; step 14 the spaces between T1 and T5.", ref: "Handbook 2.36-2.38" },
      { t: "Step 15 rocks the sacrum, and step 26 percusses the lower lumbar area to signal the client to turn over.", ref: "Handbook 2.39, 2.40" },
      { t: "Many arts work beside the spine: headache (#9), stomach and intestine disorders from T7 down (#10), ringing in the ear (#13), skin disease in the lumbar region (#16) and intercostal neuralgia (#17).", ref: "Handbook 2.53-2.57" },
    ],
    cautions: [
      { t: "Disc injury: avoid deep pressure anywhere that produces radiating pain.", ref: "Handbook 2.12" },
      { t: "Scoliosis: follow the spine's actual curve when working the back.", ref: "Handbook 2.18" },
      { t: "Sciatica: avoid areas that increase the symptoms.", ref: "Handbook 2.18" },
    ],
  },
  {
    id: "core", n: "Abdomen and breathing", aka: ["core", "abdominals", "abs", "trunk", "belly", "breathing muscles", "respiration"],
    plates: ["3-11", "3-12", "3-14"],
    parts: [{ id: "trunk", n: "The trunk" }, { id: "breath", n: "Breathing" }],
    intro: [
      "The abdomen has no bones in front, so four layered muscles make its wall: the rectus abdominis down the middle, and the external oblique, internal oblique and transversus abdominis wrapping the sides with their fibers crossing like plywood. Together they bend and twist the trunk and squeeze the belly.",
      "Behind, the psoas major and quadratus lumborum form the back wall. Above, the dome of the diaphragm does most of quiet breathing: it pulls down to draw air in and relaxes to let it out.",
    ],
    areas: [
      { n: "Front of the belly", d: "From the ribs down to the pubic bone and round the sides: client face up.",
        top: ["rectus-abdominis", "external-abdominal-oblique"], under: ["internal-abdominal-oblique"], deep: ["transversus-abdominis"] },
      { n: "Between the ribs", d: "In the spaces between the ribs, under the chest and back muscles.",
        top: [], under: ["external-intercostals"], deep: ["internal-intercostals"] },
      { n: "Inside the trunk", d: "Behind the belly and under the ribs. They can't be felt directly; only gentle work at their edges.",
        top: [], under: [], deep: ["diaphragm", "psoas-major"] },
      { n: "Low back, out to the side", d: "Between the last rib and the hip bone, outside the erector spinae: client side-lying.",
        top: [], under: [], deep: ["quadratus-lumborum"] },
    ],
    moves: [
      { id: "flex", n: "Curl the trunk forward", term: "Flexion", of: "trunk", prime: ["rectus-abdominis"], help: ["external-abdominal-oblique", "internal-abdominal-oblique", "psoas-major"] },
      { id: "rotate", n: "Twist the trunk", term: "Rotation", of: "trunk", prime: ["external-abdominal-oblique", "internal-abdominal-oblique"], help: [] },
      { id: "side", n: "Bend to the side", term: "Lateral flexion", of: "trunk", prime: ["quadratus-lumborum"], help: ["psoas-major"] },
      { id: "brace", n: "Brace the belly", term: "Compression of the abdomen", of: "trunk", prime: ["transversus-abdominis"], help: ["rectus-abdominis", "external-abdominal-oblique", "internal-abdominal-oblique"] },
      { id: "inhale", n: "Breathe in", term: "Inspiration", of: "breath", prime: ["diaphragm"], help: ["external-intercostals", "quadratus-lumborum"] },
      { id: "ribs-down", n: "Pull the ribs down", term: "Rib depression", of: "breath", prime: ["internal-intercostals"], help: [] },
    ],
    course: [
      { t: "Kata step 37 works the abdomen with the knees bent: the umbilicus, the four quadrants, the hara points and the perimeter clockwise.", ref: "Handbook 2.43" },
      { t: "Several arts include the abdomen: asthma (#8), stomach and intestine disorders (#10), cough and bronchitis (#12), ringing in the ear (#13) and stomach ulcer, lightly (#14).", ref: "Handbook 2.53-2.55" },
      { t: "Art #17, intercostal neuralgia, strokes between the ribs in time with the breath.", ref: "Handbook 2.57" },
    ],
    cautions: [
      { t: "Skip the abdomen for an aneurysm, hernia, ulcer or pregnancy.", ref: "Handbook 2.43" },
      { t: "Abdominal aortic aneurysm: skip the abdominal work entirely.", ref: "Handbook 2.10" },
      { t: "Hiatal hernia: without specific training, skip the abdominal work.", ref: "Handbook 2.15" },
    ],
  },
  {
    id: "forearm", n: "Elbow, forearm and hand", aka: ["elbow", "forearm", "wrist", "hand", "grip", "arm muscles", "lower arm"],
    plates: ["3-19", "3-20", "3-21", "3-22", "3-24"],
    parts: [{ id: "elbow", n: "The elbow" }, { id: "forearm", n: "Turning the forearm" }, { id: "wrist", n: "The wrist and fingers" }],
    intro: [
      "The elbow is a hinge: muscles in front of the arm bend it and the triceps behind straightens it. Below the elbow the radius rolls around the ulna, turning the palm down and up.",
      "Most forearm muscles start near the elbow and send long tendons to the wrist and fingers. As a rule, the front (palm side) group, from the medial epicondyle, bends the wrist and fingers, and the back group, from the lateral epicondyle, straightens them. That is why tennis elbow, an overuse of the wrist extensors, hurts at the elbow.",
    ],
    areas: [
      { n: "Front of the upper arm", d: "From the shoulder down to the crease of the elbow.",
        top: ["biceps-brachii"], under: ["brachialis"], deep: [] },
      { n: "Back of the upper arm", d: "Down to the point of the elbow.",
        top: ["triceps-brachii", "anconeus"], under: [], deep: [] },
      { n: "Thumb side of the forearm", d: "The bulge below the elbow when the thumb points up.",
        top: ["brachioradialis", "extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis"], under: [], deep: [] },
      { n: "Palm side of the forearm", d: "From the inner elbow down to the wrist.",
        top: ["pronator-teres", "flexor-carpi-radialis", "palmaris-longus", "flexor-carpi-ulnaris"], under: ["flexor-digitorum-superficialis"], deep: ["flexor-digitorum-profundus", "pronator-quadratus"] },
      { n: "Back of the forearm", d: "From the outer elbow down to the back of the wrist.",
        top: ["extensor-digitorum", "extensor-carpi-ulnaris"], under: ["supinator"], deep: [] },
    ],
    moves: [
      { id: "e-flex", n: "Bend the elbow", term: "Elbow flexion", of: "elbow", prime: ["brachialis", "biceps-brachii"], help: ["brachioradialis", "pronator-teres"] },
      { id: "e-ext", n: "Straighten the elbow", term: "Elbow extension", of: "elbow", prime: ["triceps-brachii", "anconeus"], help: [] },
      { id: "pronate", n: "Turn the palm down", term: "Pronation", of: "forearm", prime: ["pronator-teres", "pronator-quadratus"], help: [] },
      { id: "supinate", n: "Turn the palm up", term: "Supination", of: "forearm", prime: ["supinator", "biceps-brachii"], help: [] },
      { id: "w-flex", n: "Bend the wrist forward", term: "Wrist flexion", of: "wrist", prime: ["flexor-carpi-radialis", "flexor-carpi-ulnaris"], help: ["palmaris-longus", "flexor-digitorum-superficialis", "flexor-digitorum-profundus"] },
      { id: "w-ext", n: "Bend the wrist back", term: "Wrist extension", of: "wrist", prime: ["extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis", "extensor-carpi-ulnaris"], help: ["extensor-digitorum"] },
      { id: "w-abd", n: "Tip the hand toward the thumb", term: "Abduction (radial deviation)", of: "wrist", prime: ["flexor-carpi-radialis", "extensor-carpi-radialis-longus", "extensor-carpi-radialis-brevis"], help: [] },
      { id: "w-add", n: "Tip the hand toward the little finger", term: "Adduction (ulnar deviation)", of: "wrist", prime: ["flexor-carpi-ulnaris", "extensor-carpi-ulnaris"], help: [] },
      { id: "grip", n: "Curl the fingers", term: "Finger flexion at the middle and end joints", of: "wrist", prime: ["flexor-digitorum-superficialis", "flexor-digitorum-profundus"], help: [] },
      { id: "f-ext", n: "Straighten the fingers", term: "Finger extension at the knuckles", of: "wrist", prime: ["extensor-digitorum"], help: [] },
    ],
    course: [
      { t: "Prone, kata steps 9 to 12 work the triceps along the Small Intestine, San Jiao and Large Intestine channels, the palm side of the forearm at PC 6 and LU 7, the palm, and a rock from the elbow.", ref: "Handbook 2.38" },
      { t: "Supine, step 29 works the biceps along the Heart, Pericardium and Lung channels and step 30 presses LI 11 at the elbow crease.", ref: "Handbook 2.41" },
      { t: "Steps 31 to 36 stroke the back of the forearm along San Jiao, press Long Life point LI 4 in the thenar space, work between the metacarpals and each finger, and seal off the fingertips.", ref: "Handbook 2.42" },
    ],
    cautions: [
      { t: "Tennis elbow is inflammation of the tendons at the lateral epicondyle; with tendinitis, apply pressure only as tolerated.", ref: "Handbook 2.18, 2.19" },
      { t: "Carpal tunnel syndrome: avoid working an area that increases the symptoms.", ref: "Handbook 2.12" },
    ],
  },
  {
    id: "hip", n: "Hip and thigh", aka: ["hip", "thigh", "knee", "buttock", "glutes", "pelvis", "upper leg"],
    plates: ["3-14", "3-15", "3-25", "3-26", "3-27", "3-28", "3-32"],
    parts: [{ id: "hip", n: "The hip" }, { id: "knee", n: "The knee" }],
    intro: [
      "The hip is a deep ball and socket, far more stable than the shoulder, and the muscles around it are the body's largest. Each side of the thigh has its own job: the front (quadriceps) straightens the knee, the back (hamstrings) swings the leg back and bends the knee, and the inside (adductors) brings the legs together.",
      "The buttock muscles extend the hip and, just as important, the gluteus medius and minimus keep the pelvis level every time you stand on one leg. Several thigh muscles cross both hip and knee, so tightness in one joint often shows up in the other.",
    ],
    areas: [
      { n: "Buttock", d: "From the sacrum and the back of the hip bone to the top of the thigh: client face down.",
        top: ["gluteus-maximus"], under: ["gluteus-medius"], deep: ["gluteus-minimus", "piriformis", "obturator-internus", "gemellus-superior", "gemellus-inferior"] },
      { n: "Side of the hip", d: "Just below the front of the iliac crest, at the top of the iliotibial band.",
        top: ["tensor-fasciae-latae"], under: [], deep: [] },
      { n: "Front of the hip", d: "In the crease of the hip and inside the bowl of the pelvis. Only gentle work here.",
        top: [], under: [], deep: ["psoas-major", "iliacus"] },
      { n: "Front of the thigh", d: "From the hip down to the kneecap: client face up.",
        top: ["sartorius", "rectus-femoris", "vastus-lateralis", "vastus-medialis"], under: ["vastus-intermedius"], deep: [] },
      { n: "Inner thigh", d: "From the pubic bone down the inside of the thigh.",
        top: ["gracilis", "adductor-longus"], under: ["adductor-brevis"], deep: ["adductor-magnus"] },
      { n: "Back of the thigh", d: "From the sitting bone down to behind the knee: client face down.",
        top: ["semitendinosus", "biceps-femoris-long-head"], under: ["semimembranosus", "biceps-femoris-short-head"], deep: [] },
    ],
    moves: [
      { id: "h-flex", n: "Lift the knee", term: "Hip flexion", of: "hip", prime: ["psoas-major", "iliacus", "rectus-femoris", "sartorius"], help: ["tensor-fasciae-latae", "adductor-brevis"] },
      { id: "h-ext", n: "Swing the leg back", term: "Hip extension", of: "hip", prime: ["gluteus-maximus", "semitendinosus", "semimembranosus", "biceps-femoris-long-head"], help: ["adductor-magnus"] },
      { id: "h-abd", n: "Lift the leg out to the side", term: "Hip abduction", of: "hip", prime: ["gluteus-medius", "gluteus-minimus", "tensor-fasciae-latae"], help: ["sartorius"] },
      { id: "h-add", n: "Bring the legs together", term: "Hip adduction", of: "hip", prime: ["adductor-longus", "adductor-brevis", "adductor-magnus"], help: ["gracilis"] },
      { id: "h-rot-in", n: "Turn the leg in", term: "Medial rotation", of: "hip", prime: ["gluteus-medius", "gluteus-minimus"], help: ["tensor-fasciae-latae", "adductor-longus"] },
      { id: "h-rot-out", n: "Turn the leg out", term: "Lateral rotation", of: "hip", prime: ["obturator-internus", "gemellus-superior", "gemellus-inferior", "piriformis"], help: ["gluteus-maximus", "sartorius"] },
      { id: "k-flex", n: "Bend the knee", term: "Knee flexion", of: "knee", prime: ["semitendinosus", "semimembranosus", "biceps-femoris-long-head", "biceps-femoris-short-head", "gracilis", "sartorius", "gastrocnemius"], help: [] },
      { id: "k-ext", n: "Straighten the knee", term: "Knee extension", of: "knee", prime: ["rectus-femoris", "vastus-lateralis", "vastus-medialis", "vastus-intermedius"], help: ["tensor-fasciae-latae"] },
      { id: "k-rot-in", n: "Turn the shin in (knee bent)", term: "Medial rotation of the knee", of: "knee", prime: ["semitendinosus", "semimembranosus"], help: ["gracilis"] },
      { id: "k-rot-out", n: "Turn the shin out (knee bent)", term: "Lateral rotation of the knee", of: "knee", prime: ["biceps-femoris-long-head", "biceps-femoris-short-head"], help: [] },
    ],
    course: [
      { t: "Prone, kata steps 15 to 19 rock the sacrum, work the gluteal muscles and the sciatic area at GB 30, the hamstring attachment at the gluteal crease, then the hamstrings along the Kidney, Bladder and Gall Bladder channels to UB 40 behind the knee.", ref: "Handbook 2.39" },
      { t: "Supine, step 38 works the quadriceps along the Liver, Spleen and Stomach channels, step 39 four points around the kneecap, and step 48 (Nishi) lifts and vibrates the leg.", ref: "Handbook 2.44, 2.45" },
      { t: "The Gall Bladder channel runs down the side of the thigh over the IT band and tensor fasciae latae.", ref: "Meridian slide 4" },
      { t: "Art #19, sciatica: heat to the low back and buttocks, General Circulation Therapy, deep elbow work around the sciatic foramen, then joint movements of the legs.", ref: "Handbook 2.58" },
    ],
    cautions: [
      { t: "Sciatica: avoid areas that increase the symptoms.", ref: "Handbook 2.18" },
      { t: "A strain or sprain, such as a groin pull: don't work directly on the site for at least six weeks; work around it as tolerated.", ref: "Handbook 2.18" },
      { t: "Pain with redness and swelling in a limb could be a blood clot: have the client contact their medical provider right away.", ref: "Handbook 2.11" },
      { t: "Varicose veins: don't rub them.", ref: "Handbook 2.19" },
    ],
  },
  {
    id: "leg", n: "Lower leg and foot", aka: ["calf", "shin", "ankle", "foot", "lower leg", "Achilles"],
    plates: ["3-29", "3-30", "3-32"],
    parts: [{ id: "ankle", n: "The ankle and foot" }, { id: "toes", n: "The toes" }],
    intro: [
      "The lower leg has three muscle compartments. The front, along the shin, pulls the foot and toes up. The outside, over the fibula, turns the sole outward. The back, the calf, points the foot and curls the toes, and lifts the whole body onto the toes with every step.",
      "The two big calf muscles, gastrocnemius and soleus, share the Achilles tendon, the strongest tendon in the body. Deeper calf tendons run behind the inner ankle bone into the sole and help hold up the arch.",
    ],
    areas: [
      { n: "Front of the shin", d: "Just outside the shin bone, from the knee to the ankle.",
        top: ["tibialis-anterior", "extensor-digitorum-longus"], under: ["extensor-hallucis-longus"], deep: [] },
      { n: "Outside of the leg", d: "Down the outer side, behind the fibula, to the outer ankle.",
        top: ["fibularis-peroneus-longus"], under: ["fibularis-peroneus-brevis"], deep: [] },
      { n: "Calf", d: "The back of the leg from the knee to the heel: client face down.",
        top: ["gastrocnemius"], under: ["soleus", "plantaris"], deep: ["flexor-digitorum-longus", "flexor-hallucis-longus", "tibialis-posterior"] },
      { n: "Back of the knee", d: "Deep in the hollow behind the knee.",
        top: [], under: [], deep: ["popliteus"] },
    ],
    moves: [
      { id: "plantar", n: "Point the foot", term: "Plantarflexion", of: "ankle", prime: ["gastrocnemius", "soleus", "tibialis-posterior", "flexor-digitorum-longus", "flexor-hallucis-longus"], help: ["fibularis-peroneus-longus", "fibularis-peroneus-brevis", "plantaris"] },
      { id: "dorsi", n: "Pull the foot up", term: "Dorsiflexion", of: "ankle", prime: ["tibialis-anterior", "extensor-digitorum-longus", "extensor-hallucis-longus"], help: [] },
      { id: "evert", n: "Turn the sole out", term: "Eversion", of: "ankle", prime: ["fibularis-peroneus-longus", "fibularis-peroneus-brevis"], help: [] },
      { id: "invert", n: "Turn the sole in", term: "Inversion", of: "ankle", prime: ["tibialis-anterior", "tibialis-posterior"], help: [] },
      { id: "t-flex", n: "Curl the toes", term: "Toe flexion", of: "toes", prime: ["flexor-digitorum-longus", "flexor-hallucis-longus"], help: [] },
      { id: "t-ext", n: "Lift the toes", term: "Toe extension", of: "toes", prime: ["extensor-digitorum-longus", "extensor-hallucis-longus"], help: [] },
    ],
    course: [
      { t: "Prone, kata step 20 works the gastrocnemius along the Kidney, Bladder (lighter) and Gall Bladder channels; steps 21 to 24 the Achilles tendon, the heel, the sole and Long Life point KD 1.", ref: "Handbook 2.40" },
      { t: "Supine, step 40 presses Long Life point ST 36 on the tibialis anterior below the knee, and step 41 works three lines down the lower leg.", ref: "Handbook 2.44; Meridian slide 7" },
      { t: "The Liver and Spleen channels both run up the inside of the lower leg, so work there reaches both.", ref: "Meridian slide 6" },
      { t: "Steps 42 to 47 circle the ankle bones, work between the metatarsals and each toe, seal off the toes and rotate the ankle.", ref: "Handbook 2.45" },
    ],
    cautions: [
      { t: "Varicose veins: don't rub them. Phlebitis: don't rub the limb.", ref: "Handbook 2.17, 2.19" },
      { t: "Pain with redness and swelling in a limb could be a blood clot: have the client contact their medical provider right away.", ref: "Handbook 2.11" },
      { t: "A tender calcaneal spur: no pressure on the tender area.", ref: "Handbook 2.12" },
      { t: "A sprained ankle: don't work directly on the site for at least six weeks; work around it as tolerated.", ref: "Handbook 2.18" },
    ],
  },
];

Atlas.MUSCLE_GUIDE = {
  trapezius: {
    does: "The big diamond over the upper back and neck. You use it every time you carry a bag on your shoulder, reach overhead, or brace your shoulders against a load.",
    tight: "The upper part tightens with stress and desk work: shoulders creep up toward the ears, the neck aches, and tension headaches are common.",
    find: "Pinch the ridge between the side of the neck and the acromion: that is the upper trapezius. The middle part lies flat between the spine and the spine of the scapula; ask the client to squeeze the shoulder blades together and it firms up.",
    course: [
      { t: "Kata step 5 works three arcs around the scapula over the upper trapezius; step 2 includes an upper trapezius lift.", ref: "Handbook 2.35, 2.37" },
      { t: "GB 21 sits at the top of the trapezius.", ref: "Meridian slide 9" },
    ],
  },
  "levator-scapulae": {
    does: "A strap under the trapezius from the top of the neck to the top inner corner of the shoulder blade. It works when you shrug, carry a bag on one shoulder, or hold a phone against your ear.",
    tight: "A stiff neck that won't turn fully, with an ache at the top inner corner of the shoulder blade, often from carrying bags on one shoulder or holding a phone with the shoulder.",
    find: "Just above the superior angle of the scapula, under the trapezius. Have the client make a tiny shrug and feel the cord-like band tighten as it runs up toward the side of the neck.",
    course: [
      { t: "Named with the upper trapezius as a cause of a stiff shoulder in the Two Lenses page.", ref: "Muscle chart, Handbook 4.57-4.58" },
    ],
  },
  "rhomboid-minor": {
    does: "The upper, smaller of the two rhomboids, under the trapezius between the spine and the shoulder blade. Used whenever you pull, as in rowing or opening a heavy door.",
    tight: "Usually overstretched and weak rather than short: rounded shoulders leave an ache between the shoulder blades.",
    find: "Between the spinous processes at C7 and T1 and the medial border of the scapula, level with the spine of the scapula, under the trapezius. Have the client lift the back of a hand off the small of the back to make it work.",
    course: [
      { t: "Several arts work between the shoulder blades, among them #12 cough and bronchitis and #21 insomnia.", ref: "Handbook 2.55, 2.58" },
    ],
  },
  "rhomboid-major": {
    does: "The larger rhomboid, just below the minor, under the trapezius. It braces the shoulder blade when you pull toward you and keeps good posture against rounded shoulders.",
    tight: "Usually overstretched and weak rather than short: rounded shoulders leave an ache between the shoulder blades.",
    find: "Between the spinous processes of T2 to T5 and the medial border of the scapula down to the inferior angle, under the trapezius. The fibers run down and out at a slant.",
    course: [
      { t: "Several arts work between the shoulder blades, among them #12 cough and bronchitis and #21 insomnia.", ref: "Handbook 2.55, 2.58" },
    ],
  },
  "serratus-anterior": {
    does: "Finger-like slips along the side of the ribs under the armpit, the 'boxer's muscle'. You use it to punch, push a door open, or do a push-up.",
    tight: "When it is weak the inner edge of the shoulder blade lifts off the ribs (winging), and pushing or reaching overhead feels weak.",
    find: "On the side of the rib cage below the armpit, where its finger-like slips sit on the upper ribs. Ask the client to push gently against a wall and feel them stand out.",
    course: [],
  },
  "pectoralis-minor": {
    does: "A small muscle under the pectoralis major, from the coracoid process to the upper ribs. It steadies the shoulder blade when you push down, as when getting up from a chair with your arms.",
    tight: "Pulls the shoulder forward into a rounded posture. Nerves and vessels to the arm run under it, so a tight pectoralis minor may go with tingling in the arm.",
    find: "Under the pectoralis major, just below and in from the coracoid process. Reach in gently from the front edge of the armpit; the area is sensitive.",
    course: [],
  },
  supraspinatus: {
    does: "The top member of the rotator cuff, in the hollow above the spine of the scapula. Its tendon runs under the acromion, and it does the first part of lifting the arm to the side.",
    tight: "Its tendon can be pinched under the acromion with repeated overhead use, giving pain partway up when you lift the arm to the side. The book singles out this tendon as especially vulnerable.",
    find: "In the hollow above the spine of the scapula, through the trapezius. Its tendon runs under the acromion to the greater tubercle at the top of the humerus.",
    course: [
      { t: "Rotator cuff syndrome: don't force the joint, and use deep pressure with caution.", ref: "Handbook 2.17" },
    ],
  },
  infraspinatus: {
    does: "The rotator cuff muscle on the flat back of the scapula below its spine. Used when you reach back to throw, brush your hair, or put on a jacket.",
    tight: "An ache at the back of the shoulder that can spread to the front, and trouble reaching behind the back.",
    find: "The flat area of the scapula below its spine. Have the client turn the arm out against light resistance to feel it work.",
    course: [
      { t: "Long Life point SI 11 sits in the middle of the infraspinatus; kata step 6 presses it.", ref: "Handbook 2.37; Meridian slide 5" },
      { t: "The Small Intestine channel covers the back of the shoulder here.", ref: "Meridian slide 5" },
    ],
  },
  "teres-minor": {
    does: "A small rotator cuff muscle along the outer edge of the shoulder blade, just below the infraspinatus. It partners with the infraspinatus in throwing and reaching back.",
    tight: "Pain at the back of the shoulder, like the infraspinatus, often after throwing or lifting.",
    find: "Along the upper part of the lateral border of the scapula, between the infraspinatus above and the teres major below. It works when the arm turns out.",
    course: [
      { t: "Rotator cuff syndrome: don't force the joint, and use deep pressure with caution.", ref: "Handbook 2.17" },
    ],
  },
  subscapularis: {
    does: "The rotator cuff muscle on the front of the shoulder blade, between it and the ribs. It guards the front of the shoulder joint and works when you tuck in a shirt or reach behind your back.",
    tight: "Limits turning the arm out and reaching overhead. It is strained in front dislocations of the shoulder, which the book puts at about 95% of shoulder dislocations.",
    find: "On the front face of the scapula, against the ribs. With the client's arm relaxed and slightly out, reach gently into the back of the armpit; only its edge can be felt.",
    course: [
      { t: "Rotator cuff syndrome: don't force the joint, and use deep pressure with caution.", ref: "Handbook 2.17" },
    ],
  },
  deltoid: {
    does: "The rounded cap of the shoulder, in three parts: front, middle and back. Each part takes the arm a different way, which is why it works in almost every arm movement, from waving to carrying a tray.",
    tight: "Tires and aches with long overhead work; weakness makes lifting the arm out to the side hard.",
    find: "The rounded cap from the lateral clavicle, acromion and spine of the scapula down to the deltoid tuberosity halfway down the side of the humerus.",
    course: [
      { t: "Kata steps 8 and 28 work the shoulder joint under it, back and front, at LI 15 and SJ 14. Don't over-abduct or over-rotate the joint.", ref: "Handbook 2.37, 2.41" },
    ],
  },
  "pectoralis-major": {
    does: "The big fan-shaped chest muscle, from the clavicle and sternum to the front fold of the armpit. Used in pushing, hugging, and throwing underhand.",
    tight: "Rounds the shoulders forward and limits reaching overhead and back.",
    find: "The front of the chest from the clavicle and sternum to the front fold of the armpit, which is mostly this muscle.",
    course: [
      { t: "Supine kata step 27 works the hollow below the clavicle at LU 1, and step 28 the front of the shoulder joint.", ref: "Handbook 2.41" },
    ],
  },
  "latissimus-dorsi": {
    does: "The broadest muscle of the back, from the low back and pelvis up to the inside of the upper arm. It powers climbing, rowing, swimming and pushing up from a chair's armrests.",
    tight: "Limits raising the arm overhead, and its pull through the thoracolumbar fascia can tug on the low back.",
    find: "The back fold of the armpit, and down the side of the back toward the low back and the iliac crest. Have the client press the arm down against your hand.",
    course: [
      { t: "Kata step 8 rocks the back of the shoulder joint, the teres muscles and the latissimus dorsi with the forearm.", ref: "Handbook 2.37" },
    ],
  },
  "teres-major": {
    does: "A thick muscle from the lower corner of the shoulder blade to the humerus, the 'little helper' of the latissimus dorsi. Together they form the back fold of the armpit.",
    tight: "Limits reaching overhead.",
    find: "On the lower lateral border of the scapula near the inferior angle, forming part of the back fold of the armpit with the latissimus.",
    course: [
      { t: "Kata step 8 rocks the back of the shoulder joint, the teres muscles and the latissimus dorsi with the forearm.", ref: "Handbook 2.37" },
    ],
  },
  coracobrachialis: {
    does: "A small muscle high on the inner upper arm, from the coracoid process to the humerus. It works with the pectoralis major when you bring the arm forward and in.",
    tight: "An ache at the front of the shoulder and inner upper arm.",
    find: "On the inner upper arm just below the armpit, between the biceps and triceps, running up to the coracoid process.",
    course: [],
  },
  "biceps-brachii": {
    does: "The two-headed muscle on the front of the upper arm. It's strongest when you turn a key or a screwdriver with the elbow bent, and when you lift a box held palms up.",
    tight: "Its long head tendon runs in a groove at the front of the shoulder and inside the joint capsule, and can ache there with overuse.",
    find: "The front of the upper arm. The long head tendon can be felt in its groove at the front of the shoulder when the arm turns in and out.",
    course: [
      { t: "Supine kata step 29 works the biceps along the Heart, Pericardium and Lung channels.", ref: "Handbook 2.41" },
    ],
  },
  "triceps-brachii": {
    does: "The three-headed muscle on the back of the upper arm, the only muscle there. You use it to push, to press up from a chair, and to throw.",
    tight: "Limits raising the arm fully overhead with the elbow bent.",
    find: "The back of the upper arm. The long head comes out from under the back of the shoulder between the teres minor and teres major.",
    course: [
      { t: "Prone kata step 9 works the back of the arm along the Small Intestine, San Jiao and Large Intestine channels.", ref: "Handbook 2.38" },
    ],
  },
  platysma: {
    does: "A thin sheet just under the skin of the front of the neck, more a skin muscle than a mover. It shows as cords on the neck when someone grimaces or strains.",
    tight: "Rarely a source of complaint on its own; it shows as cords on the front of the neck when someone strains or grimaces.",
    find: "Have the client pull the corners of the mouth down and tense the neck: thin vertical ridges stand out over the front of the neck from the jaw to the collarbone.",
    course: [],
  },
  sternocleidomastoid: {
    does: "The strap down the side of the neck from behind the ear to the top of the sternum and clavicle. It works whenever you turn your head to look over your shoulder or lift your head off the pillow.",
    tight: "A stiff neck that won't turn fully, a forward-head posture, and headaches around the forehead, eyes or ear.",
    find: "Turn the client's head to one side: the rope on the other side of the neck stands out from behind the ear (mastoid process) to the top of the sternum and clavicle.",
    course: [
      { t: "GB 20 sits in the hollow between its attachment and the trapezius, below the skull.", ref: "Meridian slide 9" },
      { t: "Atherosclerosis: don't work the front of the neck, where it lies.", ref: "Handbook 2.10" },
    ],
  },
  "anterior-scalene": {
    does: "The front scalene, deep in the side of the neck behind the sternocleidomastoid. Nerves and the artery to the arm pass close beside it, between it and the middle scalene.",
    tight: "Nerves and the artery to the arm pass between the scalenes, so a tight scalene may go with tingling or aching in the arm and hand, as well as a stiff neck.",
    find: "Deep in the side of the neck behind the sternocleidomastoid, just above the clavicle. Work gently; nerves and vessels run here.",
    course: [],
  },
  "middle-scalene": {
    does: "The largest scalene, in the side of the neck between the anterior scalene and the levator scapulae. It joins in when you breathe hard, as after climbing stairs.",
    tight: "A stiff neck, and with the anterior scalene it can squeeze the nerves to the arm, giving tingling in the arm and hand.",
    find: "The side of the neck, behind the anterior scalene and in front of the levator scapulae, above the clavicle. Have the client sniff hard and feel it tighten.",
    course: [],
  },
  "posterior-scalene": {
    does: "The smallest and deepest scalene, at the base of the side of the neck. It is the only one that reaches the second rib.",
    tight: "Adds to neck stiffness and an ache at the base of the neck, often with shallow, upper-chest breathing.",
    find: "The lowest and deepest scalene, at the base of the side of the neck just in front of the levator scapulae and under the edge of the trapezius.",
    course: [],
  },
  "splenius-capitis": {
    does: "A broad band at the back of the neck under the trapezius, from the upper spine to the base of the skull. It holds the head up when you look down at a phone or a book.",
    tight: "Pain at the back of the neck and the base of the skull, sometimes headaches over the top of the head.",
    find: "Under the trapezius between the upper neck spinous processes and the mastoid process. Its edge can be felt in the floor of the triangle behind the sternocleidomastoid.",
    course: [
      { t: "Kata step 2 works the sub-occipital area and beside C2 under it, and step 49 works up from T2 to C1.", ref: "Handbook 2.35, 2.46" },
    ],
  },
  "splenius-cervicis": {
    does: "The lower partner of the splenius capitis, from the upper thoracic spine to the top neck vertebrae. It steadies the neck when you look around or up.",
    tight: "A stiff neck and an ache at the base of the neck.",
    find: "Below the splenius capitis, from the upper thoracic spinous processes up to the top cervical transverse processes, under the trapezius. It is hard to feel apart from its neighbors.",
    course: [
      { t: "Kata step 49 works the neck in fingertip circles from T2 up to C1.", ref: "Handbook 2.46" },
    ],
  },
  semispinalis: {
    does: "Thick ropes either side of the spine at the back of the neck, under the splenius. Part of the deep back muscles, it is what you feel working at the base of the skull after long hours looking down.",
    tight: "Headaches at the base of the skull and a stiff, aching back of the neck, common with long hours looking down.",
    find: "The thick ropes either side of the spine at the back of the neck, under the trapezius. Have the client lift the head slightly while lying face down and feel them firm up.",
    course: [
      { t: "Kata step 2 works the sub-occipital area at the base of the skull, where it attaches, with GB 20.", ref: "Handbook 2.35" },
    ],
  },
  iliocostalis: {
    does: "The outer column of the erector spinae, from the pelvis up to the ribs and neck. It works all day to keep you upright against gravity, and when you lean to one side.",
    tight: "Low back ache and stiffness, often on one side, especially after long standing or lifting.",
    find: "The outer edge of the muscle ridge beside the spine, running up to the angles of the ribs. In the low back it is the firm column just inside the quadratus lumborum.",
    course: [
      { t: "Kata Lines 2 and 3 follow the Bladder channel down the erector spinae.", ref: "Handbook 2.35; Meridian slides 2-3" },
    ],
  },
  longissimus: {
    does: "The middle and longest column of the erector spinae, from the sacrum all the way to the skull. It is the thick ridge you feel either side of the spine in the low back.",
    tight: "A tight, aching band either side of the spine in the low or mid back.",
    find: "The thickest part of the muscle ridge either side of the spine, about two fingers out from the spinous processes. Have the client lift the head and shoulders while prone.",
    course: [
      { t: "Kata Lines 2 and 3 follow the Bladder channel down the erector spinae, with the Shu points.", ref: "Handbook 2.35; Meridian slides 2-3" },
    ],
  },
  spinalis: {
    does: "The innermost and smallest column of the erector spinae, right beside the spinous processes, mostly in the mid back and neck.",
    tight: "Stiffness and tenderness right beside the spine in the mid back.",
    find: "Right beside the spinous processes in the thoracic spine, inside the longissimus.",
    course: [
      { t: "Kata Line 1, right beside the spine, is the Hua Tuo Jia Ji points.", ref: "Handbook 2.35; Meridian slide 3" },
    ],
  },
  multifidi: {
    does: "Many short bundles in the groove beside the spine, each spanning two to four vertebrae, thickest in the low back. They work quietly under every movement, keeping each segment of the spine in line.",
    tight: "Deep, local pain right beside the spine; they often weaken after a back injury, leaving the spine less steady.",
    find: "Deep in the groove right beside the spinous processes, thickest in the low back over the sacrum. You feel them through the erector spinae.",
    course: [
      { t: "Kata Line 1 works right beside the spine at the Hua Tuo Jia Ji points, and step 14 the spaces between T1 and T5.", ref: "Handbook 2.35, 2.38" },
    ],
  },
  "serratus-posterior-superior": {
    does: "A thin sheet under the rhomboids, from the base of the neck out to the upper ribs. A breathing helper that joins in when you breathe in deeply.",
    tight: "A deep ache under the upper shoulder blade, often with shallow breathing.",
    find: "Under the rhomboids and the top of the shoulder blade, from C7-T3 out to ribs 2 to 5. It can't be felt on its own; move the shoulder blade aside by bringing the arm across the chest.",
    course: [],
  },
  "serratus-posterior-inferior": {
    does: "A thin sheet under the latissimus dorsi in the low back, reaching out to the last four ribs. A breathing helper that steadies the lower ribs.",
    tight: "A nagging ache at the bottom of the rib cage in the back.",
    find: "Under the latissimus dorsi, from T11-L2 out to the last four ribs. It can't be felt on its own, but you work over it along the lower ribs.",
    course: [],
  },
  "quadratus-lumborum": {
    does: "The square muscle deep in the low back between the last rib and the iliac crest. It works when you lean to one side, hitch one hip up, or carry a heavy bag in one hand.",
    tight: "One of the most common sources of low back pain: an ache across the low back and hip, worse turning over in bed or standing from sitting, and a hip that seems hitched up on one side.",
    find: "With the client side-lying, press in between the twelfth rib and the iliac crest, just outside the erector spinae, angling toward the spine.",
    course: [
      { t: "Lumbar work beside the spine in art #16 and the low back work for sciatica in art #19 reach it.", ref: "Handbook 2.56, 2.58" },
    ],
  },
  "external-abdominal-oblique": {
    does: "The outer layer of the side of the belly, its fibers running down and in like hands in your front pockets. It works when you twist to look behind you, cough, or sit up.",
    tight: "Weakness lets the belly sag forward and gives a weaker cough and twist; strain gives pain along the side of the belly.",
    find: "On the side of the belly between the lower ribs and the iliac crest; fibers run down and in like hands in front pockets. Have the client twist against light resistance.",
    course: [
      { t: "Kata step 37 works the abdomen, including its perimeter.", ref: "Handbook 2.43" },
    ],
  },
  "internal-abdominal-oblique": {
    does: "The middle layer of the side of the belly, its fibers crossing the external oblique at a right angle. The two obliques work as a pair when you twist the trunk.",
    tight: "As for the external oblique: a weaker trunk, or pain along the side of the belly after strain.",
    find: "Under the external oblique; it can't be felt apart from it. It works when the client twists toward the same side.",
    course: [
      { t: "Kata step 37 works the abdomen, including its perimeter.", ref: "Handbook 2.43" },
    ],
  },
  "transversus-abdominis": {
    does: "The deepest layer of the abdominal wall, its fibers running around the belly like a corset. It tightens when you cough, laugh, lift something heavy or breathe out forcefully.",
    tight: "Weakness goes with a sagging belly and poor support for the low back.",
    find: "Under the obliques; it can't be felt on its own. Have the client draw the navel in toward the spine and feel the lower belly firm.",
    course: [
      { t: "Kata step 37 works the abdomen with the knees bent.", ref: "Handbook 2.43" },
    ],
  },
  "rectus-abdominis": {
    does: "The 'six-pack' down the front of the belly from the pubic bone to the lower ribs, crossed by three tendinous bands. It works when you sit up from lying down.",
    tight: "Weakness lets the pelvis tip forward and the low back sway; tightness pulls the chest down into a slumped posture.",
    find: "Either side of the midline from the pubic bone to the lower ribs and xiphoid. Have the client lift the head off the table and feel both strips firm.",
    course: [
      { t: "Kata step 37 works the abdomen: the umbilicus, the four quadrants and the hara points along its length.", ref: "Handbook 2.43" },
    ],
  },
  "psoas-major": {
    does: "A long muscle deep in the belly beside the lumbar spine, joining the iliacus to reach the thigh as the iliopsoas. Used every time you climb a step, walk uphill, or sit up from lying down.",
    tight: "Long sitting shortens it: the low back sways and aches, and it's hard to stand fully upright or straighten the hip.",
    find: "Deep in the belly beside the lumbar spine. Only with training: with the knees bent, sink slowly in at the side of the rectus abdominis and have the client lift the thigh slightly to feel it firm.",
    course: [],
  },
  diaphragm: {
    does: "A dome-shaped sheet under the lungs that separates the chest from the abdomen, reaching about T8. It does most of the work of quiet breathing, all day and all night.",
    tight: "Shallow, upper-chest breathing, a feeling of not getting a full breath, and stitches under the ribs.",
    find: "It lies inside the rib cage and can't be felt directly; feel the belly rise as the client breathes in, and work gently just under the edge of the lower ribs.",
    course: [
      { t: "Kata step 37 works up to the edge of the ribs at CV 12 and around the abdomen's perimeter.", ref: "Handbook 2.43" },
      { t: "The asthma art (#8) works the chest, abdomen and back to ease breathing.", ref: "Handbook 2.53" },
    ],
  },
  brachialis: {
    does: "The strongest elbow bender, lying under the biceps on the front of the lower upper arm. It does the work whatever the hand is holding, palm up, palm down or in between.",
    tight: "An ache at the front of the elbow and difficulty straightening the arm fully.",
    find: "On either side of the biceps in the lower half of the front of the arm; push the biceps aside and feel it under as the client bends the elbow.",
    course: [
      { t: "Supine kata step 29 works the front of the arm along the Heart, Pericardium and Lung channels.", ref: "Handbook 2.41" },
    ],
  },
  "flexor-carpi-radialis": {
    does: "A wrist flexor on the palm side of the forearm, toward the thumb side, running from the medial epicondyle to the base of the index finger's metacarpal. Used in gripping and in flicking the wrist.",
    tight: "An ache on the palm side of the forearm and wrist with gripping work.",
    find: "On the palm side of the forearm; its tendon is the prominent one toward the thumb side of the wrist when the client bends the wrist against resistance.",
    course: [
      { t: "Kata step 10 works the palm side of the forearm at PC 6 and LU 7.", ref: "Handbook 2.38" },
    ],
  },
  "palmaris-longus": {
    does: "A slim wrist flexor in the middle of the palm side of the forearm, with a long thin tendon at the wrist. Missing in about one person in ten, with little effect.",
    tight: "Rarely a problem on its own.",
    find: "Touch the thumb and little finger together and bend the wrist slightly: its thin tendon stands out in the middle of the wrist, if the client has one.",
    course: [
      { t: "PC 6 sits between its tendon and the flexor carpi radialis; kata step 10 works there.", ref: "Handbook 2.38" },
    ],
  },
  "flexor-carpi-ulnaris": {
    does: "A wrist flexor along the little-finger edge of the forearm, ending at the pisiform. It's the wrist flexor supplied by the ulnar nerve, and works in hammering and chopping.",
    tight: "Pain at the inner elbow and along the little-finger side of the forearm with gripping.",
    find: "Along the little-finger edge of the palm side of the forearm, ending at the pisiform, the small bump at the base of the palm.",
    course: [
      { t: "Kata step 10 works the palm side of the forearm.", ref: "Handbook 2.38" },
    ],
  },
  "flexor-digitorum-superficialis": {
    does: "A broad muscle in the middle of the palm side of the forearm, sending a tendon to each finger. It's what tires when you grip a steering wheel, a racquet or a bag handle for a long time.",
    tight: "A tired, aching forearm and stiff fingers after long gripping or typing.",
    find: "Deep to the wrist flexors in the middle of the palm side of the forearm. Have the client wiggle the fingers and feel it move.",
    course: [
      { t: "Kata step 10 works the palm side of the forearm, and steps 33-34 the hand and fingers.", ref: "Handbook 2.38, 2.42" },
    ],
  },
  brachioradialis: {
    does: "The fleshy bulge on the thumb side of the forearm just below the elbow. It is at its strongest with the thumb pointing up, as when lifting a mug or a hammer.",
    tight: "An ache on the thumb side of the forearm near the elbow.",
    find: "With the thumb up, have the client bend the elbow against resistance: it is the bulge on the thumb side of the forearm just below the elbow.",
    course: [
      { t: "Kata step 30 presses LI 11 at the outer end of the elbow crease, at its upper end.", ref: "Handbook 2.41" },
    ],
  },
  "extensor-carpi-radialis-longus": {
    does: "A wrist extensor on the thumb side of the back of the forearm, just behind the brachioradialis. It holds the wrist back so the fingers can grip strongly.",
    tight: "Pain at the outer elbow with gripping and lifting, part of the tennis elbow picture.",
    find: "Just behind the brachioradialis on the thumb side of the forearm, near the elbow. Have the client make a fist and bend the wrist back.",
    course: [
      { t: "Supine kata step 31 strokes the back of the forearm along the San Jiao channel.", ref: "Handbook 2.42" },
    ],
  },
  "extensor-carpi-radialis-brevis": {
    does: "A wrist extensor beside the longus, arising from the lateral epicondyle. It holds the wrist steady in a grip, which is why its tendon is the one usually behind tennis elbow.",
    tight: "Its tendon is the one usually involved in tennis elbow: pain just below the outer elbow when gripping or lifting.",
    find: "From the lateral epicondyle, under and behind the longus. Press just below the lateral epicondyle while the client makes a fist.",
    course: [
      { t: "Tennis elbow is inflammation of the tendons at the lateral epicondyle; with tendinitis, use pressure only as tolerated.", ref: "Handbook 2.18, 2.19" },
    ],
  },
  "extensor-digitorum": {
    does: "The middle muscle of the back of the forearm, sending a tendon to each finger across the back of the hand. Used when you let go of something or type.",
    tight: "Aching on the back of the forearm and stiff fingers after typing or piano playing.",
    find: "The middle of the back of the forearm. Have the client lift the fingers and watch the tendons stand out on the back of the hand.",
    course: [
      { t: "Supine kata step 31 strokes the back of the forearm along the San Jiao channel, at SJ 4 and SJ 5.", ref: "Handbook 2.42" },
    ],
  },
  "extensor-carpi-ulnaris": {
    does: "A wrist extensor along the back of the ulna, on the little-finger side of the forearm. It works with the flexor carpi ulnaris in hammering movements.",
    tight: "Pain on the little-finger side of the back of the wrist.",
    find: "Along the back of the ulna, the little-finger side of the forearm. Its tendon is felt just beside the head of the ulna at the wrist.",
    course: [
      { t: "Supine kata step 31 strokes the back of the forearm.", ref: "Handbook 2.42" },
    ],
  },
  iliacus: {
    does: "A fan-shaped muscle lining the inside of the bowl of the pelvis, joining the psoas major as the iliopsoas. Used whenever you climb stairs or swing your leg forward to walk.",
    tight: "Like the psoas: a swayed low back and a hip that won't straighten fully after long sitting.",
    find: "Inside the bowl of the pelvis, just inside the iliac crest near the ASIS. Sink in gently with the client's knees bent.",
    course: [],
  },
  "gluteus-maximus": {
    does: "The bulk of the buttock and, by the book, the strongest muscle in the body. It does its main work when you stand up from a chair, climb stairs or run uphill.",
    tight: "Weakness makes climbing and rising from a chair hard and puts more load on the low back.",
    find: "The bulk of the buttock, from the sacrum and back of the ilium down and out to the iliotibial tract. It firms when the client squeezes the buttocks.",
    course: [
      { t: "Prone kata step 16 works the gluteal muscles, and step 18 the gluteal crease.", ref: "Handbook 2.39" },
    ],
  },
  "gluteus-medius": {
    does: "The upper outer buttock, between the iliac crest and the greater trochanter, partly under the gluteus maximus. It works with every step you take, holding your hips level while you stand on one leg.",
    tight: "Weakness makes the pelvis drop to the other side with each step; tightness aches over the side of the hip and outer buttock.",
    find: "The upper outer buttock, just below the iliac crest and above the greater trochanter. Have the client lift the leg out to the side while lying on the other side.",
    course: [
      { t: "Prone kata step 16 works the gluteal muscles.", ref: "Handbook 2.39" },
      { t: "The Gall Bladder channel runs over the side of the hip, through GB 29 and GB 30.", ref: "Meridian slide 4" },
    ],
  },
  "gluteus-minimus": {
    does: "The smallest and deepest of the three gluteals, under the gluteus medius. It partners with the medius to steady the pelvis when walking.",
    tight: "Pain that can run down the outside of the thigh and lower leg, easily mistaken for sciatica.",
    find: "Under the gluteus medius, in front of it, just behind the tensor fasciae latae and above the greater trochanter.",
    course: [
      { t: "Prone kata step 16 works the gluteal muscles.", ref: "Handbook 2.39" },
    ],
  },
  piriformis: {
    does: "A pear-shaped muscle deep in the buttock that starts inside the pelvis on the sacrum and runs out to the top of the femur. The sciatic nerve passes right beside it.",
    tight: "Deep buttock pain; the sciatic nerve runs right beside it, so a tight piriformis may go with pain down the back of the leg.",
    find: "Deep under the gluteus maximus on a line from the side of the sacrum to the top of the greater trochanter. Find the midpoint and press in slowly.",
    course: [
      { t: "Prone kata step 17 works the sciatic area at GB 30 (Huantiao); piriformis is felt in the gluteal kata.", ref: "Handbook 2.39, 4.25" },
      { t: "Art #19, sciatica, uses deep elbow work around the sciatic foramen, where the piriformis passes.", ref: "Handbook 2.58" },
    ],
  },
  "tensor-fasciae-latae": {
    does: "A small muscle at the front of the hip, just below the ASIS, that pulls on the iliotibial tract down the outside of the thigh. It works in walking and running to keep the leg in line.",
    tight: "Tightness along the outside of the thigh and the iliotibial tract, sometimes with pain at the outer knee in runners.",
    find: "Just below and behind the ASIS on the front of the hip. Have the client turn the leg in and lift it slightly.",
    course: [
      { t: "The Gall Bladder channel runs down the side of the thigh over the IT band and tensor fasciae latae.", ref: "Meridian slide 4" },
    ],
  },
  semitendinosus: {
    does: "An inner hamstring, named for its long cord-like tendon. With the other hamstrings it powers walking and running and lets you bend forward from the hips under control.",
    tight: "Tight hamstrings make it hard to touch the toes and pull on the low back; strains are common in sprinters.",
    find: "The back of the thigh toward the inside; its long, cord-like tendon stands out at the inner back of the knee when the client bends it.",
    course: [
      { t: "Prone kata steps 18 and 19 work the hamstring attachment at the gluteal crease, then the hamstrings along the Kidney, Bladder and Gall Bladder channels.", ref: "Handbook 2.39" },
    ],
  },
  semimembranosus: {
    does: "The other inner hamstring, broad and flat, lying under the semitendinosus. With the other hamstrings it works when you walk, run and bend forward.",
    tight: "As for the other hamstrings: tight backs of the thighs, limited forward bending, and a pull on the low back.",
    find: "Either side of the semitendinosus tendon at the inner back of the knee, deeper and broader.",
    course: [
      { t: "Prone kata step 19 works the hamstrings to the popliteal area at UB 40.", ref: "Handbook 2.39" },
    ],
  },
  "biceps-femoris-long-head": {
    does: "The outer hamstring's long head, from the sitting bone to the head of the fibula. It works hard at the start of each step and in sprinting.",
    tight: "The hamstring most often strained, with pain at the back of the thigh.",
    find: "The outer back of the thigh; its tendon stands out at the outer back of the knee on its way to the head of the fibula.",
    course: [
      { t: "Prone kata step 19 works the hamstrings along the Kidney, Bladder and Gall Bladder channels.", ref: "Handbook 2.39; Meridian slide 2" },
    ],
  },
  "biceps-femoris-short-head": {
    does: "The outer hamstring's short head, starting on the femur. Because it doesn't cross the hip, it isn't counted as a true hamstring.",
    tight: "Adds to tightness at the outer back of the knee.",
    find: "Under the long head in the lower outer back of the thigh, just above the knee.",
    course: [
      { t: "Prone kata step 19 works the hamstrings down to the popliteal area.", ref: "Handbook 2.39" },
    ],
  },
  sartorius: {
    does: "The 'tailor's muscle', a long strap from the ASIS diagonally across the front of the thigh to the inside of the knee. It works when you sit cross-legged or put one foot up on the other knee.",
    tight: "Rarely a problem on its own; it can ache along the inside of the knee.",
    find: "From the ASIS diagonally across the front of the thigh to the inner knee. Have the client put the heel of one foot on the other shin and feel it run across.",
    course: [
      { t: "Supine kata step 38 works the front of the thigh along the Liver, Spleen and Stomach channels.", ref: "Handbook 2.44" },
    ],
  },
  "rectus-femoris": {
    does: "The middle head of the quadriceps, down the front of the thigh, and the only one that crosses the hip. It is the one that works in kicking a ball.",
    tight: "Tightness tips the pelvis forward and makes the low back sway; strains happen in kicking and sprinting.",
    find: "Down the middle of the front of the thigh from just below the ASIS to the kneecap. Have the client straighten the knee and lift the leg.",
    course: [
      { t: "Supine kata step 38 works the quadriceps along the Liver, Spleen and Stomach channels, at ST 34 and SP 10.", ref: "Handbook 2.44" },
    ],
  },
  "vastus-lateralis": {
    does: "The quadriceps head on the outside of the thigh, under the iliotibial tract. With the other heads it works in rising from a chair, climbing stairs and squatting.",
    tight: "Tightness on the outside of the thigh and pain at the outer knee; it can pull the kneecap out of line.",
    find: "The outer front of the thigh, under the iliotibial tract. Have the client tighten the thigh with the knee straight.",
    course: [
      { t: "Supine kata step 38 works the quadriceps, and ST 34 sits above the outer corner of the kneecap.", ref: "Handbook 2.44" },
      { t: "The Gall Bladder channel runs down the outside of the thigh over it.", ref: "Meridian slide 4" },
    ],
  },
  "vastus-medialis": {
    does: "The quadriceps head on the inside of the thigh, forming the teardrop bulge above the inner knee. It helps keep the kneecap running straight in its groove.",
    tight: "Weakness lets the kneecap drift out, giving pain at the front of the knee.",
    find: "The teardrop bulge just above and inside the kneecap when the client tightens the thigh.",
    course: [
      { t: "Supine kata steps 38 and 39 work the quadriceps and four points around the kneecap, including SP 10 over this muscle.", ref: "Handbook 2.44" },
    ],
  },
  "vastus-intermedius": {
    does: "The deepest head of the quadriceps, lying directly on the front of the femur under the rectus femoris.",
    tight: "Adds to stiffness when bending the knee.",
    find: "It lies directly on the front of the femur under the rectus femoris and can't be felt on its own.",
    course: [
      { t: "Supine kata step 38 works the quadriceps.", ref: "Handbook 2.44" },
    ],
  },
  "adductor-longus": {
    does: "The most forward of the inner-thigh muscles, from the pubic bone to the middle of the femur. It works in squeezing the knees together, kicking across the body, and riding a horse.",
    tight: "The muscle most often hurt in a groin pull: pain high in the inner thigh near the pubic bone.",
    find: "With the client's knee bent and the leg turned out, the tight cord running from the pubic bone down the inner thigh is its tendon.",
    course: [
      { t: "A strain such as a groin pull: don't work directly on the site for at least six weeks.", ref: "Handbook 2.18" },
    ],
  },
  "adductor-brevis": {
    does: "A short adductor lying under the adductor longus, high in the inner thigh.",
    tight: "Adds to tightness in the inner thigh and the groin.",
    find: "Under the adductor longus, high in the inner thigh; it can't be felt on its own.",
    course: [],
  },
  "adductor-magnus": {
    does: "The largest and most powerful adductor, filling the back of the inner thigh. Its back part sits beside the hamstrings and works with them.",
    tight: "Tight inner thighs limit spreading the legs; it can also be strained in a groin pull.",
    find: "The bulk of the inner thigh behind the other adductors, down to the adductor tubercle just above the inner knee.",
    course: [
      { t: "Supine kata step 38 works the inner thigh along the Liver channel.", ref: "Handbook 2.44" },
    ],
  },
  gracilis: {
    does: "A slender strap, the most superficial muscle of the inner thigh, from the pubic bone to the inside of the upper tibia. It crosses both the hip and the knee.",
    tight: "Adds to tight inner thighs and an ache at the inner knee.",
    find: "The most superficial muscle of the inner thigh, from the pubic bone to the inside of the upper tibia; its tendon is felt at the inner back of the bent knee.",
    course: [
      { t: "Supine kata step 38 works the inner thigh along the Liver channel.", ref: "Handbook 2.44" },
    ],
  },
  "tibialis-anterior": {
    does: "The muscle right beside the shin bone on the outside. It lifts the toes clear of the ground with each step and lowers the foot gently after the heel strikes.",
    tight: "Overuse gives pain along the front of the shin (anterior shin splints); weakness makes the foot slap down when walking.",
    find: "Right beside the sharp front edge of the tibia, on the outside. Have the client pull the foot up and feel it bulge; its tendon stands out at the front of the ankle.",
    course: [
      { t: "Long Life point ST 36 sits on it below and outside the knee; supine kata step 40 presses it.", ref: "Handbook 2.44; Meridian slide 7" },
      { t: "Kata step 41 works three lines down the lower leg.", ref: "Handbook 2.44" },
    ],
  },
  "fibularis-peroneus-longus": {
    does: "On the outside of the lower leg along the fibula. Its tendon passes behind the outer ankle bone and crosses under the foot, helping steady the ankle on uneven ground.",
    tight: "Weakness goes with repeated ankle sprains; tightness aches along the outside of the lower leg.",
    find: "On the outside of the lower leg, from just below the head of the fibula down. Have the client turn the sole out and feel it work; its tendon passes behind the lateral malleolus.",
    course: [
      { t: "The Gall Bladder channel runs down the outside of the leg over it, through GB 34.", ref: "Meridian slide 4; Handbook 2.44" },
    ],
  },
  "fibularis-peroneus-brevis": {
    does: "Under the longus in the lower outside of the leg. Its tendon ends at the bump on the outside of the foot, and it guards against rolling the ankle.",
    tight: "Can be injured with the ankle in a rolled-ankle sprain; pain on the outside of the foot.",
    find: "Under the longus in the lower outside of the leg; its tendon runs behind the lateral malleolus to the bump on the outside of the foot (base of the fifth metatarsal).",
    course: [
      { t: "Supine kata step 42 circles the malleoli, where its tendon passes.", ref: "Handbook 2.45" },
    ],
  },
  gastrocnemius: {
    does: "The two-headed calf muscle, from above the back of the knee to the Achilles tendon. It does the push-off in walking, running and jumping.",
    tight: "Calf cramps, especially at night, and a tight Achilles that limits pulling the foot up.",
    find: "The two bulges of the upper calf, inner and outer heads, from just above the back of the knee down to the Achilles tendon. Have the client rise onto the toes.",
    course: [
      { t: "Prone kata step 20 works the gastrocnemius along the Kidney, Bladder (lighter pressure) and Gall Bladder channels, at UB 57.", ref: "Handbook 2.40" },
      { t: "Step 21 works the Achilles tendon between the ankle bones.", ref: "Handbook 2.40" },
    ],
  },
  soleus: {
    does: "The broad, flat calf muscle under the gastrocnemius, sharing the Achilles tendon. It works when you stand still, keeping you from swaying forward over your feet.",
    tight: "A tight, aching lower calf and Achilles; limits squatting with the heels down.",
    find: "Either side of the gastrocnemius in the lower half of the calf. With the knee bent, have the client press the ball of the foot down.",
    course: [
      { t: "Prone kata steps 20 and 21 work the calf and the Achilles tendon it shares.", ref: "Handbook 2.40" },
    ],
  },
  "tibialis-posterior": {
    does: "The deepest muscle of the calf, against the bones and the membrane between them. Its tendon passes behind the inner ankle bone into the sole and helps hold up the arch.",
    tight: "Repeated pulling of its tendon is the main cause of shin splints along the inner shin; weakness lets the arch fall.",
    find: "Deep in the calf; it can't be felt directly. Its tendon passes just behind the medial malleolus when the client turns the sole in.",
    course: [
      { t: "The Liver and Spleen channels run up the inside of the lower leg over it, through SP 6.", ref: "Meridian slide 6; Handbook 2.44" },
      { t: "Kata step 42 circles the medial malleolus at KD 3 and KD 6, where its tendon passes.", ref: "Handbook 2.45" },
    ],
  },
};

/*
 * Review questions for each region tour (tested in the study guide), in the style of the muscle worksheets
 * (Handbook 4.6-4.46). Answers follow each muscle's action in Netter; `mus` names the muscles a
 * question is about, and its plates are the question's reference unless it gives its own `ref`.
 * Review card keys are rq:<region>-<id>.
 */
Atlas.REGION_CHECKS = {
  neck: [
    { id: "scm", q: "What does the sternocleidomastoid do working on one side, and on both sides together?", a: "One side bends the head toward its own shoulder and turns the face up to the other side. Both together flex the neck.", x: ["One side bends the head toward the other shoulder and turns the face to its own side. Both together extend the head.","One side lifts the shoulder blade and tilts the glenoid down. Both together extend and brace the neck.","One side turns the face toward its own side and extends the head. Both together extend the neck."], mus: ["sternocleidomastoid"] },
    { id: "splenius", q: "Which way does the splenius capitis turn the face, and what do both sides do together?", a: "Toward its own side. Both together extend the head.", x: ["Toward the other side. Both together flex the neck.","Down to its own side. Both together flex the head.","Up to the other side. Both together lift the ribs."], mus: ["splenius-capitis"] },
    { id: "subocc", q: "Which small muscles under the back of the skull extend the head and turn it?", a: "The suboccipitals, such as rectus capitis posterior major, which extends the head and turns it to its own side, and obliquus capitis inferior, which turns the atlas.", x: ["The scalenes, such as anterior scalene, which bends the neck and raises the first rib, and posterior scalene, which raises the second rib.","The prevertebrals, such as rectus capitis anterior, which flexes the head, and rectus capitis lateralis, which flexes and stabilizes it.","The hyoid muscles, such as sternohyoid, which pulls the hyoid down, and omohyoid, which steadies the hyoid after swallowing."], mus: ["rectus-capitis-posterior-major", "obliquus-capitis-inferior"] },
  ],
  shoulder: [
    { id: "cuff", q: "Name the four rotator cuff muscles. What do they do together?", a: "Supraspinatus, infraspinatus, teres minor and subscapularis. Together they hold the head of the humerus in the glenoid.", x: ["Supraspinatus, infraspinatus, teres major and subscapularis. Together they hold the head of the humerus in the glenoid.","Deltoid, infraspinatus, teres minor and latissimus dorsi. Together they lift the arm out to the side.","Supraspinatus, rhomboid major, teres major and pectoralis minor. Together they hold the scapula to the chest wall."], mus: ["supraspinatus", "infraspinatus", "teres-minor", "subscapularis"] },
    { id: "cuff-rot", q: "Which cuff muscles turn the arm out, and which one turns it in?", a: "Infraspinatus and teres minor turn it out (lateral rotation). Subscapularis turns it in (medial rotation).", x: ["Subscapularis and teres minor turn it out (lateral rotation). Infraspinatus turns it in (medial rotation).","Supraspinatus and subscapularis turn it out (lateral rotation). Teres minor turns it in (medial rotation).","Infraspinatus and subscapularis turn it out (lateral rotation). Supraspinatus turns it in (medial rotation)."], mus: ["infraspinatus", "teres-minor", "subscapularis"] },
    { id: "abduct", q: "Which muscle starts lifting the arm out to the side, and which carries it on?", a: "Supraspinatus starts abduction; the deltoid carries it on.", x: ["Deltoid starts abduction; the supraspinatus carries it on.","Infraspinatus starts abduction; teres minor carries it on.","Teres major starts abduction; the latissimus carries it on."], mus: ["supraspinatus", "deltoid"] },
    { id: "blade", q: "Which muscles move the shoulder blade?", a: "Trapezius, levator scapulae, rhomboid major and minor, serratus anterior and pectoralis minor.", x: ["Deltoid, supraspinatus, infraspinatus, teres minor, subscapularis and teres major.","Pectoralis major, coracobrachialis, biceps brachii, brachialis and triceps brachii.","Splenius capitis, scalenes, sternocleidomastoid, erector spinae and quadratus lumborum."], mus: ["trapezius", "levator-scapulae", "rhomboid-major", "rhomboid-minor", "serratus-anterior", "pectoralis-minor"], ref: "Netter plates 3-9, 3-18, 3-24" },
  ],
  back: [
    { id: "erector", q: "Which muscle group is the main extensor of the back, and how do its fibers run?", a: "The erector spinae: iliocostalis, longissimus and spinalis. Its fibers run up and down beside the spine.", x: ["The rotator cuff: supraspinatus, infraspinatus and teres minor. Its fibers run out sideways to the humerus.","The abdominals: rectus abdominis and the two obliques. Its fibers run up and down the front of the belly.","The scalenes: anterior, middle and posterior scalene. Its fibers run down from the neck to the first ribs."], mus: ["iliocostalis", "longissimus", "spinalis"] },
    { id: "erector-one", q: "What do the erector spinae do when only one side works?", a: "Bend the spine and head toward that side.", x: ["Turn the spine and head to the other side.","Flex the spine and draw the head forward.","Lift the ribs on that side to aid breathing."], mus: ["iliocostalis", "longissimus", "spinalis"] },
    { id: "ql", q: "What does quadratus lumborum do, and what does it steady when you breathe in?", a: "It extends the spine and bends it to its own side, and it anchors rib 12 during inspiration.", x: ["It flexes the trunk and compresses the abdomen, and it lifts rib 1 during inspiration.","It flexes the hip and rotates the spine, and it pulls rib 12 up during expiration.","It rotates the trunk to the other side, and it raises the first rib during inspiration."], mus: ["quadratus-lumborum"] },
  ],
  core: [
    { id: "wall", q: "Name the four muscles of the front abdominal wall.", a: "Rectus abdominis, external oblique, internal oblique and transversus abdominis.", x: ["Rectus abdominis, external oblique, quadratus lumborum and psoas major.","Rectus abdominis, serratus anterior, pectoralis major and the diaphragm.","Rectus femoris, external oblique, latissimus dorsi and the iliacus."], mus: ["rectus-abdominis", "external-abdominal-oblique", "internal-abdominal-oblique", "transversus-abdominis"] },
    { id: "rectus", q: "What does rectus abdominis do?", a: "Flexes the trunk and compresses the abdomen.", x: ["Extends the trunk and bends it to one side.","Rotates the trunk and lifts the lower ribs.","Flexes the hip and tilts the pelvis forward."], mus: ["rectus-abdominis"] },
    { id: "diaphragm", q: "What does the diaphragm do when you breathe in?", a: "It contracts and pulls its central tendon down and forward, making the chest larger.", x: ["It relaxes and lets its central tendon rise up and back, making the chest larger.","It contracts and pulls its central tendon up toward the neck, making the chest smaller.","It contracts and lifts the first two ribs, making the chest wider at the top."], mus: ["diaphragm"] },
    { id: "psoas", q: "What do psoas major and iliacus do together?", a: "Flex the hip, working as the iliopsoas. Psoas major also bends the lumbar spine sideways and helps flex the trunk.", x: ["Extend the hip, working as the iliopsoas. Psoas major also extends the lumbar spine and anchors rib 12.","Abduct the hip, working as the iliotibial band. Psoas major also rotates the lumbar spine to the other side.","Adduct the hip, working as the iliopsoas. Iliacus also flexes the knee and turns the thigh outward."], mus: ["psoas-major", "iliacus"] },
  ],
  forearm: [
    { id: "elbow-flex", q: "Which three muscles flex the elbow?", a: "Biceps brachii, brachialis and brachioradialis.", x: ["Triceps brachii, anconeus and coracobrachialis.","Coracobrachialis, deltoid and pectoralis major.","Teres major, latissimus dorsi and triceps brachii."], mus: ["biceps-brachii", "brachialis", "brachioradialis"] },
    { id: "biceps", q: "Besides flexing the elbow, what does biceps brachii do?", a: "It supinates the flexed forearm, and weakly flexes the shoulder.", x: ["It pronates the flexed forearm, and weakly extends the shoulder.","It extends the wrist, and weakly abducts the shoulder.","It pronates the forearm, and steadies the abducted humerus."], mus: ["biceps-brachii"] },
    { id: "triceps", q: "Which muscle is the main extensor of the elbow?", a: "Triceps brachii.", x: ["Biceps brachii.","Brachioradialis.","Coracobrachialis."], mus: ["triceps-brachii"] },
  ],
  hip: [
    { id: "hams", q: "Name the hamstrings, and the two joints they move.", a: "Biceps femoris, semitendinosus and semimembranosus. They extend the hip and flex the knee.", x: ["Rectus femoris, vastus lateralis and vastus medialis. They flex the hip and extend the knee.","Biceps femoris, semitendinosus and semimembranosus. They flex the hip and extend the knee.","Gracilis, adductor longus and adductor brevis. They adduct the hip and extend the knee."], mus: ["biceps-femoris-long-head", "semitendinosus", "semimembranosus"] },
    { id: "quad", q: "How does the quadriceps reach the tibia?", a: "Its tendon attaches to the patella, and the patellar ligament carries on to the tibial tuberosity.", x: ["Its tendon wraps behind the knee, and the popliteal ligament carries on to the head of the fibula.","Its tendon attaches to the head of the fibula, and the iliotibial band carries on to the tibia.","Its tendon joins the pes anserinus, and inserts on the medial surface of the upper tibia."], mus: ["rectus-femoris", "vastus-lateralis"] },
    { id: "two-joint", q: "Which two muscles on the front of the thigh cross both the hip and the knee?", a: "Rectus femoris, which extends the knee and helps flex the hip, and sartorius, which flexes both.", x: ["Vastus lateralis, which extends the knee and flexes the hip, and gracilis, which flexes both.","Rectus femoris, which flexes the knee and extends the hip, and sartorius, which extends both.","Vastus medialis, which extends the knee and the hip, and tensor fasciae latae, which flexes both."], mus: ["rectus-femoris", "sartorius"] },
    { id: "gracilis", q: "Which adductor also crosses the knee?", a: "Gracilis. It adducts the hip and flexes the knee.", x: ["Pectineus. It adducts the hip and flexes the knee.","Adductor longus. It adducts the hip and extends the knee.","Sartorius. It adducts the hip and extends the knee."], mus: ["gracilis"] },
    { id: "glut-med", q: "What does gluteus medius do when you stand on one leg?", a: "It keeps the pelvis level. It also abducts and medially rotates the hip.", x: ["It lets the pelvis drop. It also adducts and laterally rotates the hip.","It extends the hip to push off. It also laterally rotates the thigh.","It locks the knee straight. It also flexes and adducts the hip."], mus: ["gluteus-medius"] },
    { id: "piriformis", q: "What does piriformis do?", a: "Laterally rotates the extended hip, abducts the flexed hip, and steadies the head of the femur in its socket.", x: ["Medially rotates the extended hip, adducts the flexed hip, and steadies the head of the femur in its socket.","Flexes the hip and the trunk, bends the lumbar spine sideways, and steadies the trunk when sitting.","Extends the hip, laterally rotates the flexed knee, and holds the knee straight when standing."], mus: ["piriformis"] },
  ],
  leg: [
    { id: "calf", q: "Which muscles reach the heel through the calcaneal (Achilles) tendon, and what do they do?", a: "Gastrocnemius and soleus, with the small plantaris. They plantarflex the ankle.", x: ["Tibialis anterior and fibularis tertius, with extensor hallucis. They dorsiflex the ankle.","Gastrocnemius and soleus, with the small popliteus. They dorsiflex the ankle.","Fibularis longus and fibularis brevis, with the small popliteus. They evert the foot."], mus: ["gastrocnemius", "soleus", "plantaris"] },
    { id: "gastroc", q: "Which calf muscle also crosses the knee, and what does it do there?", a: "Gastrocnemius. It flexes the knee.", x: ["Soleus. It flexes the knee.","Gastrocnemius. It extends the knee.","Tibialis posterior. It locks the knee."], mus: ["gastrocnemius"] },
    { id: "tib-ant", q: "What does tibialis anterior do?", a: "Dorsiflexes and inverts the foot.", x: ["Plantarflexes and everts the foot.","Plantarflexes and inverts the foot.","Dorsiflexes and everts the foot."], mus: ["tibialis-anterior"] },
  ],
};

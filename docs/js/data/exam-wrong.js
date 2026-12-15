/*
 * Written wrong answers for the practice exams, for fact cards whose wrong options can't be
 * borrowed from other cards without the topic or the card's own name giving the answer away
 * (exam.js). Keyed by review card key, then by fact label: three answers each, clearly wrong by
 * the course, about the same part of the body or the same kind of thing as the right answer,
 * and about as long. Question cards carry theirs as x in their own data files instead.
 */
window.Atlas = window.Atlas || {};

Atlas.EXAM_WRONG = {
  "p:LV3": {
    "Used for": ["Grief (Metal, Lung): a useful point for invigorating the body.", "Fear (Water, Kidney): a useful point for strengthening the spine.", "Pensiveness (Earth, Spleen): a useful point for focusing on the hara."]
  },
  "p:YINTANG": {
    "Used for": ["Anger (Wood, Liver): with Liver 3, moves Liver Qi outward.", "Grief (Metal, Lung): with Lung 1, invigorates the body.", "Fear (Water, Kidney): with Line 1, strengthens the spine."]
  },
  "k:1": {
    "Points pressed": ["GB20 Wind Pool, Feng Chi, Shu Points", "HTJJ Huato Jiaji, SI11 Celestial Gathering", "SI11 Celestial Gathering, Tian Zong"]
  },
  "k:43": {
    "Points pressed": ["GB30 Huantiao", "GB29 Ju Liao", "KD1 Bubbling Spring, Yong Quan"]
  },
  "k:53": {
    "Points pressed": ["Greater Yang, Taiyang", "LI11 Pool at the Crook, Qu Chi", "Yintang"]
  },
  "art:10": {
    "Where you work": ["Back from the base of the skull to T7; Side of the nose and cheek; Inner back of the legs; Chest: beside the breastbone", "Back from T7 down to the end of the spine; Around the ears; Inner arms and palms; Chest: under the collarbones", "Shoulder blades and the top of the shoulders; Scalp and back of the neck; Soles of the feet; Abdomen: below the ribs only"]
  },
  "art:13": {
    "Where you work": ["Beside the spine from T7 to the sacrum only; Side of the nose and cheek; The jaw; Scalp; Feet", "Between the shoulder blades; The forehead; Around the ears; Inner arms; Abdomen", "Beside the spine from the sacrum to the base of the skull; The throat; Inside of the knees; Hands; Chest"]
  },
  "art:20": {
    "Condition": ["Shoulder dislocation", "Stiffness of the jaw", "Weakness of the arm"]
  },
  "p:LV2": {
    "Where": ["On the sole, a spot in the center of the foot, worked with the thumb or elbow.", "Below the lateral malleolus, where the ankle rotation starts.", "Between the 4th and 5th toes, where the strokes along the phalanges begin."]
  },
  "p:BITONG": {
    "Where": ["The temples.", "The lateral elbow.", "Between the eyebrows."]
  },
  "p:HTJJ": {
    "Where": ["Kata Line 2, the inner Bladder line on the longissimus.", "Kata Line 3, the outer Bladder line beside the scapula.", "The midline of the back, on the spinous processes."]
  },
  "p:SHU": {
    "Where": ["Kata Line 1, alongside the spinous processes of the spine.", "Kata Line 3, the outer Bladder line beside the scapula's inner edge.", "The midline of the back, directly on each spinous process."]
  },
  "k:3": {
    "Points pressed": ["GB20 Wind Pool, Feng Chi, Shu Points", "HTJJ Huato Jiaji, SI11 Celestial Gathering", "SI11 Celestial Gathering, Tian Zong"]
  },
  "tx:pain-damp": {
    "How it feels": ["Sharp, stabbing, fixed; bruising", "Hot, red, burning; inflammation", "Wandering, shifting, comes and goes; tingling"],
    "Worse with": ["Cold weather and cold drinks", "Hot weather and spicy food", "Rest and keeping still"]
  },
  "tx:path-summerheat": {
    "Signs": ["From dry heat, usually in late summer or autumn: dry cough, dry skin, thirst and cracked lips.", "From cold with damp, usually in winter or early spring: chills, stiff joints, pale skin and no sweating.", "From summer wind, usually in spring or early summer: sudden fever, shifting pains, itching and a stiff neck."]
  },
  "bn:pelvis": {
    "Bones": ["Coxal (hip) bone, Ilium, Femur, Patella", "Ilium, Ischium, Pubis, Tibia", "Coxal (hip) bone, Scapula, Ischium, Clavicle"]
  },
  "tm:pose-western": {
    "The pose": ["Standing upright and facing forward, arms raised above the head with the palms forward, legs together with the feet slightly apart and pointing forward.", "Standing upright and facing forward, arms hanging at the sides with the palms facing back, legs wide apart with the feet turned out to the sides.", "Lying face down with the head turned, arms resting at the sides with the palms up, legs together with the feet pointing inward."]
  },
  "tm:plane-sag": {
    "How it divides the body": ["A horizontal plane that divides the body into upper and lower parts. The midsagittal plane runs exactly through the navel.", "A vertical plane that divides the body into front and back parts. The midsagittal plane runs exactly through the ears.", "A slanted plane that divides the body into left and right halves at an angle. The midsagittal plane is any diagonal cut."]
  },
  "tm:plane-fro": {
    "How it divides the body": ["A vertical plane that divides the body into left and right parts. The figures on this site are drawn in it.", "A horizontal plane that divides the body into upper and lower parts. The figures on this site are drawn in it.", "A slanted plane that divides the body into two unequal parts at an angle. The figures on this site are drawn in it."]
  },
  "tm:plane-tra": {
    "How it divides the body": ["A vertical plane that divides the body into front and back parts.", "A vertical plane that divides the body into left and right parts.", "A slanted plane that divides the body into two unequal parts."]
  },
  "lm:maxsinus": {
    "Where you feel it": ["An air space inside the frontal bone, above the eyebrows. You feel the bone over it, just above the inner end of each eyebrow; the mark sits there.", "An air space inside the mastoid process, behind the ear. You feel the bone over it, just behind the earlobe; the mark sits there.", "An air space inside the sphenoid bone, behind the eyes. You can't feel the bone over it from outside; the mark sits at the temple."]
  },
  "lm:scap_spine": {
    "Where you feel it": ["The ridge along the front of the shoulder blade, running from the coracoid process toward the armpit.", "The edge of the shoulder blade nearest the spine, running from the superior angle to the inferior angle.", "The ridge along the top of the collarbone, running from the sternum toward the acromion."]
  },
  "lm:spur": {
    "Where you feel it": ["A normal part of every skeleton: the smooth back of the heel, where the Achilles tendon attaches. The mark shows where that tendon meets the bone, high on the heel's tuberosity.", "An abnormality, not part of a normal skeleton: a calcified bump on top of the foot. The mark shows where one forms, over the joint between the talus and the navicular.", "A normal part of every skeleton: the bony knob on the inside of the ankle. The mark shows where it sits, at the lower end of the tibia above the heel."]
  },
  "lm:ulnar_styloid": {
    "Where you feel it": ["The small bony point on the thumb side of the wrist. The radial styloid is its partner on the little-finger side.", "The bony point of the elbow, at the back of the arm. The radial head is its partner on the thumb side.", "The round bump on the back of the hand below the little finger. The scaphoid is its partner on the thumb side."]
  },
  "kn:bones": {
    "Bones": ["femur (condyles) and fibula (head), with the patella in front", "tibia (condyles) and fibula (head), with the patella behind", "femur (condyles) and tibia (condyles), with the fibula in front"],
    "Joint type": ["synovial, uniaxial pivot", "synovial, multiaxial ball-and-socket", "cartilaginous, slightly movable"]
  },
  "kn:cartilage": {
    "Menisci": ["anterior meniscus, posterior meniscus", "medial meniscus, patellar meniscus", "tibial meniscus, femoral meniscus"],
    "Which tears more often": ["The lateral meniscus, which is C-shaped and attached to the fibular collateral ligament", "The lateral meniscus, which is O-shaped and moves freely, away from the ligaments", "The medial meniscus, which is O-shaped and attached to the anterior cruciate ligament"]
  },
  "kn:ligaments": {
    "Collateral ligaments": ["tibial (lateral) collateral, fibular (medial) collateral", "anterior collateral, posterior collateral", "patellar collateral, femoral collateral"],
    "Cruciate ligaments": ["medial cruciate (MCL), lateral cruciate (LCL)", "anterior cruciate (ACL), medial cruciate (MCL)", "superior cruciate (SCL), inferior cruciate (ICL)"],
    "In front": ["The hamstring tendon to the patella, then the patellar ligament to the tibia", "The patellar ligament to the patella, then the quadriceps tendon to the tibia", "The quadriceps tendon to the tibia, then the patellar ligament to the fibula"]
  },
  "kn:injury": {
    "The ACL": ["Stronger than the PCL; tears in a fall onto a bent knee; tested by the posterior drawer sign", "Weaker than the PCL; tears from a blow to the outside of the knee; tested by tapping the patella", "Stronger than the PCL; tears in deep squatting; tested by the anterior drawer sign"],
    "The unhappy triad": ["PCL, fibular collateral ligament and lateral meniscus torn together", "ACL, PCL and the patellar ligament torn together", "Medial meniscus, lateral meniscus and PCL torn together"]
  },
  "mv:neck:flex": {
    "Main movers": ["Splenius capitis", "Upper trapezius", "Levator scapulae"]
  },
  "mv:back:rotate": {
    "Main movers": ["Iliocostalis, Longissimus", "Quadratus lumborum, Psoas major", "Latissimus dorsi, Serratus posterior inferior"]
  },
  "mv:core:brace": {
    "Main movers": ["Diaphragm, External intercostals, Internal intercostals, Quadratus lumborum", "Psoas major, Iliacus, Quadratus lumborum, Rectus femoris", "Iliocostalis, Longissimus, Spinalis, Multifidi"]
  },
  "mv:core:rotate": {
    "Main movers": ["Rectus abdominis, Transversus abdominis", "Quadratus lumborum, Psoas major", "Rectus abdominis, External abdominal oblique"]
  },
  "mv:forearm:supinate": {
    "Main movers": ["Pronator teres, Pronator quadratus", "Supinator, Triceps brachii", "Brachialis, Pronator teres"]
  },
  "mv:forearm:pronate": {
    "Main movers": ["Supinator, Biceps brachii", "Pronator teres, Brachialis", "Pronator quadratus, Anconeus"]
  },
  "mv:hip:h-add": {
    "Main movers": ["Gluteus medius, Gluteus minimus, Tensor fasciae latae", "Adductor longus, Adductor brevis, Sartorius", "Adductor magnus, Piriformis, Iliacus"]
  },
  "mv:hip:k-flex": {
    "Main movers": ["Rectus femoris, Vastus lateralis, Vastus medialis, Vastus intermedius, Sartorius, Tensor fasciae latae, Iliacus", "Gluteus maximus, Semitendinosus, Semimembranosus, Biceps femoris, long head, Piriformis, Tibialis anterior, Soleus", "Rectus femoris, Vastus medialis, Biceps femoris, short head, Gracilis, Adductor magnus, Tibialis anterior, Fibularis longus"]
  },
  "cx:headache": {
    "The Western view": ["Tight muscles at the front of the throat: sternohyoid, omohyoid, thyrohyoid and the platysma. Often linked to talking and singing.", "Tight muscles between the shoulder blades and ribs: rhomboids, serratus anterior, the intercostals and the diaphragm. Often linked to shallow breathing.", "Tight muscles of the chest and upper arm: pectoralis major, biceps brachii, deltoid and coracobrachialis. Often linked to heavy lifting."],
    "The Chinese medicine view": ["Headaches are often read through Cold (slow, fixed, with chills) or deficient Kidney Qi from fear sinking to the feet. The foot points that warm the Kidneys sit right under the tight Western muscles.", "Headaches are often read through Dryness (with thirst) or weak Lung Qi from grief collecting in the chest. The chest points that moisten the Lungs sit right over the tight Western muscles.", "Headaches are read through the Ren vessel, which runs up the back of the head, and stuck Ren Qi from sadness rising to the skull. The belly points that move Ren sit right over the tight Western muscles."]
  },
  "cx:back": {
    "The Western view": ["Strain of the rectus abdominis and external oblique, inflamed rib joints, or a bruised breastbone.", "Strain of the hamstrings and calf muscles, irritated knee joints, or a nerve pinched at the ankle.", "Strain of the trapezius and rhomboids, irritated neck joints, or a disc pressing on a cranial nerve."],
    "The Chinese medicine view": ["The low back is the home of the Liver and the Hun. A hot, throbbing low back can mean excess Liver Fire; anger and tight tendons show along the spine. The Gall Bladder channel and the arm's Shu points run right over the Western muscles.", "The low back is the home of the Lungs and the Po. A dry, tight low back can mean deficient Wei Qi; grief and shallow breathing show along the spine. The Lung channel and the Ren points run right over the Western muscles.", "The low back is the home of the Heart and the Shen. A restless, burning low back can mean excess Heart Fire; joy and poor sleep show along the spine. The Heart channel and the Du points of the head run right over the Western muscles."]
  },
  "cx:shoulder": {
    "The Western view": ["Tight lower trapezius and rhomboids, or irritated rotator cuff muscles: supraspinatus, infraspinatus, teres major and deltoid.", "Tight upper trapezius and levator scapulae, or irritated rotator cuff muscles: biceps, triceps, teres major and pectoralis major.", "Tight sternocleidomastoid and scalenes, or irritated rotator cuff muscles: supraspinatus, latissimus dorsi, deltoid and subscapularis."],
    "The Chinese medicine view": ["The Heart channel covers the back of the shoulder, and the kata's triceps lines follow the Heart, Lung and Pericardium. Stress and fear make Kidney Qi sink, and the handout points to the front of the chest.", "The Stomach channel covers the back of the shoulder, and the kata's triceps lines follow the Stomach, Spleen and Kidney. Grief and worry knot the Lung Qi, and the handout points to the lower back.", "The Gall Bladder channel covers the back of the shoulder, and the kata's triceps lines follow the Gall Bladder, Liver and Urinary Bladder. Joy scatters the Heart Qi, and the handout points to the soles of the feet."]
  },
  "cx:stress": {
    "The Western view": ["A stress response driven by the parasympathetic nervous system. Relaxation shifts the body toward sympathetic 'rest and digest'.", "A stress response driven by the somatic nervous system. Relaxation shifts the body toward the spinal cord's reflexes.", "A hormone shortage driven by the thyroid gland. Relaxation shifts the body toward a faster metabolism and growth."],
    "The Chinese medicine view": ["Sleep belongs to the Hun, which the Lungs house and Qi anchors by day. Every emotion strains the Heart alone, so the strongest feeling changes nothing.", "Sleep belongs to the Yi, which the Spleen houses and Damp anchors at night. Every emotion strains the same organ, so always treat the belly first.", "Sleep belongs to the Zhi, which the Kidneys house and Jing anchors by day. Emotions don't touch the organs, so focus on the tightest muscle."]
  },
  "cx:digest": {
    "The Western view": ["The lungs and diaphragm: breathing, gas exchange, and the diaphragm's sensitivity to stress.", "The kidneys and bladder: filtering, storing urine, and the bladder's sensitivity to cold.", "The heart and arteries: circulation, blood pressure, and the heart's sensitivity to stress."],
    "The Chinese medicine view": ["Digestion belongs to the Liver and Gall Bladder, the Wood phase. Anger 'knots' the Liver's Qi; Wind clogs it. LV 2, a Long Life point, sits in the depths of the foot.", "Digestion belongs to the Lung and Large Intestine, the Metal phase. Grief 'knots' the Lung's Qi; Dryness clogs it. LI 11, a Long Life point, sits in the depths of the arm.", "Digestion belongs to the Kidney and Urinary Bladder, the Water phase. Fear 'knots' the Kidney's Qi; Cold clogs it. KD 1, a Long Life point, sits in the depths of the leg."]
  },
};

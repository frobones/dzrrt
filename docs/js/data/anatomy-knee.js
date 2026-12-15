/*
 * The knee, for the Anatomy tab's Knee panel: the structures Handbook 4.54 asks for (cartilage,
 * ligaments, tendons and bones), from Netter plates 2-17 and 2-18, in our own words.
 *
 * KNEE_GROUPS: what each kind is called and its color on the 3D body.
 * KNEE_STAGES: the steps that peel the knee from the outside in, each with where it is seen from.
 * KNEE_PARTS: id, n (name), aka (other name), sys (its group), kind (what it is, when not simply that), joins (what it attaches), does,
 * note, ref; parts, its pieces in models/knee.glb; home, the stage that shows it best, and last,
 * the last stage it is still there; v, the side to see it from ([x, y, z]: +x is the outer side
 * of this left knee, +y up, +z the front).
 */
window.Atlas = window.Atlas || {};

Atlas.KNEE_GROUPS = {
  bone: { n: "Bones", one: "Bone", color: 0xe9e1cf }, cartilage: { n: "Cartilage", one: "Cartilage", color: 0x6fa8c9 },
  ligament: { n: "Ligaments", one: "Ligament", color: 0x8fb39a }, tendon: { n: "Tendons", one: "Tendon", color: 0xc98f6b },
};

Atlas.KNEE_STAGES = [
  { n: "Whole knee", v: [0.25, 0.1, 1] },
  { n: "Capsule off", v: [0.25, 0.1, 1] },
  { n: "Inside", v: [0.15, 0.1, -1] },
  { n: "Femur off", v: [0, 1, 0.75] },
];

Atlas.KNEE_PARTS = [
  { id: "femur", n: "Femur", aka: "Thigh bone", sys: "bone", joins: "Its two rounded condyles sit on the top of the tibia.", does: "Carries the body's weight down to the tibia. When the knee is fully straight it turns inward a little and the ligaments tighten, which locks the knee.",
    ref: "Netter plates 2-17, 2-18", parts: ["Femur"], home: 0, last: 2, v: [0.25, 0.1, 1] },
  { id: "tibia", n: "Tibia", aka: "Shin bone", sys: "bone", joins: "Its flat top carries the two menisci and meets the condyles of the femur.", does: "The weight-bearing bone of the lower leg. The patellar ligament pulls on the bump at its front, the tibial tuberosity.",
    ref: "Netter plates 2-17, 2-18", parts: ["Tibia"], home: 0, last: 3, v: [0.25, 0.1, 1] },
  { id: "fibula", n: "Fibula", sys: "bone", joins: "Its head sits against the outer side of the tibia, below the knee joint itself.", does: "Bears no weight. Its head anchors the fibular collateral ligament.",
    ref: "Netter plates 2-17, 2-18", parts: ["Fibula"], home: 0, last: 3, v: [1, 0.1, 0.4] },
  { id: "patella", n: "Patella", aka: "Kneecap", sys: "bone", joins: "Sits in the quadriceps tendon, in front of the femur.", does: "The body's largest sesamoid bone (a bone inside a tendon). It is part of the mechanism that straightens the knee.",
    ref: "Netter plates 2-17, 2-18", parts: ["Patella"], home: 0, last: 1, v: [0.25, 0.1, 1] },
  { id: "medmen", n: "Medial meniscus", sys: "cartilage", joins: "Lies on the inner side of the top of the tibia, and attaches to the tibial collateral ligament.", does: "A C-shaped disc of fibrocartilage that deepens the joint surface and cushions it.", note: "Tears often.",
    ref: "Netter plate 2-18", parts: ["Medial meniscus", "Anterior meniscotibial ligament (Medial meniscus)", "Posterior meniscotibial ligament (Medial meniscus)"], home: 3, last: 3, v: [0, 1, 0.75] },
  { id: "latmen", n: "Lateral meniscus", sys: "cartilage", joins: "Lies on the outer side of the top of the tibia.", does: "Cushions the joint like the medial meniscus, but is smaller and closer to a full circle.",
    ref: "Netter plate 2-18", parts: ["Lateral meniscus", "Anterior meniscotibial ligament (Lateral meniscus)", "Posterior meniscotibial ligament (Lateral meniscus)"], home: 3, last: 3, v: [0, 1, 0.75] },
  { id: "acl", n: "Anterior cruciate ligament", aka: "ACL", sys: "ligament", joins: "From the front of the middle of the tibia's top, up to the lateral condyle of the femur.", does: "Stops the femur slipping backward on the tibia, which is the same as the tibia sliding forward.", note: "Weaker than the PCL. It tears in hyperextension, or when the knee twists over a planted foot.",
    ref: "Netter plate 2-18", parts: ["Anterior cruciate ligament"], home: 2, last: 3, v: [-0.35, 0.3, 1] },
  { id: "pcl", n: "Posterior cruciate ligament", aka: "PCL", sys: "ligament", joins: "From the back of the middle of the tibia's top, up to the medial condyle of the femur.", does: "Stops the femur slipping forward on the tibia.", note: "Shorter and stronger than the ACL.",
    ref: "Netter plate 2-18", parts: ["Posterior cruciate ligament"], home: 2, last: 3, v: [0.15, 0.1, -1] },
  { id: "tcl", n: "Tibial collateral ligament", aka: "Medial collateral", sys: "ligament", joins: "From the medial epicondyle of the femur to the medial condyle of the tibia.", does: "Limits straightening, and stops the leg bending outward (abduction).", note: "Attached to the medial meniscus. Torn together with it and the ACL, it makes the \"unhappy triad\".",
    ref: "Netter plate 2-18", parts: ["Superficial part of tibial collateral ligament", "Deep part of tibial collateral ligament"], home: 1, last: 1, v: [-1, 0.1, 0.35] },
  { id: "fcl", n: "Fibular collateral ligament", aka: "Lateral collateral", sys: "ligament", joins: "From the lateral epicondyle of the femur to the head of the fibula.", does: "Limits straightening, and stops the leg bending inward (adduction).",
    ref: "Netter plate 2-18", parts: ["Fibular collateral ligament"], home: 1, last: 1, v: [1, 0.1, 0.2] },
  { id: "patlig", n: "Patellar ligament", sys: "ligament", joins: "From the patella to the tibial tuberosity.", does: "Passes the pull of the quadriceps on to the tibia, to straighten the knee.",
    ref: "Netter plate 2-18", parts: ["Patellar ligament"], home: 0, last: 1, v: [0.25, 0.1, 1] },
  { id: "transverse", n: "Transverse ligament", sys: "ligament", joins: "Runs between the fronts of the two menisci.", does: "Ties the menisci together and steadies them.",
    ref: "Netter plate 2-18", parts: ["Transverse ligament of knee"], home: 3, last: 3, v: [0, 0.8, 1] },
  { id: "oblique", n: "Oblique popliteal ligament", sys: "ligament", joins: "From the semimembranosus tendon across the back of the knee.", does: "Limits overstraightening and outward rotation.",
    ref: "Netter plate 2-18", parts: ["Oblique popliteal ligament"], home: 0, last: 0, v: [-0.15, 0.1, -1] },
  { id: "arcuate", n: "Arcuate popliteal ligament", sys: "ligament", joins: "From the head of the fibula to the joint capsule.", does: "Arches over the popliteus muscle at the back of the knee.",
    ref: "Netter plate 2-18", parts: ["Arcuate popliteal ligament"], home: 0, last: 0, v: [0.5, 0.1, -1] },
  { id: "retinacula", n: "Patellar retinacula", sys: "ligament", joins: "From each side of the patella to the femur and tibia.", does: "Steady the patella from side to side.",
    ref: "Netter plate 2-18", parts: ["Medial patellar retinaculum", "Lateral patellar retinaculum"], home: 0, last: 1, v: [0.25, 0.1, 1] },
  { id: "capsule", n: "Joint capsule", sys: "ligament", kind: "Capsule, around the joint", joins: "Surrounds the condyles of the femur and tibia, and the patella.", does: "Encloses the joint. It is weak and gives little support.",
    ref: "Netter plate 2-18", parts: ["Articular capsule of knee joint"], home: 0, last: 0, v: [0.4, 0.1, -1] },
  { id: "quadtendon", n: "Quadriceps tendon", sys: "tendon", joins: "From the quadriceps muscles to the top of the patella.", does: "Straightens the knee, through the patella and the patellar ligament.",
    ref: "Netter plate 2-18", parts: ["Quadriceps tendon"], home: 0, last: 1, v: [0.25, 0.1, 1] },
];

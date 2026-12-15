/*
 * Client cases for applying the course: a made-up client, worked out with the same five
 * questions every time, so the order becomes a habit. The clients are invented placeholders;
 * every answer comes from the course, each with its source. Where the course leaves a question
 * open, the answer says so.
 *
 * Atlas.CASE_STEPS is the five questions in order: { k, q, fade (blank in the partly blank stage) }.
 * Atlas.CASES is a list of { id, n (title), exam, client (the story), steps }. `steps` has one
 * entry per question key: a list of points, each { t, ref, go (optional [hash, label], for a page
 * the text doesn't already link) }.
 */
window.Atlas = window.Atlas || {};

Atlas.CASE_STEPS = [
  { k: "story", q: "What matters in the story, and what does it point to?", fade: false },
  { k: "press", q: "Deficient or excess?", fade: true },
  { k: "check", q: "What do you check or rule out first?", fade: false },
  { k: "how", q: "How do you work?", fade: true },
  { k: "where", q: "Where do you work?", fade: true },
];

Atlas.CASES = [
  {
    id: "wind-headache", n: "Headache after a windy day", exam: "Asian Medicine",
    client: "Client A spent the day outdoors in a cold wind. That evening a headache started suddenly at the back of the head, with a stiff neck. It comes and goes.",
    steps: {
      story: [
        { t: "Sudden, comes and goes, after a windy day: Wind.", ref: "Handbook 3.51, 3.97" },
        { t: "The stiff neck may be Cold, which Wind often carries in.", ref: "Handbook 3.51; Pathogens and Emotions handout" },
      ],
      press: [
        { t: "The story doesn't say. Ask how pressing the neck feels: better means deficient, worse means excess.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Fever, or feeling ill: no bodywork today.", ref: "Handbook 2.7, 2.13, 2.15" },
        { t: "Pregnancy: no Long Life points, and only medium to light pressure.", ref: "Handbook 2.7" },
        { t: "Unexplained dizziness or ringing in the ears: refer. Skip the front of the neck and the neck stretches.", ref: "Handbook 2.7, 2.12, 2.19" },
        { t: "Atherosclerosis: check with their physician. No neck stretch and no work on the front of the neck.", ref: "Handbook 2.10" },
        { t: "Give a general session as tolerated. Treating the headache itself is for those trained in it.", ref: "Handbook 2.14" },
      ],
      how: [
        { t: "Move the Qi, especially the protective Wei Qi, to help expel the Wind.", ref: "Types of Pain handout" },
        { t: "Start superficial and go deeper only as tolerated.", ref: "Types of Pain handout" },
      ],
      where: [
        { t: "GB 20, Wind Pool, at steps 2 and 58.", ref: "Handbook 2.35, 2.47; Meridian part 2 slide 9" },
        { t: "LI 4 at step 32: in the hand, but used for headache and acute Wind.", ref: "Handbook 2.42; Meridian part 2 slide 8" },
      ],
    },
  },
  {
    id: "blood-back", n: "Low back pain worst in the morning", exam: "Asian Medicine",
    client: "Client B has a sharp pain in one spot in the low back. It is worst first thing in the morning and eases once they move around gently. Pressing on it hurts more.",
    steps: {
      story: [
        { t: "Sharp, fixed, worst after rest and better with gentle movement: Blood pain.", ref: "Handbook 3.97; Types of Pain handout", go: ["depth", "The six pain types"] },
      ],
      press: [
        { t: "Excess: pressure makes it worse. Sharp, fixed pain is also a sign of excess, from congealed Blood.", ref: "Handbook 3.48-3.49" },
      ],
      check: [
        { t: "Pain down one or both legs, unusual weakness or loss of feeling: urge them to see a specialist.", ref: "Handbook 2.7" },
        { t: "A disc injury: no deep pressure anywhere that sends pain outward.", ref: "Handbook 2.12" },
        { t: "A strain or sprain: stay off the spot itself for at least six weeks, unless you are trained in it.", ref: "Handbook 2.18" },
        { t: "Pregnancy: no deep pressure, no Long Life points, and not fully face down after 13 weeks.", ref: "Handbook 2.7, 2.33" },
      ],
      how: [
        { t: "Excess: work around it first, above and below. Then work the spot only if it feels right to the client.", ref: "Types of Pain handout" },
        { t: "Blood: start slow with firm pressure (Yin), then grow more vigorous (Yang) as tolerated. Once it moves, it carries on by itself.", ref: "Types of Pain handout" },
      ],
      where: [
        { t: "Above: the back lines of step 3, from the upper back down. Below: the gluteals and hamstrings, steps 16-19.", ref: "Handbook 2.36, 2.39" },
        { t: "Then the low back: the lower end of the same lines, and the sacral rock, step 15.", ref: "Handbook 2.36, 2.39" },
      ],
    },
  },
  {
    id: "qi-legs", n: "Sore calves after a day standing", exam: "Asian Medicine",
    client: "Client C stands all day at work. Both calves are fine in the morning, then a dull ache builds until evening. Sitting down helps, and so does squeezing them.",
    steps: {
      story: [
        { t: "Dull and achy, building through the day and better with rest: Qi pain.", ref: "Handbook 3.97; Types of Pain handout", go: ["depth", "The six pain types"] },
      ],
      press: [
        { t: "Deficient: pressure makes it feel better.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Leg pain, sometimes with redness and swelling, can be a blood clot. If you suspect one, don't work; tell them to contact their medical provider immediately.", ref: "Handbook 2.6, 2.11" },
        { t: "Varicose veins: don't rub them. Phlebitis: don't rub the limb.", ref: "Handbook 2.17, 2.19" },
        { t: "Pregnancy: no bodywork while the leg hurts. They contact their medical provider immediately, because it could be a clot.", ref: "Handbook 2.33" },
      ],
      how: [
        { t: "Deficient: work the calves directly, then look nearby and on the other side for excess to move.", ref: "Types of Pain handout" },
        { t: "Qi: start superficial (Yang) and go deeper as tolerated (Yin). Move slowly, toward a restful Yin state.", ref: "Types of Pain handout" },
      ],
      where: [
        { t: "The calves at step 20, with lighter pressure on the middle line.", ref: "Handbook 2.40" },
        { t: "Nearby: the hamstrings at step 19, the Achilles and foot at steps 21-24, and the lower leg at step 41.", ref: "Handbook 2.39-2.40, 2.44" },
      ],
    },
  },
  {
    id: "cold-knee", n: "Stiff knee in cold weather", exam: "Asian Medicine",
    client: "Client D hurt a knee a year ago. The swelling went long ago, but the knee still gets stiff and achy in cold weather and feels cold to the touch. A warm bath helps.",
    steps: {
      story: [
        { t: "Cold to touch, stiff, worse with cold and better with heat: Cold pain.", ref: "Handbook 3.48; Types of Pain handout", go: ["depth", "The six pain types"] },
        { t: "An old injury that still aches and flares in the cold: the third stage of Jinshang.", ref: "Handbook 3.99" },
      ],
      press: [
        { t: "The story doesn't say. Ask how pressing around the knee feels: better means deficient, worse means excess.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "If pain stops them moving the knee, urge them to see a specialist.", ref: "Handbook 2.7" },
        { t: "Arthritis: move the joint gently.", ref: "Handbook 2.10" },
        { t: "Skin allergies, before you use any topical.", ref: "Handbook 2.7" },
        { t: "Pregnancy: no ST 36, a Long Life point, and none of the held points around the patella.", ref: "Handbook 2.7, 2.33, 2.44" },
      ],
      how: [
        { t: "Warm it and move the stagnation, both together.", ref: "Types of Pain handout" },
        { t: "Warming tools the course names: red Tiger Balm, and moxibustion if you are trained in it.", ref: "Handbook 2.6, 3.46, 3.99-3.100" },
        { t: "Cold is Yin: start slow with firm pressure, then grow more vigorous as tolerated.", ref: "Types of Pain handout" },
      ],
      where: [
        { t: "At the knee: the four points around the patella, step 39.", ref: "Handbook 2.44" },
        { t: "Above and below: the quadriceps at step 38, ST 36 at step 40 and the lower leg at step 41.", ref: "Handbook 2.44" },
      ],
    },
  },
  {
    id: "hot-ankle", n: "Hot, swollen ankle", exam: "Asian Medicine",
    client: "Client E twisted an ankle yesterday. It is red, swollen and hot to the touch. A cold pack eases it, and pressing on it hurts. They can walk on it.",
    steps: {
      story: [
        { t: "Red, hot to touch and better with cold: Hot pain.", ref: "Handbook 3.48; Types of Pain handout", go: ["depth", "The six pain types"] },
        { t: "Swelling, pain and redness in the first days: the first stage of Jinshang.", ref: "Handbook 3.99" },
      ],
      press: [
        { t: "Excess: pressure makes it worse.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "If it could be broken, or pain stops them moving it, refer them.", ref: "Handbook 2.7, 2.9, 2.14" },
        { t: "A sprain: no work on the site for at least six weeks unless you are trained in it.", ref: "Handbook 2.18" },
        { t: "Swelling: don't work the area, or anything below it.", ref: "Handbook 2.13" },
        { t: "Skin allergies, before you use any topical.", ref: "Handbook 2.7" },
      ],
      how: [
        { t: "Leave the hot area alone: the handout calls bodywork on acute heat difficult or unwise.", ref: "Types of Pain handout" },
        { t: "Cool it. Only cooling topicals fit this stage, so no moxibustion or red Tiger Balm.", ref: "Handbook 3.46, 3.99-3.100" },
        { t: "Excess is usually worked above and below. Here the swelling rules out below, so stay above.", ref: "Types of Pain handout; Handbook 2.13" },
      ],
      where: [
        { t: "On that leg: the thigh, at steps 19 and 38, well above the ankle.", ref: "Handbook 2.39, 2.44" },
        { t: "Leave out that ankle and foot: steps 21-25 and 42-48.", ref: "Handbook 2.40, 2.45" },
      ],
    },
  },
  {
    id: "damp", n: "Heavy and foggy in rainy weather", exam: "Asian Medicine",
    client: "Client F says their legs feel heavy and their head foggy, worse in wet, rainy weeks. It has gone on for months.",
    steps: {
      story: [
        { t: "Heavy, foggy and worse in wet weather: Damp.", ref: "Handbook 3.53; Types of Pain handout" },
        { t: "Months, not days: Damp is the pain most likely to become chronic.", ref: "Types of Pain handout" },
      ],
      press: [
        { t: "The story doesn't say. Ask how pressing the legs feels: better means deficient, worse means excess.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "New or unexplained swelling: refer. Don't work the area, or anything below it.", ref: "Handbook 2.13" },
        { t: "Sudden, unexplained fatigue: don't accept the client; refer them.", ref: "Handbook 2.13" },
        { t: "Pregnancy: no Long Life points, so no ST 36.", ref: "Handbook 2.7" },
      ],
      how: [
        { t: "Move the Fluids, Qi and Blood deeply. Expect it to take time.", ref: "Types of Pain handout" },
        { t: "Damp is Yin: start slow with firm pressure, then grow more vigorous as tolerated.", ref: "Handbook 3.53; Types of Pain handout" },
      ],
      where: [
        { t: "The course names no area for Damp. The heavy legs suggest the leg steps, 19-20, 38 and 41.", ref: "Handbook 2.39-2.40, 2.44" },
        { t: "ST 36 at step 40 supports the Spleen and Stomach.", ref: "Handbook 2.44; Meridian part 2 slide 7" },
      ],
    },
  },
  {
    id: "grief", n: "Tight chest after a loss", exam: "Asian Medicine",
    client: "Client G lost a close relative last month. They sigh often, say their chest feels tight, and feel flat and tired.",
    steps: {
      story: [
        { t: "A loss, and a tight chest: grief, which lodges in the chest. It belongs to the Metal phase and the Lungs.", ref: "Pathogens and Emotions handout", go: ["ph-metal", "Metal phase"] },
        { t: "Flat and tired: sadness dissolves the Qi.", ref: "Handbook 3.55" },
      ],
      press: [
        { t: "The story doesn't say. Ask how pressing the chest feels: better means deficient, worse means excess.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Don't assume the tight chest is grief. If there is any doubt, they see their medical provider first.", ref: "Handbook 2.9" },
        { t: "Sudden, unexplained fatigue: don't accept the client; refer them.", ref: "Handbook 2.13" },
        { t: "Heart disease: they ask their medical provider about bodywork first.", ref: "Handbook 2.14" },
        { t: "Asthma or bronchitis: they may not be comfortable lying down.", ref: "Handbook 2.11" },
      ],
      how: [
        { t: "If the grief seems stuck, start calm and Yin, then build the stimulation slightly, so they leave invigorated.", ref: "Pathogens and Emotions handout" },
      ],
      where: [
        { t: "The pectorals, the handout's zone for grief: steps 27 and 28. Its point there is LU 1, which the kata doesn't name.", ref: "Pathogens and Emotions handout; Handbook 2.41" },
        { t: "The scalp at step 60, which invigorates.", ref: "Pathogens and Emotions handout; Handbook 2.47" },
      ],
    },
  },
  {
    id: "stress-headache", n: "Headache in a stressful week", exam: "Asian Medicine",
    client: "Client H has had a dull, aching band across the head most afternoons this week, during a deadline at work. The tops of the shoulders feel tight, and they say they are short-tempered.",
    steps: {
      story: [
        { t: "Stress and a short temper: anger, the Wood phase. It makes Liver Qi stagnate.", ref: "Pathogens and Emotions handout", go: ["ph-wood", "Wood phase"] },
        { t: "Anger makes the Qi rise, which fits a headache.", ref: "Handbook 3.55" },
        { t: "It returns each afternoon with the stress, not suddenly after wind, so Wind fits less well.", ref: "Handbook 3.51", go: ["case-wind-headache", "Compare Client A"] },
      ],
      press: [
        { t: "The story doesn't say. Ask how pressing the shoulders feels: better means deficient, worse means excess.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Fever, or feeling ill: no bodywork today.", ref: "Handbook 2.7, 2.13, 2.15" },
        { t: "Pregnancy: no Long Life points, so no GB 20.", ref: "Handbook 2.7, 2.35" },
        { t: "Unexplained dizziness or ringing in the ears: refer. Skip the front of the neck and the neck stretches.", ref: "Handbook 2.7, 2.12, 2.19" },
        { t: "Atherosclerosis: check with their physician. No neck stretch and no work on the front of the neck.", ref: "Handbook 2.10" },
        { t: "Give a general session as tolerated. Treating the headache itself is for those trained in it.", ref: "Handbook 2.14" },
      ],
      how: [
        { t: "Help the Liver Qi move outward. The kata already does this by working toward the limbs.", ref: "Pathogens and Emotions handout" },
      ],
      where: [
        { t: "The tops of the shoulders, the handout's zone for anger: step 5.", ref: "Pathogens and Emotions handout; Handbook 2.37" },
        { t: "LV 3, the handout's point for anger. It isn't a kata step.", ref: "Pathogens and Emotions handout" },
        { t: "GB 20 at steps 2 and 58, for headache and neck pain.", ref: "Handbook 2.35, 2.47; Meridian part 2 slide 9" },
      ],
    },
  },
  {
    id: "poor-sleep", n: "Tired but can't sleep", exam: "Asian Medicine",
    client: "Client I wakes in the night and can't stop going over things in their head. They feel tired but can't rest. Nothing hurts.",
    steps: {
      story: [
        { t: "Constant grinding thoughts: pensiveness, which knots the Qi. It belongs to the Earth phase and the Spleen.", ref: "Handbook 3.55; Pathogens and Emotions handout", go: ["ph-earth", "Earth phase"] },
        { t: "Poor sleep: a disturbance of the Shen, which the Heart houses. At night Blood embraces the mind, and we sleep.", ref: "Handbook 3.18, 3.22" },
      ],
      press: [
        { t: "It leans deficient: trouble sleeping with restlessness is a sign of deficient Blood.", ref: "Handbook 3.19" },
        { t: "The pressure test doesn't help here, because nothing hurts.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Sudden, unexplained fatigue: don't accept the client; refer them.", ref: "Handbook 2.13" },
        { t: "A hernia, gastric ulcer or abdominal aortic aneurysm: skip the abdomen.", ref: "Handbook 2.10, 2.15, 2.19" },
        { t: "Pregnancy: no Long Life points, and none of the held points on the abdomen.", ref: "Handbook 2.7, 2.33" },
        { t: "Give a general session. Treating the insomnia itself is for those trained in it.", ref: "Handbook 2.15" },
      ],
      how: [
        { t: "Bring their focus inward, to the abdomen and hara, with deep breathing.", ref: "Pathogens and Emotions handout" },
        { t: "Settle the Shen: move them toward a calm Yin state. Relax the body to relax the mind.", ref: "Pathogens and Emotions handout" },
      ],
      where: [
        { t: "The abdomen at step 37, the zone for overthinking.", ref: "Pathogens and Emotions handout; Handbook 2.43" },
        { t: "To settle the Shen: the ears at step 57, KD 1 at step 24, and Yintang, which isn't a kata step.", ref: "Pathogens and Emotions handout; Handbook 2.40, 2.47" },
      ],
    },
  },
  {
    id: "upset-stomach", n: "Bloated stomach in a busy month", exam: "Asian Medicine",
    client: "Client J has a full, bloated stomach that feels worse when pressed. It has been worse during a month of overthinking at work. Warmth makes no difference. Their doctor has ruled out an ulcer.",
    steps: {
      story: [
        { t: "Bloated and full: stagnant Qi.", ref: "Handbook 3.49" },
        { t: "A month of overthinking: it knots the Qi of the Spleen, the Earth phase.", ref: "Handbook 3.55; Pathogens and Emotions handout", go: ["ph-earth", "Earth phase"] },
        { t: "Warmth makes no difference, so neither Cold nor Heat stands out.", ref: "Handbook 3.48" },
      ],
      press: [
        { t: "Excess: pressure makes it worse, and bloating is a sign of excess too.", ref: "Handbook 3.48-3.49" },
      ],
      check: [
        { t: "A hernia or abdominal aortic aneurysm: skip the abdomen. The same goes for an ulcer, ruled out here.", ref: "Handbook 2.10, 2.15, 2.19" },
        { t: "Pregnancy: no Long Life points, and none of the held points on the abdomen.", ref: "Handbook 2.7, 2.33" },
        { t: "Fever, or feeling ill: no bodywork today.", ref: "Handbook 2.7, 2.13, 2.15" },
      ],
      how: [
        { t: "Excess: work around it first. Then work the abdomen only if it feels right to the client.", ref: "Types of Pain handout" },
        { t: "Enter each abdominal point slowly and leave it slowly. Use deep breathing to bring their focus inward.", ref: "Handbook 2.43; Pathogens and Emotions handout" },
      ],
      where: [
        { t: "Away from it first: the Spleen and Stomach lines of the legs, at steps 38 and 41, and ST 36 at step 40.", ref: "Handbook 2.44; Meridian part 2 slide 7" },
        { t: "Then the abdomen: the seven points of step 37.", ref: "Handbook 2.43" },
      ],
    },
  },
  {
    id: "shoulder-art", n: "Stiff shoulders from desk work", exam: "Kata and arts",
    client: "Client K works long hours at a desk. The tops of both shoulders are stiff and sore, and firm pressure there feels good. The shoulder joints move freely.",
    steps: {
      story: [
        { t: "Stiff shoulder muscles: Seifukujitsu art #20, Kata no Kori.", ref: "Handbook 2.58", go: ["art-20", "Art #20"] },
        { t: "Long hours count as overwork, one of the miscellaneous causes of disease.", ref: "Handbook 3.56" },
      ],
      press: [
        { t: "Deficient: pressure makes it feel better.", ref: "Handbook 3.48" },
      ],
      check: [
        { t: "Pain from the neck or shoulder down one or both arms: urge them to see a specialist.", ref: "Handbook 2.7" },
        { t: "Frozen shoulder or a rotator cuff injury: never force the joint.", ref: "Handbook 2.14, 2.17" },
        { t: "Pregnancy: no Long Life points, so no SI 11 or GB 20, and no deep pressure.", ref: "Handbook 2.7, 2.33, 2.35, 2.37" },
      ],
      how: [
        { t: "The art uses hot applications, general circulation therapy and deep work on the stiff muscles.", ref: "Handbook 2.58" },
        { t: "Don't over-treat: too much makes the stiffness worse.", ref: "Handbook 2.58" },
        { t: "Deficient: work the muscles directly, then look nearby for excess to move.", ref: "Types of Pain handout" },
      ],
      where: [
        { t: "The upper trapezius at step 5, and the base of the neck at step 2.", ref: "Handbook 2.35, 2.37" },
        { t: "SI 11 at step 6, on the Small Intestine channel, which covers the back of the shoulder.", ref: "Handbook 2.37; Meridian part 2 slide 5" },
      ],
    },
  },
];

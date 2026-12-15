/*
 * The Asian Medicine reading pages: Foundations, organised like the exam study guide
 * (Handbook 3.4-3.7) over the Shoden theory chapters (3.9-3.61), and the Chuden Ichi additions
 * (3.89-3.101) with the topicals of 3.46. Everything is summarized in our own words; each
 * section and question carries the handbook label it comes from.
 *
 * Fields: id, t (title), ref, lead (one-line summary), groups [{h (heading), items}], cards
 * [{id, q, a}] (review cards, keyed "am:" + id, so a section's cards share its id as a prefix),
 * watch [hash, label] (the video chapter), see [[hash, label]] (site pages that go further),
 * and an optional note (a source conflict, or a reminder that this is the course's traditional
 * framework, not medical advice).
 */
window.Atlas = window.Atlas || {};

Atlas.ASIAN = {
  foundations: {
    t: "Asian Medicine foundations",
    ref: "Handbook 3.4-3.7, 3.9-3.61",
    lead: "The theory the Asian Medicine study guide asks for, in its order. Each section links to the study guide topics where you test yourself on it.",
    sections: [
      {
        id: "tao", t: "The Tao and Yi", ref: "3.9-3.11",
        fig: "tao",
        lead: "Where everything comes from, and the intention that directs Qi.",
        groups: [
          { h: "The Tao", items: [
            "Formless and unmanifest: it comes before form, time and space, and has no limits.",
            "It can't be defined, because anything defined would have a form.",
            "Everything comes from it and carries it. It brings order and is the point of stillness.",
          ] },
          { fold: true, h: "The order of creation", items: [
            "The Tao, as it starts to show itself in the world, divides into Yin and Yang.",
            "Yin and Yang give rise to the Ten Thousand Things, everything that exists.",
          ] },
          { h: "Yi, intention", items: [
            "The intention within the Tao; natural law lives inside it.",
            "In the body Yi works through the Spleen, and it directs the Qi.",
            "Pure Yi is intention, not thinking.",
          ] },
        ],
        cards: [
          { id: "tao-what", q: "Why can't the Tao be defined?", a: "It is formless and comes before form, time and space; anything you could define would already have a form.", x: ["It is too vast and comes after form, time and space; anything you could define would only be a part of it.","It is the Ten Thousand Things together, after Yin and Yang; only the whole of them could ever define it.","It changes form with each season and phase; a definition would hold only for the season it was made in."] },
          { id: "tao-order", q: "Give the order of creation.", a: "The Tao, then Yin and Yang as it takes form, then the Ten Thousand Things.", x: ["Yin and Yang, then the Tao that joins them, then the Ten Thousand Things.","The Ten Thousand Things, then Yin and Yang as they divide, then the Tao.","The Tao, then the Ten Thousand Things as it takes form, then Yin and Yang."] },
          { id: "tao-yi", q: "What is Yi, which organ does it work through, and what does it do?", a: "Intention (natural law within the Tao, intention rather than thought). It works through the Spleen and directs the Qi.", x: ["Thought (the reasoning mind, thought rather than intention). It works through the Heart and directs the Blood.","Will (the drive held in the Essence, will rather than intention). It works through the Kidney and stores the Jing.","Spirit (the vitality shining out of the eyes, spirit rather than thought). It works through the Heart and houses the Shen."] },
        ],
        watch: ["v-intro~1", "Intro: the Tao"],
      },
      {
        id: "yinyang", t: "Yin and Yang", ref: "3.10-3.11",
        fig: "yinyang",
        lead: "Two interdependent opposites that divide time and space and strive for balance.",
        groups: [
          { h: "The five principles", items: [
            "Everything has a Yin aspect and a Yang aspect.",
            "Each aspect can be divided again into Yin and Yang.",
            "Yin and Yang create each other.",
            "Yin and Yang control each other.",
            "Yin and Yang can turn into each other.",
          ] },
          { fold: true, h: "Sorting by properties", items: [
            "Yin: shady side, rest, substance, darkness, interior, downward, inward, decrease, moist; female.",
            "Yang: sunny side, activity, energy, light, exterior, upward, outward, increase, dry; male.",
          ] },
          { show: "tiles", wide: true, h: "In the body", items: [
            "Yin: the front, the body below the head, the organs, below the waist, the front-inner surface of the limbs, the Zang, organ structure, Blood and Body Fluids, Nutritive Qi.",
            "Yang: the back, the head, the skin and muscles, above the waist, the back-outer surface of the limbs, the Fu, organ function, Qi, Defensive Qi.",
          ] },
          { show: "tiles", wide: true, h: "In disease", items: [
            "Yin signs: chronic, slow onset, lingering; cold, sleepy, wants covering and curls up; pale face; weak voice and shallow breath; no thirst; pale profuse urine; loose stools; pale tongue; empty pulse.",
            "Yang signs: acute, rapid onset, changing fast; hot, restless, throws off covers and stretches out; red face; loud voice and coarse breath; thirst; scanty dark urine; constipation; red tongue with yellow coat; full pulse.",
          ] },
        ],
        cards: [
          { id: "yinyang-five", q: "Name the five principles of Yin and Yang.", a: "Everything has both aspects; each divides again into Yin and Yang; they create each other; they control each other; they can transform into each other.", x: ["Everything is either Yin or Yang; each stays fixed once formed; they create each other; they control each other; they never transform into each other.","Everything has both aspects; each divides again into Yin and Yang; they oppose but never create each other; Yang controls Yin; they are always in balance.","Everything has both aspects; Yin and Yang cannot divide further; they are independent of each other; neither controls the other; they can transform into each other."] },
          { id: "yinyang-body", q: "Sort these into Yin and Yang: the back of the body, Blood, the Fu organs, and the inner surface of the limbs.", a: "Yang: the back and the Fu organs. Yin: Blood and the inner limb surface.", x: ["Yang: Blood and the inner limb surface. Yin: the back and the Fu organs.","Yang: the back and Blood. Yin: the Fu organs and the inner limb surface.","Yang: the Fu organs and the inner limb surface. Yin: the back and Blood."] },
          { id: "yinyang-disease", q: "A client is cold, sleepy, pale, wants to be covered and has loose stools. Yin or Yang signs?", a: "Yin signs (also chronic, slow onset, weak voice, no thirst, pale tongue, empty pulse).", x: ["Yang signs (also acute, rapid onset, loud voice, thirst, red tongue, full pulse).","Yang signs (also restless, red face, scanty dark urine, constipation, full pulse).","Yang signs from Heat (also fever, thirst, red tongue with yellow coat, full pulse)."] },
          { id: "yinyang-acute", q: "Is an acute illness with rapid onset Yin or Yang?", a: "Yang. Chronic, gradual illness is Yin.", x: ["Yin. Chronic, gradual illness is Yang.","Yin. Chronic, gradual illness is also Yin.","Neither. Onset speed is not a Yin-Yang sign."] },
        ],
        watch: ["v-intro~3", "Intro: Yin and Yang"],
        see: [["phases", "Five Phases"]],
      },
      {
        id: "qi", t: "Qi", ref: "3.12-3.16",
        fig: "qi", why: ["Read it left to right:", "what you inherit and what you take in become the Qi in your chest, then the Qi in your channels, guarding outside and nourishing inside."],
        lead: "The life force: energy about to become matter, and matter about to become energy.",
        groups: [
          { fold: true, h: "Where Qi comes from", items: [
            "Inherited: the Essence (Jing) of the Kidney, from the parents.",
            "Acquired: food and fluids refined by the Spleen and Stomach, and air taken in by the Lungs, then refined further by the organs.",
          ] },
          { show: "tiles", h: "The five functions", items: [
            "Transforms: turns food and air into Qi and Blood.",
            "Protects: defends the body from external pathogens.",
            "Raises and holds: keeps organs in place, Blood in the vessels, and governs the removal of fluids.",
            "Moves: drives all movement and growth, and carries nutrients and Blood.",
            "Warms: keeps the body warm and steady.",
          ] },
          { fold: true, show: "tiles", wide: true, h: "The kinds of Qi", items: [
            "Jing Qi (prenatal): from Essence, in the Kidney; limited to what you are born with.",
            "Yuan Qi (original): from Jing, in the Kidney; the motive force, the basis of Kidney Qi, creates the Ming Men and surfaces at the Source points.",
            "Gu Qi (food): from the Stomach and Spleen, closest to Blood.",
            "Kong Qi (air): from the Lungs.",
            "Zong Qi (gathering): Gu Qi and Kong Qi combined in the chest; feeds Heart and Lungs, breathing, the voice and circulation to the limbs.",
            "Zhen Qi (true): from Zong Qi and Yuan Qi; circulates in the channels and feeds the organs.",
            "Wei Qi (protective): Yang, outside the primary channels between skin and muscle; defends, warms the muscles, regulates temperature.",
            "Ying Qi (nutritive): Yin, in the main channels and vessels with Blood; nourishes the organs and body.",
            "Zang Fu Qi is the organs themselves; Jing Luo Qi is the channels, from Zhen Qi.",
          ] },
          { show: "tiles", h: "When Qi goes wrong", items: [
            "Deficient: not enough Qi; fatigue.",
            "Collapsed: organs prolapse; a dropping feeling.",
            "Stagnant: dull, achy pain, worse with activity. Where there is pain there is no flow.",
            "Rebellious: Qi flows the wrong way; vomiting, coughing, flatulence.",
          ] },
        ],
        cards: [
          { id: "qi-sources", q: "Where does Qi come from?", a: "Inherited from the parents as Kidney Essence (Jing), and acquired from food and fluids (Spleen and Stomach) and air (Lungs).", x: ["Inherited from the parents as Heart Shen, and acquired from food and fluids (Liver and Gall Bladder) and air (Kidneys).","Made only from food and fluids by the Spleen and Stomach, with nothing inherited from the parents or taken from the air.","Inherited from the parents as Liver Blood (Xue), and acquired from water (Kidney and Bladder) and sunlight (Heart)."] },
          { id: "qi-functions", q: "Name the five functions of Qi.", a: "Transforms, protects, raises and holds, moves, and warms.", x: ["Transforms, protects, cools, nourishes, and moistens.","Stores, protects, descends and lowers, moves, and cools.","Rots and ripens, separates, stores, excretes, and cools."] },
          { id: "qi-hold", q: "Which function of Qi keeps organs in place and Blood in the vessels?", a: "Raising and holding (it also governs the removal of fluids).", x: ["Warming (it also keeps the body steady and its temperature even).","Transforming (it also turns food and air into Qi and Blood).","Protecting (it also defends the body from external pathogens)."] },
          { id: "qi-wei", q: "Where does Wei Qi circulate, and what does it do?", a: "Outside the primary channels, between skin and muscle. It protects against external pathogens, warms the muscles and regulates body temperature. It is Yang.", x: ["Inside the main channels and vessels, with the Blood. It nourishes the organs and body and moistens the joints and the marrow. It is Yin.","In the chest, where food and air Qi combine. It supports the Heart and Lungs, the voice and breathing, and circulation to the limbs. It is Yang.","Deep in the eight extraordinary vessels, near the Kidneys. It stores Jing, governs growth and reproduction, and makes marrow. It is Yin."] },
          { id: "qi-ying", q: "What is Ying Qi?", a: "Nutritive Qi: Yin, circulating with Blood in the main channels and vessels, nourishing the organs and body.", x: ["Protective Qi: Yang, circulating outside the primary channels between skin and muscle, warming the muscles.","Original Qi: Yang, stored in the Kidney and derived from Jing, surfacing at the Source points as motive force.","Gathering Qi: Yang, formed in the chest from food and air Qi, supporting the Heart, Lungs and the voice."] },
          { id: "qi-zong", q: "What forms Zong (gathering) Qi, and what does it support?", a: "Gu (food) Qi and Kong (air) Qi combining in the chest. It supports the Heart and Lungs: breathing, the voice and circulation to the limbs.", x: ["Yuan (original) Qi and Jing combining in the Kidney. It supports the Kidneys and bones: growth, reproduction and the making of marrow.","Wei (protective) Qi and Ying (nutritive) Qi combining in the abdomen. It supports the Spleen and Stomach: digestion and the muscles.","Zhen (true) Qi and Yuan Qi combining in the channels. It supports the Liver and Gall Bladder: smooth flow and the sinews."] },
          { id: "qi-yuan", q: "Where does Yuan Qi live, and where does it come out?", a: "In the Kidney, derived from Jing. It comes out at the Source points.", x: ["In the chest, derived from food and air. It comes out at the Shu points.","In the Spleen, derived from food. It comes out at the Mu points.","In the Heart, derived from Shen. It comes out at the Luo points."] },
          { id: "qi-dis", q: "Name the four disharmonies of Qi and a sign of each.", a: "Deficient (fatigue), collapsed (prolapse, a dropping feeling), stagnant (dull achy pain, worse with activity), rebellious (vomiting, coughing, flatulence).", x: ["Deficient (prolapse, a dropping feeling), collapsed (fatigue), stagnant (vomiting, coughing, flatulence), rebellious (dull achy pain, worse with activity).","Deficient (fatigue), congealed (sharp, stabbing, fixed pain), stagnant (dull achy pain, worse at rest), heated (fever, rash, bleeding).","Excess (bloating, fullness), cold (cramps, stiff joints), damp (swelling, a heavy chest), dry (dry skin, cracked lips, dry stools)."] },
        ],
        watch: ["v-intro~4", "Intro: Qi"],
      },
      {
        id: "blood", t: "Blood", ref: "3.18-3.19",
        fig: "blood",
        lead: "A dense, material form of Qi; a Yin substance that can't be separated from Qi.",
        groups: [
          { h: "Sources and functions", items: [
            "Made mainly from Food Qi by the Spleen and Stomach, so the quality of food shapes the Blood; also from marrow, via Kidney Essence.",
            "It nourishes and moistens the body, and is the foundation of the mind: at night it holds the mind and we sleep.",
          ] },
          { fold: true, h: "Blood and Qi", items: [
            "Qi moves, holds and generates the Blood: Qi is the commander of Blood.",
            "Blood nourishes Qi: Blood is the mother of Qi.",
            "Blood and Essence affect each other; Blood and Body Fluids nourish each other.",
          ] },
          { show: "tiles", wide: true, h: "Disharmonies", items: [
            "Deficient: restlessness, insomnia, vague anxiety, irritability, an uneasy mind. Losing Blood leads to Qi deficiency, and losing Qi through heavy sweating leads to Blood deficiency.",
            "Stagnant or congealed: sharp, stabbing, fixed pain, worse with inactivity.",
            "Heat: fever, rash, bleeding.",
          ] },
        ],
        cards: [
          { id: "blood-source", q: "What is Blood mainly made from?", a: "Food Qi, through the Spleen and Stomach (also marrow, via Kidney Essence).", x: ["Air Qi, through the Lungs and Heart (also bile, via the Gall Bladder).","Body Fluids, through the Kidney and Bladder (also sweat, via the Heart).","Yuan Qi, through the Kidney and Liver (also Shen, via the Heart)."] },
          { id: "blood-qi", q: "Complete: Qi is the ___ of Blood; Blood is the ___ of Qi.", a: "Commander; mother.", x: ["Mother; commander.","Servant; master.","Child; guardian."] },
          { id: "blood-stag", q: "Describe the pain of stagnant Blood.", a: "Sharp, stabbing and fixed in place, worse with inactivity.", x: ["Dull and achy, moving about, worse with activity.","Heavy and aching, worse in humid weather and at rest.","Sharp and wandering from place to place, eased by rest."] },
          { id: "blood-def", q: "Give signs of deficient Blood.", a: "Restlessness, insomnia, vague anxiety, irritability, an uneasy mind.", x: ["Fever, rash and bleeding, with a red face and thirst.","Fatigue, prolapse, a dropping feeling, a weak voice and shallow breath.","Sharp, stabbing, fixed pain that is worse with inactivity."] },
        ],
        watch: ["v-intro~7", "Intro: Blood and Body Fluids"],
      },
      {
        id: "fluids", t: "Body Fluids (Jin-Ye)", ref: "3.20",
        lead: "The body's fluids, from food and drink, with the Stomach as their origin.",
        groups: [
          { show: "tiles", wide: true, h: "Two kinds", items: [
            "Jin: clear, light and watery, such as sweat, tears, saliva and mucus.",
            "Ye: turbid, heavy and dense; moistens the joints, brain, spine and marrow, such as synovial fluid.",
          ] },
          { h: "Functions and disharmonies", items: [
            "They nourish and moisten.",
            "Deficient: dryness and signs of dehydration.",
            "Accumulated: phlegm and edema.",
          ] },
        ],
        cards: [
          { id: "fluids-kinds", q: "Tell Jin from Ye, with an example of each.", a: "Jin is clear, light and watery (sweat, tears, saliva, mucus). Ye is turbid, heavy and dense, and moistens joints, brain, spine and marrow (synovial fluid).", x: ["Ye is clear, light and watery (sweat, tears, saliva, mucus). Jin is turbid, heavy and dense, and moistens joints, brain, spine and marrow (synovial fluid).","Jin is turbid, heavy and dense (synovial fluid, marrow). Ye is clear, light and watery, and moistens the skin, eyes, mouth and nose (sweat, tears, saliva).","Jin is Yang and warm (Blood, sweat). Ye is Yin and cool, and stays in the vessels with Ying Qi to nourish the organs (lymph, urine and bile)."] },
          { id: "fluids-origin", q: "Which organ is the origin of fluids?", a: "The Stomach.", x: ["The Kidney.","The Spleen.","The Lung."] },
          { id: "fluids-dis", q: "What happens when Body Fluids are deficient, and when they accumulate?", a: "Deficient: dryness and dehydration. Accumulated: phlegm and edema.", x: ["Deficient: phlegm and edema. Accumulated: dryness and dehydration.","Deficient: fever, rash and bleeding. Accumulated: cramps and spasms.","Deficient: fatigue and prolapse. Accumulated: dull, achy pain."] },
        ],
        watch: ["v-intro~7", "Intro: Blood and Body Fluids"],
      },
      {
        id: "jing", t: "Jing (Essence) and Shen", ref: "3.21-3.22",
        fig: "jing", why: ["Why it matters:", "you can't replace the Jing you were born with, only support it with food and air, so excess spends it for good."],
        lead: "Jing is the essence you inherit and build on; Shen is the vitality that shines from the eyes.",
        groups: [
          { fold: true, h: "Pre- and post-natal Jing", items: [
            "Pre-natal: from the parents, limited to what you have at birth, can't be replaced; stored in the Kidneys.",
            "Post-natal: acquired from food (Spleen) and air (Lungs).",
          ] },
          { h: "What Jing does", items: [
            "Governs the cycle of life: maturation, growth, development and reproduction.",
            "It is the basis of Kidney Qi, of the Three Treasures and of constitutional strength, and it produces marrow.",
            "It is depleted by excess: overwork, overeating or eating poorly.",
          ] },
          { h: "Shen", items: [
            "Vitality that shines out of the eyes; it resides in the Heart.",
            "The ability to form ideas and act on them; it results from Jing and Qi.",
            "Deficient or disturbed Shen shows as insomnia, dull eyes, a scattered mind or mental illness.",
          ] },
        ],
        cards: [
          { id: "jing-pre", q: "Contrast pre-natal and post-natal Jing.", a: "Pre-natal comes from the parents, is limited and irreplaceable, and is stored in the Kidneys. Post-natal is acquired from food (Spleen) and air (Lungs).", x: ["Pre-natal is acquired from food (Spleen) and air (Lungs). Post-natal comes from the parents, is limited and irreplaceable, and is stored in the Kidneys.","Pre-natal comes from the parents and is renewed daily from food, and is stored in the Heart. Post-natal is acquired from water (Kidneys) and air (Lungs).","Pre-natal comes from the parents, is unlimited and easily replaced, and is stored in the Liver. Post-natal is acquired from food (Stomach) and sleep."] },
          { id: "jing-func", q: "What does Jing govern?", a: "The cycle of life: maturation, growth, development and reproduction. It is the basis of Kidney Qi and the Three Treasures, and produces marrow.", x: ["Blood and the vessels: circulation, complexion, sweat and the tongue. It is the basis of Heart Qi and the Shen, and produces Blood.","Transformation and transportation: digestion, the muscles and limbs. It is the basis of Spleen Qi and of Yi, and produces Food Qi.","Smooth flow: the sinews, the eyes, the nails and menstruation. It is the basis of Liver Qi and the Hun, and stores Blood."] },
          { id: "jing-deplete", q: "What depletes Jing?", a: "Excess: overwork, overeating or eating poorly.", x: ["Cold: winter weather, cold food and cold drinks.","Rest: sleeping long, fasting or eating simply.","Wind: drafts, sudden chills and changing weather."] },
          { id: "jing-shen", q: "Where does Shen reside, and where can you see it?", a: "In the Heart. It shines out of the eyes.", x: ["In the Kidneys. It shows in the hair.","In the Liver. It shows in the nails.","In the Spleen. It shows in the lips."] },
        ],
        watch: ["v-intro~8", "Intro: Jing and Shen"],
      },
      {
        id: "treasures", t: "The Three Treasures", ref: "3.23-3.25",
        fig: "treasures", why: ["A way to remember it:", "Jing is the hand of cards you're dealt (fate); how you play them is destiny."],
        lead: "Jing, Qi and Shen: what we receive from the Tao, each a different density of Qi.",
        groups: [
          { fold: true, h: "The three", items: [
            "Jing (Essence): the Kidneys; Earth. Inherited constitution, fate: the cards you are dealt. You can't change fate, but how you play the cards is destiny.",
            "Qi: the Stomach and Spleen; the person. The state of the Qi you make day to day.",
            "Shen (Spirit): the Heart; Heaven. Your emotional and mental state, depending on pre- and post-natal Jing.",
          ] },
          { fold: true, h: "Also", items: [
            "Qi's sources include Tien Qi, heavenly Qi that is everywhere, and Yuan Qi, original Qi.",
            "The Dan Tien has three centers: upper, middle and lower.",
          ] },
        ],
        cards: [
          { id: "treasures-what", q: "Name the Three Treasures and the organ of each.", a: "Jing (Kidneys), Qi (Stomach and Spleen), Shen (Heart).", x: ["Jing (Heart), Qi (Lungs and Liver), Shen (Kidneys).","Jing (Spleen), Qi (Kidneys and Lungs), Shen (Liver).","Blood (Liver), Qi (Lungs and Heart), Shen (Kidneys)."] },
          { id: "treasures-corr", q: "Which treasure corresponds to Heaven, to the person, and to Earth?", a: "Shen to Heaven, Qi to the person, Jing to Earth.", x: ["Jing to Heaven, Qi to the person, Shen to Earth.","Qi to Heaven, Shen to the person, Jing to Earth.","Shen to Heaven, Jing to the person, Qi to Earth."] },
          { id: "treasures-fate", q: "How does the handbook describe Jing with fate and destiny?", a: "Jing is fate, the cards you are dealt at birth; destiny is how you play them.", x: ["Jing is destiny, the cards you are dealt at birth; fate is how you play them.","Jing is destiny, how you play your cards; fate is the Shen you build each day.","Jing is neither; fate is the Qi you make, destiny the Shen you are given."] },
        ],
        watch: ["v-intro~9", "Intro: the Three Treasures"],
      },
      {
        id: "channels", t: "Channels and how disease moves", ref: "3.26",
        fig: "channels",
        lead: "A network that carries Qi and Blood, links the organs and keeps disease out.",
        groups: [
          { h: "What the network does", items: [
            "Moves Qi and nutrition through the body.",
            "Communicates inside and out, and connects the organs to each other.",
            "Takes in stimuli and passes them on.",
          ] },
          { h: "How disease moves", items: [
            "The channels are a line of defense, and they show disease as it moves from the surface toward the deep organs.",
            "Disease can't start deep: it always passes through the surface levels first, however fast.",
            "Treated early enough, it can be stopped in the channels and turned back before it reaches the organs.",
            "So practitioners can find disease by examining the channels.",
          ] },
          { fold: true, h: "The layers, surface to deep", items: [
            "Wei layer: the myofascial (sinew) channels and the Luo channels.",
            "Ying layer: the primary channels.",
            "Wei and Yuan: the divergent channels.",
            "Yuan layer: the eight extraordinary vessels.",
          ] },
        ],
        cards: [
          { id: "channels-prog", q: "How does disease progress through the channels?", a: "From the surface inward toward the organs. It can't start deep; it always passes the surface levels first, and caught early it can be stopped and reversed in the channels.", x: ["From the organs outward toward the surface. It always starts deep; it reaches the surface levels last, so once seen in the channels it can no longer be reversed.","From the head down to the feet. It can start at any depth; it skips the surface levels when strong, and only the organs, not the channels, can stop it.","From the Yin channels to the Yang channels. It starts in the Luo; it passes the divergent channels first, and once there it can't be reversed in the channels."] },
          { id: "channels-layers", q: "Order the channel layers from surface to deep.", a: "Wei (myofascial and Luo), Ying (primary), Wei and Yuan (divergent), Yuan (the eight extraordinary vessels).", x: ["Yuan (the eight extraordinary vessels), Wei and Yuan (divergent), Ying (primary), Wei (myofascial and Luo).","Ying (primary), Wei (myofascial and Luo), Yuan (the eight extraordinary vessels), Wei and Yuan (divergent).","Wei (primary), Ying (myofascial and Luo), Wei and Yuan (the eight extraordinary vessels), Yuan (divergent)."] },
          { id: "channels-do", q: "Name what the channel network does.", a: "Moves Qi and nutrition, communicates inside and out, connects the organs, and takes in and passes on stimuli. It is also a line of defense.", x: ["Stores Jing and Blood, keeps inside and out apart, isolates the organs, and blocks outside stimuli. It is also the source of Qi.","Makes Blood and fluids, cools the body, holds the organs in place, and excretes waste. It is also where disease starts.","Rots and ripens food, separates pure from turbid, stores the Shen, and makes marrow. It is also the seat of Yi."] },
        ],
        watch: ["v-channels~7", "Channels: how disease moves inward"],
        see: [["depth", "Depth & Pain"], ["atlas", "Atlas"]],
      },
      {
        id: "kinds", t: "The five kinds of channel", ref: "3.27-3.33, 3.58; Meridian part 2 slide 1",
        lead: "Myofascial, cutaneous, Luo, primary and divergent: what each is and what it carries.",
        groups: [
          { h: "Myofascial (sinew), Jing Jin", items: [
            "Twelve groups of muscles, tendons and ligaments that follow a channel. No points, no organ connection.",
            "Start at a digit and flow toward the body, binding to the joints and ending on the trunk or head.",
            "Carry Wei Qi; sense the outside world; bind the bones and move the joints. Disorders: strains, cramps, spasms, atrophy.",
            "This is the layer DZRRT mainly works.",
          ] },
          { h: "Cutaneous", items: ["The most superficial: Qi and Blood nourishing the skin."] },
          { h: "Luo (connecting)", items: [
            "Branch off sideways, link each Yin-Yang pair, connect inside to outside, and are visible.",
            "Store excess emotions and hold pathogens; carry Ying Qi; no pulse.",
            "Read by color: blue cold, green deficient Qi, red heat, black prolonged and chronic.",
            "Fifteen: one per primary channel, plus the Ren and Du Luo and the Great Luo of the Spleen.",
          ] },
          { h: "Primary (organ), Zheng Jing", items: [
            "Twelve, in six Yin-Yang pairs, each named for its organ; not visible; carry Ying Qi; hold the points (with Du and Ren).",
            "With the arms raised, Yin channels flow up from earth and Yang channels flow down from heaven.",
            "Qi passes through them once a day, from the Lung at 3am to the Liver at 1-3am.",
          ] },
          { h: "Divergent, Jing Bie", items: [
            "Branch from the primary channels through the major joints, linking Wei Qi to Yuan Qi and each channel to its organ.",
            "No points of their own; they divert pathogens away from the organs.",
          ] },
        ],
        cards: [
          { id: "kinds-five", q: "Name the five kinds of channel the study guide lists.", a: "Divergent, Luo, myofascial, primary and cutaneous.", x: ["Divergent, Luo, myofascial, Chong and Dai.","Luo, primary, Du, Ren and extraordinary.","Wei, Ying, Yuan, Yin and Yang channels."] },
          { id: "kinds-flow", q: "In the T.A.M. anatomical position, where are the hands, and which way do the Yin and Yang channels flow?", a: "Raised above the head. Yin channels flow up, from earth toward heaven; Yang channels flow down, from heaven toward earth.", x: ["Raised above the head. Yang channels flow up, from earth toward heaven; Yin channels flow down, from heaven toward earth.", "At the sides, palms forward. Yin channels flow up, from earth toward heaven; Yang channels flow down, from heaven toward earth.", "Raised above the head. Yin and Yang channels all flow up, from the digits toward the trunk, and end at the crown of the head."] },
          { id: "kinds-myo", q: "Which way do the myofascial channels flow, and do they have points?", a: "From the digits toward the body, ending on the trunk or head. They have no points and no organ connection.", x: ["From the trunk toward the digits, ending on the fingers or toes. They hold the points and connect to the organs.","From the head toward the feet, ending on the toes. They have points but no organ connection.","From the body toward the digits, ending on the hands or feet. They have no points but connect to the organs."] },
          { id: "kinds-luo", q: "What do the Luo channels store, and how are they read?", a: "Excess emotions and pathogens. They are read by color: blue cold, green deficient Qi, red heat, black chronic.", x: ["Jing and Yuan Qi. They are read by the pulse: deep cold, slow deficient Qi, fast heat, empty chronic.","Excess Qi from the primary channels. They are read by color: red cold, blue heat, black deficient Qi, green chronic.","Wei Qi and Blood. They are read by touch: cold cold, soft deficient Qi, hot heat, hard chronic."] },
          { id: "kinds-primary", q: "Where are the points found?", a: "On the twelve primary channels and the Du and Ren vessels.", x: ["On the twelve myofascial channels and the Luo channels.","On all eight extraordinary vessels and the divergent channels.","On the twelve divergent channels and the Chong and Dai vessels."] },
          { id: "kinds-div", q: "What do the divergent channels do?", a: "Link Wei Qi to Yuan Qi and each channel to its organ, run through the major joints, and divert pathogens away from the organs. They have no points of their own.", x: ["Store excess emotions and pathogens, link each Yin-Yang pair, run sideways under the skin, and are visible. They are read by their color.","Absorb excess Qi from the primary channels, store Jing, link to the Kidneys, and control the orifices. They hold their own points.","Bind the bones and move the joints, carry Wei Qi from the digits, and sense the outside world. They have no organ connection."] },
          { id: "kinds-dzrrt", q: "Which channels does DZRRT mainly work?", a: "The myofascial (sinew) channels; the primary channels are reached at points.", x: ["The primary channels; the myofascial (sinew) channels are reached at points.","The eight extraordinary vessels; the primary channels are reached at points.","The divergent channels; the Luo channels are reached by reading their color."] },
        ],
        watch: ["v-channels~2", "Channels: cutaneous and myofascial"],
        see: [["depth", "Depth & Pain"]],
        note: "The handbook's Luo list (3.62) calls the Triple Burner Luo \"Arm Shao Yin\"; the chart at 3.30 has Arm Shao Yang, which matches the Triple Burner channel.",
      },
      {
        id: "extra", t: "The eight extraordinary vessels", ref: "3.34-3.36",
        lead: "The deep reservoirs: they store and release Qi for the primary channels.",
        groups: [
          { h: "Properties", items: [
            "The deepest layer; they carry Yuan Qi and link to the organs that store Jing. They relate to the Kidneys.",
            "Called ditches or reservoirs: they soak up excess Qi and pass it back to the primary channels.",
            "Only Du and Ren have points of their own; the others share points on the primary channels.",
            "They link the Yin and Yang channels, control the orifices and life cycles, and are used for chronic disease.",
          ] },
          { show: "tiles", wide: true, h: "The vessels", items: [
            "Chong: gives birth to the body, Du and Ren; the sea of the twelve channels, the Zang Fu and Blood.",
            "Ren: the sea of Yin; linked with conception.",
            "Du: the sea of Yang.",
            "Dai: the belt vessel, which holds.",
            "Yang Wei and Yin Wei: the linking vessels.",
            "Yang Qiao and Yin Qiao: the bridge (stepping) vessels, accelerators of Yang and Yin.",
          ] },
        ],
        cards: [
          { id: "extra-points", q: "Which extraordinary vessels have their own points?", a: "Only Du and Ren; the others share points on the primary channels.", x: ["Only Chong and Dai; the others share points on the primary channels.","All eight of them; none share points with the primary channels.","Only Yin Qiao and Yang Qiao; the others have no points at all."] },
          { id: "extra-seas", q: "Which vessel is the sea of Yin, and which the sea of Yang?", a: "Ren is the sea of Yin; Du is the sea of Yang.", x: ["Du is the sea of Yin; Ren is the sea of Yang.","Chong is the sea of Yin; Dai is the sea of Yang.","Yin Wei is the sea of Yin; Yang Wei is the sea of Yang."] },
          { id: "extra-role", q: "Why are the extraordinary vessels called reservoirs?", a: "They absorb excess Qi from the primary channels and pass it back when needed, keeping Qi in balance.", x: ["They store excess emotions and pathogens and show them by color, keeping them from the organs.","They make Blood from Food Qi and send it to the primary channels, keeping the organs fed.","They hold the body's fluids like a lake and release them as sweat and urine, keeping fluids in balance."] },
        ],
        watch: ["v-channels~6", "Channels: the extraordinary vessels"],
        note: "The figure at 3.36 is titled \"Luo Channel Chart\" but shows the extraordinary vessels, and the 3.63 list names the stepping vessels \"Wei Mai\" where 3.35 has Qiao Mai.",
      },
      {
        id: "zangfu", t: "Zang and Fu organs", ref: "3.41-3.45",
        fig: "zangfu",
        lead: "Organs as functions: six Yin-Yang pairs, solid Zang and hollow Fu.",
        groups: [
          { show: "tiles", wide: true, h: "Zang (Yin): solid, store and manage the Five Substances", items: [
            "Heart: governs Blood and the vessels, houses the Shen; shows in the complexion, opens into the tongue, controls sweat.",
            "Pericardium: protects the Heart and shares most of its functions.",
            "Spleen: transforms and transports, controls Blood, saliva, the muscles and four limbs and the raising of Qi; opens into the mouth, shows in the lips; houses Yi.",
            "Lung: governs Qi and breathing, disperses and descends Qi, regulates the water passages, controls skin and hair; opens into the nose; houses the Po.",
            "Kidney: foundation of Yin and Yang and the Ming Men; stores Jing; governs birth, growth, reproduction and water; receives Qi; makes marrow and controls the bones; opens into the ears, shows in the hair; houses the Zhi.",
            "Liver: stores Blood and regulates its volume, keeps Qi flowing smoothly, controls the sinews, regulates menstruation; shows in the nails, opens into the eyes; houses the Hun.",
          ] },
          { show: "tiles", wide: true, h: "Fu (Yang): hollow, receive, move, transform and excrete", items: [
            "Small Intestine: receives and transforms, separating pure from turbid.",
            "Stomach: rots and ripens food, sends Qi down, is the origin of fluids.",
            "Large Intestine: separates pure from turbid, forms stool, reabsorbs fluid.",
            "Urinary Bladder: stores and excretes urine.",
            "Gall Bladder: stores and excretes bile; controls judgement and decisiveness.",
            "Triple Burner (San Jiao): the official of irrigation, a system of body cavities that moves Yuan Qi and the water passages. Upper burner a mist (head and chest), middle a foam (above the navel), lower a swamp (below the navel).",
          ] },
          { h: "The six extraordinary Yang organs", items: ["Uterus, brain, marrow, bones, blood vessels and gall bladder."] },
        ],
        cards: [
          { id: "zangfu-which", q: "Which organs are Zang and which are Fu?", a: "Zang (Yin): Heart, Pericardium, Spleen, Lung, Kidney, Liver. Fu (Yang): Small Intestine, Stomach, Large Intestine, Urinary Bladder, Gall Bladder, Triple Burner.", x: ["Zang (Yin): Small Intestine, Stomach, Large Intestine, Urinary Bladder, Gall Bladder, Triple Burner. Fu (Yang): Heart, Pericardium, Spleen, Lung, Kidney, Liver.","Zang (Yin): Heart, Pericardium, Stomach, Lung, Kidney, Gall Bladder. Fu (Yang): Small Intestine, Spleen, Large Intestine, Urinary Bladder, Liver, Triple Burner.","Zang (Yin): Heart, Small Intestine, Spleen, Stomach, Kidney, Urinary Bladder. Fu (Yang): Lung, Large Intestine, Liver, Gall Bladder, Pericardium, Triple Burner."] },
          { id: "zangfu-diff", q: "How do Zang and Fu differ?", a: "Zang are solid and store and manage the Five Substances. Fu are hollow and receive, move, transform, break down, absorb and excrete.", x: ["Zang are hollow and receive, move, transform, break down, absorb and excrete. Fu are solid and store and manage the Five Substances.","Zang are Yang and move Qi outward to the skin and muscles. Fu are Yin and hold Blood, fluids and Jing deep inside the body.","Zang sit above the waist and govern thought and the senses. Fu sit below the waist and govern digestion, urine and stool alone."] },
          { id: "zangfu-heart", q: "What does the Heart govern, and what does it house?", a: "It governs Blood and the vessels, and houses the Shen.", x: ["It governs Qi and breathing, and houses the Po.","It governs Jing and the bones, and houses the Zhi.","It governs the sinews and the eyes, and houses the Hun."] },
          { id: "zangfu-liver", q: "Name two functions of the Liver.", a: "It stores Blood and keeps Qi flowing smoothly (also controls the sinews and regulates menstruation).", x: ["It stores Jing and receives Qi (also makes marrow and controls the bones and the water passages).","It governs Qi and breathing (also regulates the water passages and controls the skin and hair).","It governs Blood and the vessels (also houses the Shen and controls sweat and the complexion)."] },
          { id: "zangfu-spleen", q: "What does the Spleen govern?", a: "Transformation and transportation; it also controls Blood, the muscles and limbs, and the raising of Qi.", x: ["Breathing and the water passages; it also controls the skin and hair, and disperses and descends Qi.","Birth, growth and reproduction; it also stores Jing, makes marrow, and controls the bones and water.","The smooth flow of Qi; it also stores Blood, controls the sinews, and regulates menstruation."] },
          { id: "zangfu-kidney", q: "What does the Kidney store, and what does it open into?", a: "Jing (Essence); it opens into the ears.", x: ["Blood; it opens into the eyes.","The Shen (Spirit); it opens into the tongue.","Yi (Intention); it opens into the mouth."] },
          { id: "zangfu-sj", q: "Describe the three burners.", a: "Upper: a mist, head and chest. Middle: a foam, above the navel. Lower: a swamp or ditch, below the navel.", x: ["Upper: a foam, head and chest. Middle: a swamp, above the navel. Lower: a mist or vapor, below the navel.","Upper: a swamp, head and chest. Middle: a mist, above the navel. Lower: a foam or froth, below the navel.","Upper: a fire, head and chest. Middle: a pot, above the navel. Lower: a drain or sink, below the navel."] },
          { id: "zangfu-extra", q: "Name the six extraordinary Yang organs.", a: "Uterus, brain, marrow, bones, blood vessels and gall bladder.", x: ["Uterus, brain, marrow, bones, blood vessels and pericardium.","Heart, lungs, liver, spleen, kidneys and pericardium.","Stomach, bladder, intestines, skin, sinews and triple burner."] },
        ],
        watch: ["v-zang-fu~1", "Zang Fu: Zang and Fu"],
        see: [["clock", "Body Clock"], ["chuden", "Five Spirits (Chuden)"]],
      },
      {
        id: "pillars", t: "The Three Pillars and other treatments", ref: "3.46-3.47",
        lead: "The basic modalities of Traditional Asian Medicine.",
        groups: [
          { show: "tiles", h: "The Three Pillars", items: [
            "Bodywork.",
            "Acupuncture: needles or moxibustion act on the Qi and Blood in the channels.",
            "Herbology: herbs taken internally, and topicals (gaomo) used externally: compresses, salves and liniments.",
          ] },
          { h: "Other treatments", items: ["Cupping, guasha (scraping), moxibustion and Qi Gong."] },
        ],
        cards: [
          { id: "pillars-three", q: "Name the Three Pillars.", a: "Bodywork, acupuncture and herbology.", x: ["Bodywork, cupping and moxibustion.","Acupuncture, guasha and Qi Gong.","Herbology, cupping and food therapy."] },
          { id: "pillars-herb", q: "Herbology has two sides. What are they?", a: "Herbs taken internally, and topicals (gaomo) used externally: compresses, salves and liniments.", x: ["Herbs burned on the skin, and herbs placed on points with needles: moxa cones, moxa sticks and needles.","Herbs taken in spring and summer, and herbs taken in autumn and winter: teas, soups and pills.","Herbs for Yin conditions, and herbs for Yang conditions: cooling teas, warming soups and tonics."] },
          { id: "pillars-other", q: "Name the other treatments the handbook lists.", a: "Cupping, guasha (scraping), moxibustion and Qi Gong.", x: ["Tuina, Shiatsu (finger pressure), Ampuku and Do-In.","Cupping, Kappo (resuscitation), Seigotsu and Tai Chi.","Moxibustion, liniments (rubbing), compresses and salves."] },
        ],
        watch: ["v-bodywork~0", "Bodywork: the Three Pillars"],
        see: [["am-topicals", "Topicals (Chuden page)"]],
      },
      {
        id: "styles", t: "Asian bodywork styles", ref: "3.47, 3.5, 2.43, 6.9-6.10",
        lead: "The bodywork forms the study guide names, and where each comes from.",
        groups: [
          { show: "tiles", h: "Chinese", items: [
            "Amma: generic bodywork.",
            "Tuina: medical bodywork.",
            "Do-In: self-treatment.",
          ] },
          { show: "tiles", h: "Japanese", items: [
            "Anma: generic bodywork.",
            "Shiatsu: medical bodywork, by thumbs, fingers and palms.",
            "Ampuku: abdominal bodywork.",
            "Jin Shin Jitsu: energy balancing.",
            "Seifukujitsu: restorative bodywork.",
            "Kappo: resuscitation techniques.",
            "Seigotsu: bone-setting techniques.",
          ] },
          { show: "tiles", h: "Also on the study guide", items: [
            "Lomi Lomi: Hawaiian bodywork.",
          ] },
          { h: "Hara and Tsubo", items: [
            "Hara is the abdomen, a symbol of vitality in Japanese bodywork (6.9); kata step 37 works the hara points (2.43).",
            "Tsubo is the Japanese name for points on the body (6.10).",
            "The 3.5 guide also lists Ashi, which the handbook doesn't describe.",
          ] },
        ],
        cards: [
          { id: "styles-medical", q: "Which style is Chinese medical bodywork, and which Japanese medical bodywork?", a: "Tuina (Chinese); Shiatsu (Japanese).", x: ["Shiatsu (Chinese); Tuina (Japanese).","Amma (Chinese); Anma (Japanese).","Do-In (Chinese); Ampuku (Japanese)."] },
          { id: "styles-ampuku", q: "What are Ampuku, Kappo and Seigotsu?", a: "Ampuku: Japanese abdominal bodywork. Kappo: resuscitation techniques. Seigotsu: bone-setting techniques.", x: ["Ampuku: Japanese bone-setting techniques. Kappo: abdominal bodywork. Seigotsu: resuscitation techniques.","Ampuku: Chinese self-treatment bodywork. Kappo: energy balancing. Seigotsu: restorative bodywork.","Ampuku: Japanese resuscitation techniques. Kappo: bone-setting techniques. Seigotsu: abdominal bodywork."] },
          { id: "styles-doin", q: "What is Do-In?", a: "Chinese self-treatment bodywork.", x: ["Japanese self-treatment bodywork.","Chinese medical bodywork.","Japanese energy-balancing bodywork."] },
          { id: "styles-seifuku", q: "What is Seifukujitsu?", a: "Japanese restorative bodywork.", x: ["Chinese restorative bodywork.","Japanese abdominal bodywork.","Hawaiian restorative bodywork."] },
          { id: "styles-generic", q: "What are Amma and Anma, and how do they differ?", a: "Both are generic bodywork: Amma is the Chinese, Anma the Japanese.", x: ["Both are generic bodywork: Anma is the Chinese, Amma the Japanese.","Both are medical bodywork: Amma is the Chinese, Anma the Japanese.","Both are self-treatment: Amma is the Japanese, Anma the Hawaiian."] },
          { id: "styles-jinshin", q: "What is Jin Shin Jitsu?", a: "Japanese energy-balancing bodywork.", x: ["Chinese energy-balancing bodywork.","Japanese bone-setting techniques.","Japanese restorative bodywork."] },
          { id: "styles-lomi", q: "Where does Lomi Lomi come from?", a: "Hawaii: it is Hawaiian bodywork.", x: ["Japan: it is Japanese bodywork.","China: it is Chinese bodywork.","Sweden: it is Swedish bodywork."] },
          { id: "styles-ashi", q: "Which term on the 3.5 study guide's list of styles and terms does the handbook not describe?", a: "Ashi.", x: ["Hara.", "Tsubo.", "Kappo."] },
          { id: "styles-terms", q: "What do Hara and Tsubo mean?", a: "Hara: the abdomen, a symbol of vitality. Tsubo: the Japanese name for points on the body.", x: ["Hara: the points on the body. Tsubo: the abdomen, a symbol of vitality.", "Hara: the head, the seat of the Shen. Tsubo: the channels that join the points.", "Hara: the lower back, home of the Life Gate. Tsubo: the bones of the spine."] },
        ],
        watch: ["v-bodywork~3", "Bodywork: Asian bodywork styles"],
      },
      {
        id: "eight", t: "The Eight Principles", ref: "3.48-3.49",
        fig: "eight",
        lead: "Four pairs that sort a condition's nature and let you read pain.",
        groups: [
          { fold: true, h: "The four pairs", items: ["Yin and Yang, interior and exterior, cold and hot, deficient and excess. Interior, cold and deficient are Yin; exterior, hot and excess are Yang."] },
          { fold: true, h: "Reading the signs", items: [
            "Yin: worse at rest and at night, swollen, heavy. Yang: worse with activity and in the day.",
            "Interior: chronic, deep, on the torso. Exterior: acute, superficial, on the limbs.",
            "Cold: cold to touch, worse with cold, eased by heat. Hot: the reverse.",
            "Deficient: better with pressure. Excess: worse with pressure.",
          ] },
          { show: "tiles", wide: true, h: "Reading pain", items: [
            "Eased after eating: deficient; worse after eating: excess.",
            "Worse in humid weather, or heavy: Yin dampness.",
            "Bloating or fullness: excess, stagnant Qi.",
            "Sharp, stabbing, fixed: excess, congealed Blood.",
            "Moves from place to place: Yang, wind or stagnant Qi.",
          ] },
        ],
        cards: [
          { id: "eight-pairs", q: "Name the four pairs of the Eight Principles.", a: "Yin and Yang, interior and exterior, cold and hot, deficient and excess.", x: ["Yin and Yang, Qi and Blood, wind and damp, deficient and excess.","Yin and Yang, upper and lower, dry and damp, fast and slow.","Heaven and Earth, interior and exterior, cold and hot, Zang and Fu."] },
          { id: "eight-press", q: "Pain that is better with pressure is ___; worse with pressure is ___.", a: "Deficient; excess.", x: ["Excess; deficient.","Cold; heated.","Interior; exterior."] },
          { id: "eight-int", q: "How do you tell an interior condition from an exterior one?", a: "Interior: chronic, deep, on the torso. Exterior: acute, superficial, on the limbs.", x: ["Interior: acute, superficial, on the limbs. Exterior: chronic, deep, on the torso.","Interior: worse with pressure, eased by cold. Exterior: better with pressure, eased by heat.","Interior: acute, deep, on the head. Exterior: chronic, superficial, on the back."] },
          { id: "eight-fixed", q: "What does sharp, stabbing pain fixed in one place indicate?", a: "Excess: congealed Blood.", x: ["Deficient: congealed Blood.","Yang: wind or stagnant Qi.","Yin: heavy dampness."] },
          { id: "eight-moves", q: "What does pain that moves from place to place indicate?", a: "Yang: wind or stagnant Qi.", x: ["Yin: damp or congealed Blood.","Excess: congealed Blood.","Interior: cold or damp."] },
        ],
        watch: ["v-eight-principles~1", "Eight Principles: the four pairs"],
        see: [["depth", "Depth & Pain"]],
      },
      {
        id: "external", t: "The six external pathogens", ref: "3.50-3.54",
        lead: "Climatic factors that enter a weakened body through the skin or the openings.",
        groups: [
          { h: "How they act", items: [
            "Three causes of disease: external, internal (the emotions) and miscellaneous.",
            "The pathogens follow the seasons, enter between skin and muscle or through the nose and mouth, alone or together, and only affect a body that is weakened.",
          ] },
          { show: "tiles", wide: true, h: "The six", items: [
            "Wind: the leading cause; moves, changes, comes on suddenly; often carries cold or heat. Cough, runny nose, headache, dizziness, sneezing.",
            "Cold: Yin; contracts, congeals and stagnates; injures Yang Qi. Aversion to cold, stabbing body pain, cramps, achy stiff joints, diarrhea.",
            "Heat or Fire: Yang; rises, uses up Qi and fluids, stirs the Blood, can make wind. Redness and intense heat.",
            "Damp: Yin, heavy and sticky; sinks and stagnates; worse in rain or humidity. Swelling, lethargy, aching joints, heavy chest.",
            "Dryness: dries and puckers; harms the Lungs. Dry skin, hair, mouth and stools, cracked lips.",
            "Summer Heat: hot, rising and dispersing, often with damp. Heavy sweating, parched mouth, headache, palpitations, nausea.",
          ] },
        ],
        cards: [
          { id: "external-six", q: "Name the six external pathogens.", a: "Wind, Cold, Heat (Fire), Damp, Dryness and Summer Heat.", x: ["Wind, Cold, Heat (Fire), Damp, Dryness and Phlegm.","Anger, Joy, Worry, Fear, Shock and Sadness.","Wind, Cold, Heat (Fire), Damp, Pestilence and Trauma."] },
          { id: "external-wind", q: "Which pathogen is the leading cause of disease, and how does it behave?", a: "Wind: it moves and changes, comes on suddenly, and often combines with cold or heat.", x: ["Cold: it contracts and congeals, settles in slowly, and often combines with damp or dryness.","Damp: it is heavy and sticky, comes on slowly, and often combines with heat or cold.","Heat: it rises and uses up fluids, comes on suddenly, and often turns into wind or damp."] },
          { id: "external-damp", q: "Describe Damp and its signs.", a: "Heavy, sticky, Yin; it sinks and stagnates and is worse in humid weather. Swelling, lethargy, aching joints, a heavy chest.", x: ["Light, moving, Yang; it rises and disperses and is worse in windy weather. Cough, runny nose, headache, sneezing.","Dry, puckering, Yang; it harms the Lungs and is worse in dry weather. Dry skin, cracked lips, dry mouth and stools.","Hot, rising, Yang; it uses up fluids and stirs the Blood. Redness, intense heat, heavy sweating, a parched mouth."] },
          { id: "external-cold", q: "Is Cold Yin or Yang, and what does it do?", a: "Yin. It contracts, congeals and stagnates, and injures Yang Qi.", x: ["Yang. It rises, uses up fluids and stirs the Blood, and can make wind.","Yin. It dries and puckers, and harms the Lungs and the skin.","Yang. It moves and changes, comes on suddenly, and carries heat."] },
          { id: "external-weak", q: "Who do the external pathogens affect?", a: "Only a body that is weakened; exceptionally healthy people aren't affected.", x: ["Every body equally; even exceptionally healthy people are always affected.","Only the elderly and children; healthy adults of working age aren't affected.","Only a body that is strong; a weakened body draws Wei Qi inward and is spared."] },
          { id: "external-causes", q: "Name the three causes of disease.", a: "External (the six pathogens), internal (the emotions) and miscellaneous.", x: ["External (the emotions), internal (the six pathogens) and miscellaneous.","External (the six pathogens), internal (diet and overwork) and inherited.","Heaven (the weather), Earth (diet and trauma) and the person (Jing)."] },
        ],
        watch: ["v-causes~1", "Causes: the six external pathogens"],
        see: [["lenses", "Two Lenses"]],
      },
      {
        id: "emotions", t: "The seven emotions", ref: "3.55",
        lead: "The internal causes of disease; every emotion affects the Heart.",
        groups: [
          { show: "tiles", h: "Emotion, organ and effect on Qi", items: [
            "Anger: Liver; makes Qi rise.",
            "Joy: Heart; slows Qi.",
            "Pensiveness: Spleen; knots Qi.",
            "Worry: Lungs and Spleen; knots Qi.",
            "Fear: Kidney; makes Qi descend.",
            "Shock: Heart; scatters Qi.",
            "Sadness: Lungs and Heart; dissolves Qi.",
          ] },
          { h: "Effects of strain", items: ["Qi stagnation, Blood stasis, heat and fire. Each emotion counteracts another."] },
        ],
        cards: [
          { id: "emotions-seven", q: "Name the seven emotions.", a: "Anger, joy, pensiveness, worry, fear, shock and sadness.", x: ["Anger, joy, pensiveness, worry, fear, love and hatred.","Wind, cold, heat, damp, dryness, worry and fear.","Anger, joy, worry, fear, sadness, shame and guilt."] },
          { id: "emotions-anger", q: "What does anger do to Qi, and which organ?", a: "Makes Qi rise; Liver.", x: ["Makes Qi descend; Kidney.","Scatters Qi; Heart.","Knots Qi; Spleen."] },
          { id: "emotions-fear", q: "What does fear do to Qi, and which organ?", a: "Makes Qi descend; Kidney.", x: ["Makes Qi rise; Liver.","Dissolves Qi; Lungs.","Knots the Qi; Spleen."] },
          { id: "emotions-shock", q: "What does shock do to Qi?", a: "Scatters it (Heart).", x: ["Slows it (Heart).","Knots it (Spleen).","Makes it rise (Liver)."] },
          { id: "emotions-knot", q: "Which emotions knot the Qi?", a: "Pensiveness (Spleen) and worry (Lungs and Spleen).", x: ["Anger (Liver) and sadness (Lungs and Heart).","Fear (Kidney) and shock (Heart and Kidney).","Joy (Heart) and sadness (Lungs and Heart)."] },
        ],
        watch: ["v-causes~7", "Causes: the seven emotions"],
        see: [["phases", "Five Phases"]],
        note: "The study guide (3.6) lists \"Heart\" among the emotions; the chart at 3.55 shows that should be Shock.",
      },
      {
        id: "misc", t: "Miscellaneous causes", ref: "3.6, 3.56",
        lead: "Causes that are neither climate nor emotion.",
        groups: [
          { show: "tiles", wide: true, h: "The causes", items: [
            "Diet: too little, too much, poor quality, or foods energetically wrong (cold, sweet, hot and greasy).",
            "Overwork: long hours without rest over years, leading to Yin deficiency.",
            "Physical activity: too much depletes the Spleen and Liver and stagnates Qi; too little leads to deficient or stagnant Qi and dampness.",
            "Rest and sleep.",
            "Trauma, bites and burns: light trauma stagnates Qi; severe trauma causes Blood stasis.",
            "Pestilence.",
          ] },
        ],
        cards: [
          { id: "misc-list", q: "Name the miscellaneous causes of disease.", a: "Diet, overwork, physical activity (too much or too little), rest and sleep, trauma (with bites and burns), and pestilence.", x: ["Wind, cold, heat (fire), damp, dryness (and its signs), summer heat (with damp), and pestilence.","Anger, joy, pensiveness (too much or too little), worry, fear (with shock), and sadness.","Heredity, climate, emotions (too strong or held in), age and gender, Jing (spent by excess), and fate."] },
          { id: "misc-exercise", q: "What does too little exercise lead to?", a: "Deficient Qi, stagnant Qi and Dampness.", x: ["Depleted Spleen and Liver, and stagnant Qi.","Yin deficiency, Blood stasis and Dryness.","Rebellious Qi, Blood heat and Wind."] },
          { id: "misc-guide", q: "The study guide lists five miscellaneous causes. What are they?", a: "Diet, exercise, breath, sleep and trauma.", x: ["Diet, overwork, rest, sleep and pestilence.","Wind, cold, heat, damp and dryness.","Diet, exercise, emotions, weather and age."] },
          { id: "misc-trauma", q: "What does light trauma cause, and what does severe trauma cause?", a: "Light trauma: Qi stagnation. Severe trauma: Blood stasis.", x: ["Light trauma: Blood stasis. Severe trauma: Qi stagnation.","Light trauma: Qi deficiency. Severe trauma: Yin deficiency.","Light trauma: Blood heat. Severe trauma: collapsed Qi."] },
          { id: "misc-overwork", q: "Years of overwork lead to what?", a: "Yin deficiency.", x: ["Yang excess.","Blood stasis.","Damp and phlegm."] },
        ],
        watch: ["v-causes~9", "Causes: miscellaneous causes"],
        note: "The study guide (3.6) and the handbook page on them (3.56) list different causes. The guide has diet, exercise, breath, sleep and trauma; the page has diet, overwork, physical activity, rest and sleep, trauma and pestilence. Breath is only on the guide's list.",
      },
      {
        id: "effects", t: "Effects of bodywork", ref: "3.57-3.58",
        lead: "How Eastern, Western, Hawaiian and DZRRT bodywork see what they do.",
        groups: [
          { h: "Eastern", items: [
            "The primary goal is to restore balance: regulate Qi, balance Yin and Yang, smooth the channels, coordinate the organs and move Qi and Blood.",
            "It also speeds injury recovery, relieves pain by moving Qi, disperses Blood stagnation, eases spasm and loosens scar tissue.",
          ] },
          { h: "Western", items: [
            "Helps lymph and blood circulate, stretches tense muscles, loosens scar tissue, clears waste, eases stress and releases fascia.",
            "Swedish massage works from the limbs toward the heart.",
          ] },
          { h: "Hawaiian: Lomi Lomi", items: [
            "Breaks the body down so it can rebuild itself.",
            "Works away from the heart, and uses the forearm and elbow, which Swedish did not.",
          ] },
          { h: "Seifukujitsu and DZRRT", items: [
            "Regulates and balances Qi, increases circulation, and works the myofascial channels.",
            "Moves with the channels, head to toe and medial to lateral; deep, with the forearm rock.",
            "Benefits: moves Qi, lengthens life, improves circulation, moves the bones, relieves pain, restores balance.",
            "Professor Okazaki brought Lomi Lomi and Asian therapies such as Seifukujitsu into his restorative bodywork.",
          ] },
        ],
        cards: [
          { id: "effects-goal", q: "What is the primary goal of Asian bodywork?", a: "To restore balance (of Qi, and of Yin and Yang).", x: ["To move lymph (and clear waste from the muscles).","To tonify the Kidneys (and build Jing and Yuan Qi).","To break the body down (so it can rebuild itself)."] },
          { id: "effects-swedish", q: "Which way does Swedish massage work, and which way Lomi Lomi?", a: "Swedish works from the limbs toward the heart; Lomi Lomi works away from the heart.", x: ["Swedish works away from the heart; Lomi Lomi works from the limbs toward the heart.","Swedish works from head to toe; Lomi Lomi works from medial to lateral.","Swedish works from the trunk out to the limbs; Lomi Lomi also works out from the trunk."] },
          { id: "effects-lomi", q: "What did Lomi Lomi use that Swedish did not?", a: "The forearm and elbow.", x: ["The thumbs and palms.","The knees and feet.","Oils and hot stones."] },
          { id: "effects-dzrrt", q: "Which channels does DZRRT directly affect, and in what direction does it move?", a: "The myofascial channels. It moves with the channels, head to toe and medial to lateral.", x: ["The primary channels. It moves against the channels, toe to head and lateral to medial.","The eight extraordinary vessels. It moves toward the heart, limbs to trunk.","The divergent channels. It moves away from the heart, trunk to limbs and front to back."] },
          { id: "effects-benefits", q: "Name the benefits of DZRRT the handbook lists.", a: "Moves Qi, lengthens life, improves circulation, moves the bones, relieves pain and restores balance.", x: ["Builds Jing, cures disease, cleanses the Blood, sets fractures, removes toxins and calms the Shen.","Tonifies Yin, expels pathogens, drains Dampness, sets the bones, clears heat and calms the mind.","Moves lymph, burns fat, detoxifies the organs, cures infection, numbs pain and replaces Jing."] },
        ],
        watch: ["v-bodywork~4", "Bodywork: two views of bodywork"],
        see: [["kata", "Kata"]],
      },
      {
        id: "exams", t: "The Four Examinations", ref: "3.59-3.61",
        lead: "Inspect the outside to learn about the inside.",
        groups: [
          { show: "tiles", wide: true, h: "The four", items: [
            "Looking: face, eyes, tongue, ears, body, spirit and demeanor.",
            "Listening and smelling: voice, breath, cough, vomiting, hiccups, bowel sounds and odors.",
            "Asking: the ten questions, on chills and fever, sweating, head and body, chest and abdomen, diet and appetite, stools and urine, sleep, eyes and ears, thirst, pain, and medical history.",
            "Palpating: local areas that hurt or swell, the Mu points (front) and Shu points (back) for the organs, and the radial pulse.",
          ] },
        ],
        cards: [
          { id: "exams-four", q: "Name the Four Examinations.", a: "Looking, listening and smelling, asking, and palpating.", x: ["Looking, tasting, asking, and taking the temperature.","Pulse, tongue, Mu points, and Shu points.","Looking, listening and smelling, testing, and imaging."] },
          { id: "exams-palp", q: "What three things are palpated?", a: "Local painful or swollen areas, the Mu (front) and Shu (back) points, and the radial pulse.", x: ["The tongue and its coat, the Source (wrist) and Luo (ankle) points, and the carotid pulse.","The skin's color and odor, the Luo (side) and Jing (tip) points, and the breath.","Hara (the belly), the Tsubo along the spine, and the Long Life points."] },
          { id: "exams-mu", q: "Where are the Mu points and the Shu points?", a: "Mu points on the front of the trunk; Shu points on the back.", x: ["Mu points on the back; Shu points on the front of the trunk.","Mu points on the wrists and ankles; Shu points on the head.","Mu points on the inner limbs; Shu points on the outer limbs."] },
          { id: "exams-asking", q: "Give five of the ten questions' topics.", a: "Any five of: chills and fever, sweating, head and body, chest and abdomen, diet and appetite, stools and urine, sleep, eyes and ears, thirst, pain, medical history.", x: ["Any five of: tongue color, tongue coat, face color, voice, breath, odor, pulse depth, pulse speed, Mu points, Shu points, posture.","Any five of: hair and nails, skin tone, gait and posture, handwriting, mood, energy level, body weight, age and height, hand dominance.","Any five of: wind, cold, heat and fire, damp, dryness, summer heat, anger, joy, pensiveness and worry, fear and shock, sadness and grief."] },
        ],
        watch: ["v-assessment~0", "Assessment: four ways to assess"],
      },
    ],
  },

  chuden: {
    t: "Chuden Ichi additions",
    ref: "Handbook 3.89-3.101, 3.46",
    lead: "What the Chuden Ichi handbook adds to the Shoden theory. The Shoden study guide doesn't list these, but they are this program's own material.",
    note: "These pages describe the course's traditional framework for shaping a session. They are not medical advice; refer as the handbook directs.",
    sections: [
      {
        id: "phase-chart", t: "The Five Phases in depth", ref: "3.91-3.92",
        lead: "Why \"phases\", and what each phase is like.",
        groups: [
          { h: "Why phases", items: ["Taught as the Five Elements in the 1990s; renamed Five Phases because \"elements\" suggests something static, and the system is about change."] },
          { show: "tiles", wide: true, h: "Each phase's character", items: [
            "Wood: growing, flexible and rooted. Spring, east, wind; sour; shout.",
            "Fire: dry, hot, rising, moving. Summer, south, heat; bitter; laugh.",
            "Earth: productive, fertile, with potential for growth. Late summer, center, damp; sweet; sing.",
            "Metal: cutting, hard, conducting. Autumn, west, dryness; pungent; weep.",
            "Water: wet, cool, sinking, flowing, yielding. Winter, north, cold; salty; groan.",
          ] },
        ],
        cards: [
          { id: "phase-chart-why", q: "Why does the course say \"Five Phases\" rather than \"Five Elements\"?", a: "\"Elements\" suggests something static; \"phases\" stresses the constant change in the system.", x: ["\"Elements\" sounds too Western; \"phases\" is the newer word that most modern TCM texts use.","\"Elements\" implies physical substances; \"phases\" stresses the order of the four seasons.","\"Elements\" was used only in Shoden; \"phases\" marks the deeper Chuden Ichi level of study."] },
          { id: "phase-chart-voice", q: "Match each phase to its voice.", a: "Wood shouts, Fire laughs, Earth sings, Metal weeps, Water groans.", x: ["Wood laughs, Fire shouts, Earth groans, Metal sings, Water weeps.","Wood weeps, Fire sings, Earth laughs, Metal groans, Water shouts.","Wood sings, Fire groans, Earth shouts, Metal laughs, Water weeps."] },
          { id: "phase-chart-char", q: "Which phase is wet, cool, sinking and yielding, and which is growing, flexible and rooted?", a: "Water; Wood.", x: ["Earth; Fire.","Metal; Earth.","Wood; Water."] },
        ],
        watch: ["v-five-phases~0", "Five Phases: phases, not elements"],
        see: [["phases", "Five Phases"]],
      },
      {
        id: "spirits", t: "The Five Spirits and the fluids", ref: "3.92-3.93",
        lead: "The spirit each Zang organ houses, and the fluid it makes.",
        groups: [
          { show: "tiles", h: "The Five Spirits", items: [
            "Heart houses the Shen: spirit, personality.",
            "Lung houses the Po: the animal soul.",
            "Liver houses the Hun: the spiritual soul, the sense of right and wrong.",
            "Spleen houses the Yi: mind, reasoning, thought beyond instinct.",
            "Kidney houses the Zhi: willpower, which activates the Shen.",
          ] },
          { h: "The fluids", items: [
            "Liver: tears. Heart: sweat. Spleen: saliva. Lung: mucus. Kidney: urine or synovial fluid.",
          ] },
        ],
        cards: [
          { id: "spirits-five", q: "Which spirit does each Zang organ house?", a: "Heart: Shen. Lung: Po. Liver: Hun. Spleen: Yi. Kidney: Zhi.", x: ["Heart: Yi. Lung: Hun. Liver: Po. Spleen: Zhi. Kidney: Shen.","Heart: Hun. Lung: Zhi. Liver: Shen. Spleen: Po. Kidney: Yi.","Heart: Zhi. Lung: Yi. Liver: Po. Spleen: Shen. Kidney: Hun."] },
          { id: "spirits-hun", q: "What is the Hun, and where does it live?", a: "The spiritual soul, one's sense of right and wrong; housed in the Liver.", x: ["The animal soul, one's instinctive side; housed in the Lung.","Willpower, one's steady drive and resolve; housed in the Kidney.","Mind and reasoning, thought beyond instinct; housed in the Spleen."] },
          { id: "spirits-po", q: "What is the Po, and where does it live?", a: "The animal soul, the animalistic side; housed in the Lung.", x: ["The spiritual soul, the sense of right and wrong; housed in the Liver.","Spirit and personality, the self; housed in the Heart.","Willpower, the steady drive; housed in the Kidney."] },
          { id: "spirits-zhi", q: "What is the Zhi?", a: "Willpower, housed in the Kidney; it activates the Shen.", x: ["Reasoning, housed in the Spleen; it governs the Hun.","The animal soul, housed in the Lung; it anchors the Shen.","Spirit, housed in the Heart; it activates the Yi."] },
          { id: "spirits-fluids", q: "Which fluid does each Zang make?", a: "Liver tears, Heart sweat, Spleen saliva, Lung mucus, Kidney urine or synovial fluid.", x: ["Liver saliva, Heart tears, Spleen urine or synovial fluid, Lung sweat, Kidney mucus.","Liver mucus, Heart saliva, Spleen tears, Lung urine or synovial fluid, Kidney sweat.","Liver urine or synovial fluid, Heart mucus, Spleen sweat, Lung tears, Kidney saliva."] },
        ],
        watch: ["v-five-phases~7", "Five Phases: the Five Spirits"],
      },
      {
        id: "buxie", t: "Bu and Xie", ref: "3.93",
        fig: "buxie",
        lead: "Treatment principles: fill what is deficient, empty what is in excess.",
        groups: [
          { fold: true, h: "Bu (\"boo\"): for deficiency", items: [
            "Summon Qi to the point and fill it up; bring Yang to Yin.",
            "Increase functional activity.",
            "Draw surface (Wei) Qi inward with mild stimulation.",
            "A point that feels hollow under pressure calls for Bu.",
          ] },
          { fold: true, h: "Xie (\"shay\"): for excess", items: [
            "Sedate the Qi in the point and empty it out; bring Yin to Yang.",
            "Decrease functional activity.",
            "Draw interior Qi to the surface with strong stimulation.",
          ] },
          { h: "Why it matters", items: ["They are principles, not techniques. Knowing them prevents iatrogenic harm: harm caused by the treatment itself."] },
        ],
        cards: [
          { id: "buxie-which", q: "Which principle treats deficiency, and which excess?", a: "Bu treats deficiency; Xie treats excess.", x: ["Bu treats excess; Xie treats deficiency.","Bu treats cold; Xie treats heat.","Bu treats acute pain; Xie treats chronic pain."] },
          { id: "buxie-stim", q: "Bu uses ___ stimulation; Xie uses ___ stimulation.", a: "Mild; strong.", x: ["Strong; mild.","Mild; mild.","Strong; strong."] },
          { id: "buxie-dir", q: "Which way does Bu move Qi, and which way Xie?", a: "Bu brings surface (Wei) Qi to the interior; Xie brings interior Qi to the surface.", x: ["Bu brings interior Qi to the surface; Xie brings surface (Wei) Qi to the interior.","Bu draws Yin up to meet Yang at the surface; Xie draws Yang down into the Yin interior.","Bu sends Qi up toward the head; Xie sends Qi down toward the feet."] },
          { id: "buxie-func", q: "What does each do to functional activity?", a: "Bu increases it; Xie decreases it.", x: ["Bu decreases it; Xie increases it.","Bu stops it; Xie restarts it.","Bu keeps it steady; Xie increases it."] },
          { id: "buxie-why", q: "Why must you know Bu and Xie?", a: "To avoid iatrogenic harm, harm caused by the treatment itself.", x: ["To diagnose disease, which the course allows a practitioner to do.","To set the kata order, since Bu steps must come before Xie steps.","To time the session by the Body Clock, the organ hours of the day."] },
        ],
        watch: ["v-assessment~4", "Assessment: Bu and Xie"],
      },
      {
        id: "personality", t: "Personality and the phases", ref: "3.94-3.95",
        lead: "The five personality types, with each one's strengths and shadow.",
        groups: [
          { show: "tiles", wide: true, h: "The types", items: [
            "Wood (Liver): bold, decisive, critical thinkers who do well under pressure; can turn aggressive or tyrannical. Short, stocky.",
            "Fire (Heart): warm, generous, intuitive, emotionally wild; can be excitable with unrealistic hopes. Angular but robust, red.",
            "Earth (Spleen): the reliable mother or best friend, social and serving; can be overbearing and obsessed with detail. Heavy, large.",
            "Metal (Lung): philosophers with lofty ideals, logic and self-discipline; can be dogmatic and rigid, thinking without acting. Skinny, angular.",
            "Water (Kidney): tough, independent, with deep reserves and steady will; can harden into suspicion. Skinny, wiry.",
          ] },
        ],
        cards: [
          { id: "personality-wood", q: "Describe the Wood type.", a: "Bold, decisive, a critical thinker who performs under pressure; can become aggressive or tyrannical. Liver, anger, green, spring.", x: ["Tough, independent, self-possessed, with deep reserves; can become hardened or suspicious. Kidney, fear, black, winter.","Warm, generous, intuitive and emotionally wild; can become excitable with unrealistic hopes. Heart, joy, red, early summer.","Reliable, social and serving, a mother or best friend; can become overbearing or intrusive. Spleen, pensiveness, yellow, late summer."] },
          { id: "personality-earth", q: "Which type is the mother or best friend, and what is its shadow side?", a: "Earth (Spleen): reliable and serving, but can become overbearing, intrusive and obsessed with detail.", x: ["Metal (Lung): reliable and principled, but can become dogmatic, rigid and obsessed with rules.","Water (Kidney): steady and self-reliant, but can become hardened, suspicious and withdrawn.","Fire (Heart): warm and generous, but can become excitable, scattered and unrealistic."] },
          { id: "personality-metal", q: "Which type is the philosopher or sage?", a: "Metal (Lung): lofty ideals, logic, self-discipline; can become dogmatic and inflexible.", x: ["Water (Kidney): deep reserves, steady will, independence; can become hardened and suspicious.","Earth (Spleen): reliability, service, sociability; can become overbearing and intrusive.","Wood (Liver): boldness, decisiveness, critical thought; can become aggressive and tyrannical."] },
          { id: "personality-water", q: "Describe the Water type.", a: "Tough, independent, self-possessed, with a steady will; can turn hardened, rigid or suspicious. Kidney, fear, black, winter.", x: ["Bold, decisive, a critical thinker under pressure; can turn aggressive or tyrannical. Liver, anger, green, spring.","Lofty ideals, logic and self-discipline; can turn dogmatic, rigid or detached. Lung, grief, white, autumn.","Reliable, social and serving, like a best friend; can turn overbearing or intrusive. Spleen, pensiveness, yellow, late summer."] },
          { id: "personality-fire", q: "Describe the Fire type.", a: "Warm, generous, intuitive and emotionally wild; can be excitable with unrealistic expectations. Heart, joy, red, early summer.", x: ["Bold, decisive and a critical thinker under pressure; can be aggressive or tyrannical. Liver, anger, green, spring.","Lofty ideals, logic and great self-discipline; can be dogmatic, rigid and inflexible. Lung, grief, white, autumn.","Tough, independent, self-possessed, with a steady will; can be hardened or suspicious. Kidney, fear, black, winter."] },
        ],
        watch: ["v-five-phases~8", "Five Phases: five personality types"],
        see: [["phases", "Five Phases"]],
      },
      {
        id: "lifegate", t: "Life Gate and Premier Fire", ref: "3.96",
        lead: "The fire around the Kidneys that the course calls the origin of life.",
        groups: [
          { h: "What they are", items: [
            "The Life Gate (Ming Men) sits around the Kidneys; keeping it strong keeps you healthy. Its key is an abundance of Blood.",
            "Premier Fire is the origin of life, the \"oomph\".",
            "Circulating Qi and Blood, through massage and Qigong, strengthens the Life Gate fire.",
          ] },
          { h: "Two schools of health", items: [
            "Premier Fire (pre-natal): keep the Premier Fire fed and all else follows; for example Tai Chi and Qigong.",
            "Spleen (post-natal): eat and live well to preserve Jing; for example karate.",
          ] },
          { h: "Looking after it", items: [
            "Good breathing and meditation, supportive foods, and not working in ways that burn it out.",
            "Deficient Premier Fire: the person feels cold, needs a sweater, is cold to the touch, and the low back feels cold. The handbook suggests warming the lumbar area (Tiger Balm or a heat pad), which warms the hands and feet.",
          ] },
        ],
        cards: [
          { id: "lifegate-where", q: "Where is the Life Gate, and what is its key?", a: "Around the Kidneys; an abundance of Blood.", x: ["Around the Heart; an abundance of Qi.","Below the navel; a steady supply of Jing.","Around the Spleen; good digestion of food."] },
          { id: "lifegate-boost", q: "What strengthens the Life Gate fire?", a: "Circulating Qi and Blood, through massage and Qigong (also good breathing and meditation).", x: ["Holding Qi still, through fasting and silence (also long sleep and as little movement as possible).","Cooling the lumbar area, through ice packs and cold soaks (also bitter, cold foods).","Resting the body completely, through long sleep (also avoiding all exercise and massage)."] },
          { id: "lifegate-def", q: "What are the signs of deficient Premier Fire, and what does the handbook suggest?", a: "Feeling cold, cold to the touch, a cold low back. Warm the lumbar area, such as Tiger Balm or a heat pad.", x: ["Feeling hot, a red face, a burning low back. Cool the lumbar area, such as ice packs or a cold compress.","Feeling heavy, swollen legs, a damp low back. Dry the lumbar area, such as Dit Da Jiao or a dry towel.","Feeling restless, a racing heart, a tight neck. Sedate the neck, such as strong Xie stimulation at GB 20."] },
          { id: "lifegate-schools", q: "Name the two schools of Chinese health.", a: "Premier Fire (pre-natal; Tai Chi, Qigong) and Spleen (post-natal; eat and live right to preserve Jing).", x: ["Liver (pre-natal; Tai Chi, Qigong) and Kidney (post-natal; eat and live right to preserve Jing).","Premier Fire (post-natal; karate, boxing) and Spleen (pre-natal; rest and fast to preserve Jing).","Heart (pre-natal; meditation, prayer) and Lung (post-natal; breathe right to preserve Wei Qi)."] },
        ],
        watch: ["v-zang-fu~6", "Zang Fu: Life Gate and Premier Fire"],
      },
      {
        id: "pain", t: "The six pain types", ref: "3.97",
        lead: "How each kind of pain feels.",
        groups: [
          { show: "tiles", wide: true, h: "The types", items: [
            "Qi: achy and delayed; fine on waking, worse as the day goes on.",
            "Blood: sharp and fixed, stiff, with less range of motion; worse in the morning or after rest, better with activity.",
            "Wind: comes and goes, and wanders.",
            "Damp: heavy, swollen, sluggish, dull cramps.",
            "Cold: contracting, fast stabbing pain, sharp cramps.",
            "Hot: burning, feverish, red skin or rash.",
          ] },
        ],
        cards: [
          { id: "pain-six", q: "Name the six pain types.", a: "Qi, Blood, Wind, Damp, Cold and Hot.", x: ["Qi, Blood, Wind, Dry, Cold and Summer Heat.","Acute, chronic, sharp, dull, fixed and moving.","Yin, Yang, Excess, Deficiency, Hot and Cold."] },
          { id: "pain-qi-blood", q: "How do Qi pain and Blood pain differ through the day?", a: "Qi pain is fine on waking and builds as the day goes on. Blood pain is worse in the morning or after rest and better with activity.", x: ["Qi pain is worse in the morning or after rest and better with activity. Blood pain is fine on waking and builds as the day goes on.","Qi pain is worst at night and eases by morning. Blood pain is the same all day and does not change with activity.","Qi pain comes and goes and wanders through the day. Blood pain is burning and feverish, worst in the afternoon heat."] },
          { id: "pain-damp", q: "Heavy, swollen, sluggish pain with dull cramps is which type?", a: "Damp.", x: ["Cold.","Wind.","Blood."] },
          { id: "pain-cold", q: "Contracting, fast stabbing pain with sharp cramps is which type?", a: "Cold.", x: ["Hot.","Damp.","Wind."] },
        ],
        watch: ["v-eight-principles~3", "Eight Principles: six types of pain"],
        see: [["depth", "Depth & Pain (treatment for each type)"]],
      },
      {
        id: "tienqi", t: "Tien Qi, Yuan Qi and Jing", ref: "3.98",
        fig: "tienqi",
        lead: "How the course traces Qi from heaven into the body.",
        groups: [
          { fold: true, h: "The chain", items: [
            "Tien Qi, heavenly Qi: the most basic form, everywhere, light and potential.",
            "Housed in the Kidney it becomes Jing, unique to you. Jing can be repaired, but it is limited.",
            "Yuan Qi is the push behind Jing, the power for anything the body does. It is not nourishment, acts only on Jing, and can't be repaired.",
            "Jing condenses into the organs, and Qi passes from the organs through the channels to the rest of you: Qi, Jing, organs, channels and body.",
          ] },
          { h: "Health and Seifukujitsu", items: [
            "A basic definition of health is an abundance of Tien Qi, and its use.",
            "Seifukujitsu restores Qi by re-establishing its natural flow.",
          ] },
        ],
        cards: [
          { id: "tienqi-what", q: "What is Tien Qi?", a: "Heavenly Qi: the most basic form of Qi, everywhere, light and potential.", x: ["Earthly Qi: the Qi taken in from food, made by the Spleen and Stomach.","Inherited Qi: the push behind Jing, which can never be repaired.","Defensive Qi: the Qi on the surface that guards against pathogens."] },
          { id: "tienqi-yuan", q: "What is Yuan Qi, and can it be repaired?", a: "The power, the push behind Jing, needed for anything the body does. It can't be repaired; Jing can.", x: ["The nourishment the body draws from food and air. It can be repaired; Jing can't.","Heavenly Qi, the most basic Qi, everywhere and light. It can be repaired; Jing can't.","Essence stored in the Kidney, unique to each person. It can be repaired; so can Jing."] },
          { id: "tienqi-chain", q: "Give the chain from Qi to the body.", a: "Qi, then Jing, then the organs, then the channels and body.", x: ["Jing, then Qi, then the channels, then the organs and body.","Qi, then the channels, then Jing, then the organs and body.","Qi, then the organs, then Jing, then the channels and body."] },
          { id: "tienqi-health", q: "What is the course's basic definition of health?", a: "An abundance of Tien Qi, and its use.", x: ["An abundance of Yuan Qi, and its storage.","Freedom from pain, and full range of motion.","A store of Jing, kept unused for later."] },
        ],
      },
      {
        id: "jinshang", t: "Jinshang: three stages of injury", ref: "3.99",
        fig: "jinshang",
        lead: "Ligament, tendon and muscle injuries, and what each stage calls for.",
        groups: [
          { fold: true, h: "First stage", items: [
            "Swelling, pain and redness dominate; usually 4 to 7 days (2 to 3 in light cases).",
            "Aim: move Blood, clear heat, reduce swelling, ease pain. Only cooling liniments and topicals.",
          ] },
          { fold: true, h: "Second stage", items: [
            "Swelling and pain remain but milder; up to about 3 weeks.",
            "Qi and Blood are stuck and need dispersing: massage, steam, soaks and compresses.",
          ] },
          { fold: true, h: "Third stage", items: [
            "From about a month after the injury, once swelling and redness have gone; aching and stiffness remain, and the joint is aggravated by cold.",
            "Aim: move Qi, open the connecting vessels, disperse cold and damp, soothe the sinews. Hard plasters, moxibustion, massage, steam and soaks.",
          ] },
        ],
        cards: [
          { id: "jinshang-what", q: "What does Jinshang cover?", a: "Ligament, tendon and muscle damage.", x: ["Bone, cartilage and joint damage.","Skin, nerve and blood vessel damage.","Organ, channel and Qi damage."] },
          { id: "jinshang-one", q: "How long does the first stage last, and what topicals are used?", a: "Usually 4 to 7 days (2 to 3 if light). Only cooling liniments and topicals.", x: ["Usually 1 to 2 days (3 to 4 if severe). Only warming liniments and red Tiger Balm.","Usually 2 to 3 weeks (1 week if light). Hard plasters and moxibustion only.","Usually about a month (2 weeks if light). Warming salves and hot compresses."] },
          { id: "jinshang-two", q: "What is the second stage like, and how is it treated?", a: "Milder swelling and pain, up to about 3 weeks; Qi and Blood are stuck. Massage, steam, soaks and compresses.", x: ["Swelling, pain and redness at their worst, 4 to 7 days; heat dominates. Only cooling liniments and topicals.","No swelling, only aching and stiffness, after a month; cold and damp linger. Hard plasters and moxibustion.","Severe swelling and bruising, up to about 6 weeks; Blood is lost. Rest, ice packs and no massage at all."] },
          { id: "jinshang-three", q: "When does the third stage begin, and what is used?", a: "About a month after the injury, once swelling and redness have gone. Hard plasters, moxibustion, massage, steam and soaks.", x: ["About a week after the injury, once the heat has peaked. Only cooling liniments and topicals, with no massage.","About 3 days after the injury, while swelling and redness remain. Ice, rest, cooling liniments and light compresses.","About 3 weeks after the injury, while swelling is still mild. Massage, steam, soaks and compresses, but no moxibustion."] },
        ],
        watch: ["v-assessment~5", "Assessment: Jinshang"],
        see: [["am-topicals", "Topicals"], ["art-50", "Art #50, bone bruise"]],
      },
      {
        id: "topicals", t: "Topicals", ref: "3.46, 3.99",
        lead: "The study guide asks you to know the basics of the topicals often used in DZRRT.",
        groups: [
          { h: "Kinds", items: ["Compresses, salves and liniments: external herbology (gaomo)."] },
          { show: "tiles", wide: true, h: "The handbook's topicals", items: [
            "Dit Da Jiao: clears stagnant Qi and Blood, and clears heat.",
            "Zheng Gu Shui: clears stagnant Qi and Blood, soothes pain, and helps bones, ligaments and tendons heal in an acute condition.",
            "Po Sum On: for Blood pain.",
            "Tiger Balm: white for warm conditions, red for cold conditions.",
            "Okazaki Massage Oil.",
          ] },
          { h: "With the injury stages", items: ["In the first stage of an injury, only cooling topicals are used (3.99)."] },
        ],
        cards: [
          { id: "topicals-dda", q: "What is Dit Da Jiao for?", a: "Clearing stagnant Qi and Blood, and clearing heat.", x: ["Warming cold conditions, and tonifying the Kidney.","Blood pain only, in the third stage of injury.","Massage glide, with no herbal action of its own."] },
          { id: "topicals-zgs", q: "What is Zheng Gu Shui for?", a: "Clearing stagnant Qi and Blood, soothing pain, and helping bones, ligaments and tendons heal in an acute condition.", x: ["Warming cold joints, dispersing damp, and helping old injuries that ache in cold weather once swelling has gone.","Tonifying the Kidney, feeding the Premier Fire, and warming a cold low back in a deficient (Bu) condition.","Sedating the Liver, calming the Hun, and easing tension headaches and a tight neck in a stressed client."] },
          { id: "topicals-tiger", q: "Which Tiger Balm is for warm conditions and which for cold?", a: "White for warm conditions; red for cold conditions.", x: ["Red for warm conditions; white for cold conditions.","White for Qi pain; red for Blood pain.","White for Damp pain; red for Wind pain."] },
          { id: "topicals-psm", q: "What is Po Sum On for?", a: "Blood pain.", x: ["Qi pain.","Wind pain.","Damp pain."] },
          { id: "topicals-list", q: "Name the five topicals the handbook lists.", a: "Dit Da Jiao, Zheng Gu Shui, Po Sum On, Tiger Balm (white and red) and Okazaki Massage Oil.", x: ["Dit Da Jiao, Zheng Gu Shui, Po Sum On, Tiger Balm (white and red) and castor oil.","Dit Da Jiao, White Flower Oil, Po Sum On, Tiger Balm (white and red) and Okazaki Massage Oil.","Arnica gel, Zheng Gu Shui, Po Sum On, Tiger Balm (white and red) and Okazaki Massage Oil."] },
          { id: "topicals-kinds", q: "Name the three kinds of topical.", a: "Compresses, salves and liniments.", x: ["Plasters, oils and teas.","Pills, powders and decoctions.","Lotions, sprays and patches."] },
        ],
        watch: ["v-bodywork~1", "Bodywork: topicals"],
      },
      {
        id: "moxa", t: "Moxibustion", ref: "3.100",
        lead: "Heat applied directly or indirectly.",
        groups: [
          { h: "Its nature", items: ["Yang: warming, tonifying and dispersing. It can be used in Bu (deficient) conditions."] },
        ],
        cards: [
          { id: "moxa-what", q: "What is moxibustion, and is it Yin or Yang?", a: "Heat applied directly or indirectly. Yang: warming, tonifying and dispersing.", x: ["Cold applied directly or indirectly. Yin: cooling, sedating and calming.","Pressure applied with the thumbs. Yin: calming, sedating and holding.","Herbs applied as a wet compress. Yin: cooling, draining and descending."] },
          { id: "moxa-when", q: "In which kind of condition can moxibustion be used?", a: "Bu (deficient) conditions.", x: ["Xie (excess) conditions.","Hot (feverish) conditions.","Acute (first-stage) injuries."] },
        ],
        watch: ["v-assessment~6", "Assessment: moxibustion and food"],
      },
      {
        id: "food", t: "Food therapy", ref: "3.100-3.101",
        lead: "Foods have natures, tastes and directions: if it is cold, heat it; if it is hot, cool it.",
        groups: [
          { h: "Natures", items: ["Hot, warm, cool and cold, plus neutral. They affect metabolism and basic physiology."] },
          { show: "tiles", h: "Tastes", items: [
            "Salty: softens and descends; Kidney.",
            "Sour: astringent and absorbent, for loose conditions; Liver.",
            "Bitter: drying and purging; Heart.",
            "Sweet: warming and tonifying, supplements deficiency; Spleen.",
            "Pungent (spicy): dispersing, helps circulation; Lung.",
            "Neutral: diuretic.",
          ] },
          { h: "Directions", items: ["Ascending, descending, floating and sinking; foods also follow channel routes."] },
          { h: "The handbook's example", items: ["For constrained Liver Qi it suggests cucumber: sweet, cool and descending. Its other examples include rice (neutral, sweet, tonifies the Spleen), chicken (warm, tonifies Jing) and trout (hot, expels cold)."] },
        ],
        cards: [
          { id: "food-natures", q: "Name the natures of food.", a: "Hot, warm, cool and cold, plus neutral.", x: ["Sweet, sour, bitter and salty, plus pungent.","Rising, falling, floating and sinking, plus still.","Wet, dry, heavy and light, plus balanced."] },
          { id: "food-tastes", q: "Match each taste to its organ.", a: "Salty: Kidney. Sour: Liver. Bitter: Heart. Sweet: Spleen. Pungent: Lung.", x: ["Salty: Heart. Sour: Lung. Bitter: Kidney. Sweet: Liver. Pungent: Spleen.","Salty: Lung. Sour: Spleen. Bitter: Liver. Sweet: Heart. Pungent: Kidney.","Salty: Liver. Sour: Heart. Bitter: Spleen. Sweet: Kidney. Pungent: Lung."] },
          { id: "food-sweet", q: "What does the sweet taste do?", a: "Warms and tonifies, supplementing deficiency (Spleen).", x: ["Softens and descends, moving things down (Kidney).","Dries and purges, clearing heat and damp (Heart).","Astringes and absorbs, for loose conditions (Liver)."] },
          { id: "food-pungent", q: "What does the pungent taste do?", a: "Disperses and helps circulation (Lung).", x: ["Softens hardness and descends (Kidney).","Dries, purges and clears heat (Heart).","Astringes and absorbs moisture (Liver)."] },
          { id: "food-rule", q: "What is the basic rule of food therapy?", a: "If it is cold, heat it; if it is hot, cool it.", x: ["If it is cold, cool it; if it is hot, heat it.","If it is weak, sedate it; if it is strong, tonify it.","If it is damp, add sweet; if it is dry, add pungent."] },
          { id: "food-dir", q: "Name the four directions food moves Qi.", a: "Ascending, descending, floating and sinking.", x: ["Hot, warm, cool, cold and neutral.","Clockwise, counterclockwise, inward and outward.","Tonifying, sedating, warming and cooling."] },
        ],
        watch: ["v-assessment~6", "Assessment: moxibustion and food"],
      },
    ],
  },
};

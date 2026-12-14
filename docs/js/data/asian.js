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
          { id: "tao-what", q: "Why can't the Tao be defined?", a: "It is formless and comes before form, time and space; anything you could define would already have a form." },
          { id: "tao-order", q: "Give the order of creation.", a: "The Tao, then Yin and Yang as it takes form, then the Ten Thousand Things." },
          { id: "tao-yi", q: "What is Yi, which organ does it work through, and what does it do?", a: "Intention (natural law within the Tao, intention rather than thought). It works through the Spleen and directs the Qi." },
        ],
        watch: ["intro~1", "Intro: the Tao"],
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
          { id: "yinyang-five", q: "Name the five principles of Yin and Yang.", a: "Everything has both aspects; each divides again into Yin and Yang; they create each other; they control each other; they can transform into each other." },
          { id: "yinyang-body", q: "Is the back of the body Yin or Yang? Blood? The Fu organs? The front-inner surface of the limbs?", a: "Back: Yang. Blood: Yin. Fu organs: Yang. Front-inner limb surface: Yin." },
          { id: "yinyang-disease", q: "A client is cold, sleepy, pale, wants to be covered and has loose stools. Yin or Yang signs?", a: "Yin signs (also chronic, slow onset, weak voice, no thirst, pale tongue, empty pulse)." },
          { id: "yinyang-acute", q: "Is an acute illness with rapid onset Yin or Yang?", a: "Yang. Chronic, gradual illness is Yin." },
        ],
        watch: ["intro~3", "Intro: Yin and Yang"],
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
          { id: "qi-sources", q: "Where does Qi come from?", a: "Inherited from the parents as Kidney Essence (Jing), and acquired from food and fluids (Spleen and Stomach) and air (Lungs)." },
          { id: "qi-functions", q: "Name the five functions of Qi.", a: "Transforms, protects, raises and holds, moves, and warms." },
          { id: "qi-hold", q: "Which function of Qi keeps organs in place and Blood in the vessels?", a: "Raising and holding (it also governs the removal of fluids)." },
          { id: "qi-wei", q: "Where does Wei Qi circulate, and what does it do?", a: "Outside the primary channels, between skin and muscle. It protects against external pathogens, warms the muscles and regulates body temperature. It is Yang." },
          { id: "qi-ying", q: "What is Ying Qi?", a: "Nutritive Qi: Yin, circulating with Blood in the main channels and vessels, nourishing the organs and body." },
          { id: "qi-zong", q: "What forms Zong (gathering) Qi, and what does it support?", a: "Gu (food) Qi and Kong (air) Qi combining in the chest. It supports the Heart and Lungs: breathing, the voice and circulation to the limbs." },
          { id: "qi-yuan", q: "Where does Yuan Qi live, and where does it come out?", a: "In the Kidney, derived from Jing. It comes out at the Source points." },
          { id: "qi-dis", q: "Name the four disharmonies of Qi and a sign of each.", a: "Deficient (fatigue), collapsed (prolapse, a dropping feeling), stagnant (dull achy pain, worse with activity), rebellious (vomiting, coughing, flatulence)." },
        ],
        watch: ["intro~4", "Intro: Qi"],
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
          { id: "blood-source", q: "What is Blood mainly made from?", a: "Food Qi, through the Spleen and Stomach (also marrow, via Kidney Essence)." },
          { id: "blood-qi", q: "Complete: Qi is the ___ of Blood; Blood is the ___ of Qi.", a: "Commander; mother." },
          { id: "blood-stag", q: "Describe the pain of stagnant Blood.", a: "Sharp, stabbing and fixed in place, worse with inactivity." },
          { id: "blood-def", q: "Give signs of deficient Blood.", a: "Restlessness, insomnia, vague anxiety, irritability, an uneasy mind." },
        ],
        watch: ["intro~7", "Intro: Blood and Body Fluids"],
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
          { id: "fluids-kinds", q: "Tell Jin from Ye, with an example of each.", a: "Jin is clear, light and watery (sweat, tears, saliva, mucus). Ye is turbid, heavy and dense, and moistens joints, brain, spine and marrow (synovial fluid)." },
          { id: "fluids-origin", q: "Which organ is the origin of fluids?", a: "The Stomach." },
          { id: "fluids-dis", q: "What happens when Body Fluids are deficient, and when they accumulate?", a: "Deficient: dryness and dehydration. Accumulated: phlegm and edema." },
        ],
        watch: ["intro~7", "Intro: Blood and Body Fluids"],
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
          { id: "jing-pre", q: "Contrast pre-natal and post-natal Jing.", a: "Pre-natal comes from the parents, is limited and irreplaceable, and is stored in the Kidneys. Post-natal is acquired from food (Spleen) and air (Lungs)." },
          { id: "jing-func", q: "What does Jing govern?", a: "The cycle of life: maturation, growth, development and reproduction. It is the basis of Kidney Qi and the Three Treasures, and produces marrow." },
          { id: "jing-deplete", q: "What depletes Jing?", a: "Excess: overwork, overeating or eating poorly." },
          { id: "jing-shen", q: "Where does Shen reside, and where can you see it?", a: "In the Heart. It shines out of the eyes." },
        ],
        watch: ["intro~8", "Intro: Jing and Shen"],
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
          { id: "treasures-what", q: "Name the Three Treasures and the organ of each.", a: "Jing (Kidneys), Qi (Stomach and Spleen), Shen (Heart)." },
          { id: "treasures-corr", q: "Which treasure corresponds to Heaven, to the person, and to Earth?", a: "Shen to Heaven, Qi to the person, Jing to Earth." },
          { id: "treasures-fate", q: "How does the handbook describe Jing with fate and destiny?", a: "Jing is fate, the cards you are dealt at birth; destiny is how you play them." },
        ],
        watch: ["intro~9", "Intro: the Three Treasures"],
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
          { id: "channels-prog", q: "How does disease progress through the channels?", a: "From the surface inward toward the organs. It can't start deep; it always passes the surface levels first, and caught early it can be stopped and reversed in the channels." },
          { id: "channels-layers", q: "Order the channel layers from surface to deep.", a: "Wei (myofascial and Luo), Ying (primary), Wei and Yuan (divergent), Yuan (the eight extraordinary vessels)." },
          { id: "channels-do", q: "Name what the channel network does.", a: "Moves Qi and nutrition, communicates inside and out, connects the organs, and takes in and passes on stimuli. It is also a line of defense." },
        ],
        watch: ["v-channels~7", "Channels: how disease moves inward"],
        see: [["depth", "Depth & Pain"], ["atlas", "Atlas"]],
      },
      {
        id: "kinds", t: "The five kinds of channel", ref: "3.27-3.33",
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
          { id: "kinds-five", q: "Name the five kinds of channel the study guide lists.", a: "Divergent, Luo, myofascial, primary and cutaneous." },
          { id: "kinds-myo", q: "Which way do the myofascial channels flow, and do they have points?", a: "From the digits toward the body, ending on the trunk or head. They have no points and no organ connection." },
          { id: "kinds-luo", q: "What do the Luo channels store, and how are they read?", a: "Excess emotions and pathogens. They are read by color: blue cold, green deficient Qi, red heat, black chronic." },
          { id: "kinds-primary", q: "Where are the points found?", a: "On the twelve primary channels and the Du and Ren vessels." },
          { id: "kinds-div", q: "What do the divergent channels do?", a: "Link Wei Qi to Yuan Qi and each channel to its organ, run through the major joints, and divert pathogens away from the organs. They have no points of their own." },
          { id: "kinds-dzrrt", q: "Which channels does DZRRT mainly work?", a: "The myofascial (sinew) channels; the primary channels are reached at points." },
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
          { id: "extra-points", q: "Which extraordinary vessels have their own points?", a: "Only Du and Ren; the others share points on the primary channels." },
          { id: "extra-seas", q: "Which vessel is the sea of Yin, and which the sea of Yang?", a: "Ren is the sea of Yin; Du is the sea of Yang." },
          { id: "extra-role", q: "Why are the extraordinary vessels called reservoirs?", a: "They absorb excess Qi from the primary channels and pass it back when needed, keeping Qi in balance." },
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
          { id: "zangfu-which", q: "Which organs are Zang and which are Fu?", a: "Zang (Yin): Heart, Pericardium, Spleen, Lung, Kidney, Liver. Fu (Yang): Small Intestine, Stomach, Large Intestine, Urinary Bladder, Gall Bladder, Triple Burner." },
          { id: "zangfu-diff", q: "How do Zang and Fu differ?", a: "Zang are solid and store and manage the Five Substances. Fu are hollow and receive, move, transform, break down, absorb and excrete." },
          { id: "zangfu-heart", q: "What does the Heart govern, and what does it house?", a: "It governs Blood and the vessels, and houses the Shen." },
          { id: "zangfu-liver", q: "Name two functions of the Liver.", a: "It stores Blood and keeps Qi flowing smoothly (also controls the sinews and regulates menstruation)." },
          { id: "zangfu-spleen", q: "What does the Spleen govern?", a: "Transformation and transportation; it also controls Blood, the muscles and limbs, and the raising of Qi." },
          { id: "zangfu-kidney", q: "What does the Kidney store, and what does it open into?", a: "Jing (Essence); it opens into the ears." },
          { id: "zangfu-sj", q: "Describe the three burners.", a: "Upper: a mist, head and chest. Middle: a foam, above the navel. Lower: a swamp or ditch, below the navel." },
          { id: "zangfu-extra", q: "Name the six extraordinary Yang organs.", a: "Uterus, brain, marrow, bones, blood vessels and gall bladder." },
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
          { id: "pillars-three", q: "Name the Three Pillars.", a: "Bodywork, acupuncture and herbology." },
          { id: "pillars-herb", q: "Herbology has two sides. What are they?", a: "Herbs taken internally, and topicals (gaomo) used externally: compresses, salves and liniments." },
          { id: "pillars-other", q: "Name the other treatments the handbook lists.", a: "Cupping, guasha (scraping), moxibustion and Qi Gong." },
        ],
        watch: ["v-bodywork~0", "Bodywork: the Three Pillars"],
        see: [["am-topicals", "Topicals (Chuden page)"]],
      },
      {
        id: "styles", t: "Asian bodywork styles", ref: "3.47, 3.5",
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
          { h: "Hara, Ashi and Tsubo", gen: true, items: [
            "The handbook lists these with no description. Hara is the belly, the body's center (kata step 37 works the hara points). Ashi is the foot or leg; Ah Shi points are tender spots pressed where they hurt. Tsubo is a pressure point.",
          ] },
        ],
        cards: [
          { id: "styles-medical", q: "Which style is Chinese medical bodywork, and which Japanese medical bodywork?", a: "Tuina (Chinese); Shiatsu (Japanese)." },
          { id: "styles-ampuku", q: "What are Ampuku, Kappo and Seigotsu?", a: "Ampuku: Japanese abdominal bodywork. Kappo: resuscitation techniques. Seigotsu: bone-setting techniques." },
          { id: "styles-doin", q: "What is Do-In?", a: "Chinese self-treatment bodywork." },
          { id: "styles-seifuku", q: "What is Seifukujitsu?", a: "Japanese restorative bodywork." },
          { id: "styles-generic", q: "What are Amma and Anma, and how do they differ?", a: "Both are generic bodywork: Amma is the Chinese, Anma the Japanese." },
          { id: "styles-jinshin", q: "What is Jin Shin Jitsu?", a: "Japanese energy-balancing bodywork." },
          { id: "styles-lomi", q: "Where does Lomi Lomi come from?", a: "Hawaii: it is Hawaiian bodywork." },
          { id: "styles-terms", gen: true, q: "What do Hara, Ashi and Tsubo mean?", a: "Hara: the belly, the body's center. Ashi: the foot or leg; Ah Shi points are tender spots pressed where they hurt. Tsubo: a pressure point." },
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
          { id: "eight-pairs", q: "Name the four pairs of the Eight Principles.", a: "Yin and Yang, interior and exterior, cold and hot, deficient and excess." },
          { id: "eight-press", q: "Pain that is better with pressure is ___; worse with pressure is ___.", a: "Deficient; excess." },
          { id: "eight-int", q: "How do you tell an interior condition from an exterior one?", a: "Interior: chronic, deep, on the torso. Exterior: acute, superficial, on the limbs." },
          { id: "eight-fixed", q: "What does sharp, stabbing pain fixed in one place indicate?", a: "Excess: congealed Blood." },
          { id: "eight-moves", q: "What does pain that moves from place to place indicate?", a: "Yang: wind or stagnant Qi." },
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
          { id: "external-six", q: "Name the six external pathogens.", a: "Wind, Cold, Heat (Fire), Damp, Dryness and Summer Heat." },
          { id: "external-wind", q: "Which pathogen is the leading cause of disease, and how does it behave?", a: "Wind: it moves and changes, comes on suddenly, and often combines with cold or heat." },
          { id: "external-damp", q: "Describe Damp and its signs.", a: "Heavy, sticky, Yin; it sinks and stagnates and is worse in humid weather. Swelling, lethargy, aching joints, a heavy chest." },
          { id: "external-cold", q: "Is Cold Yin or Yang, and what does it do?", a: "Yin. It contracts, congeals and stagnates, and injures Yang Qi." },
          { id: "external-weak", q: "Who do the external pathogens affect?", a: "Only a body that is weakened; exceptionally healthy people aren't affected." },
          { id: "external-causes", q: "Name the three causes of disease.", a: "External (the six pathogens), internal (the emotions) and miscellaneous." },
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
          { id: "emotions-seven", q: "Name the seven emotions.", a: "Anger, joy, pensiveness, worry, fear, shock and sadness." },
          { id: "emotions-anger", q: "What does anger do to Qi, and which organ?", a: "Makes Qi rise; Liver." },
          { id: "emotions-fear", q: "What does fear do to Qi, and which organ?", a: "Makes Qi descend; Kidney." },
          { id: "emotions-shock", q: "What does shock do to Qi?", a: "Scatters it (Heart)." },
          { id: "emotions-knot", q: "Which emotions knot the Qi?", a: "Pensiveness (Spleen) and worry (Lungs and Spleen)." },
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
          { id: "misc-list", q: "Name the miscellaneous causes of disease.", a: "Diet, overwork, physical activity (too much or too little), rest and sleep, trauma (with bites and burns), and pestilence." },
          { id: "misc-exercise", q: "What does too little exercise lead to?", a: "Deficient Qi, stagnant Qi and Dampness." },
          { id: "misc-guide", q: "The study guide lists five miscellaneous causes. What are they?", a: "Diet, exercise, breath, sleep and trauma." },
          { id: "misc-trauma", q: "What does light trauma cause, and what does severe trauma cause?", a: "Light trauma: Qi stagnation. Severe trauma: Blood stasis." },
          { id: "misc-overwork", q: "Years of overwork lead to what?", a: "Yin deficiency." },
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
          { id: "effects-goal", q: "What is the primary goal of Asian bodywork?", a: "To restore balance (of Qi, and of Yin and Yang)." },
          { id: "effects-swedish", q: "Which way does Swedish massage work, and which way Lomi Lomi?", a: "Swedish works from the limbs toward the heart; Lomi Lomi works away from the heart." },
          { id: "effects-lomi", q: "What did Lomi Lomi use that Swedish did not?", a: "The forearm and elbow." },
          { id: "effects-dzrrt", q: "Which channels does DZRRT directly affect, and in what direction does it move?", a: "The myofascial channels. It moves with the channels, head to toe and medial to lateral." },
          { id: "effects-benefits", q: "Name the benefits of DZRRT the handbook lists.", a: "Moves Qi, lengthens life, improves circulation, moves the bones, relieves pain and restores balance." },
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
          { id: "exams-four", q: "Name the Four Examinations.", a: "Looking, listening and smelling, asking, and palpating." },
          { id: "exams-palp", q: "What three things are palpated?", a: "Local painful or swollen areas, the Mu (front) and Shu (back) points, and the radial pulse." },
          { id: "exams-mu", q: "Where are the Mu points and the Shu points?", a: "Mu points on the front of the trunk; Shu points on the back." },
          { id: "exams-asking", q: "Give five of the ten questions' topics.", a: "Any five of: chills and fever, sweating, head and body, chest and abdomen, diet and appetite, stools and urine, sleep, eyes and ears, thirst, pain, medical history." },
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
          { id: "phase-chart-why", q: "Why does the course say \"Five Phases\" rather than \"Five Elements\"?", a: "\"Elements\" suggests something static; \"phases\" stresses the constant change in the system." },
          { id: "phase-chart-voice", q: "Match each phase to its voice.", a: "Wood shouts, Fire laughs, Earth sings, Metal weeps, Water groans." },
          { id: "phase-chart-char", q: "Which phase is wet, cool, sinking and yielding, and which is growing, flexible and rooted?", a: "Water; Wood." },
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
          { id: "spirits-five", q: "Which spirit does each Zang organ house?", a: "Heart: Shen. Lung: Po. Liver: Hun. Spleen: Yi. Kidney: Zhi." },
          { id: "spirits-hun", q: "What is the Hun, and where does it live?", a: "The spiritual soul, one's sense of right and wrong; housed in the Liver." },
          { id: "spirits-po", q: "What is the Po, and where does it live?", a: "The animal soul, the animalistic side; housed in the Lung." },
          { id: "spirits-zhi", q: "What is the Zhi?", a: "Willpower, housed in the Kidney; it activates the Shen." },
          { id: "spirits-fluids", q: "Which fluid does each Zang make?", a: "Liver tears, Heart sweat, Spleen saliva, Lung mucus, Kidney urine or synovial fluid." },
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
          { id: "buxie-which", q: "Which principle treats deficiency, and which excess?", a: "Bu treats deficiency; Xie treats excess." },
          { id: "buxie-stim", q: "Bu uses ___ stimulation; Xie uses ___ stimulation.", a: "Mild; strong." },
          { id: "buxie-dir", q: "Which way does Bu move Qi, and which way Xie?", a: "Bu brings surface (Wei) Qi to the interior; Xie brings interior Qi to the surface." },
          { id: "buxie-func", q: "What does each do to functional activity?", a: "Bu increases it; Xie decreases it." },
          { id: "buxie-why", q: "Why must you know Bu and Xie?", a: "To avoid iatrogenic harm, harm caused by the treatment itself." },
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
          { id: "personality-wood", q: "Describe the Wood type.", a: "Bold, decisive, a critical thinker who performs under pressure; can become aggressive or tyrannical. Liver, anger, green, spring." },
          { id: "personality-earth", q: "Which type is the mother or best friend, and what is its shadow side?", a: "Earth (Spleen): reliable and serving, but can become overbearing, intrusive and obsessed with detail." },
          { id: "personality-metal", q: "Which type is the philosopher or sage?", a: "Metal (Lung): lofty ideals, logic, self-discipline; can become dogmatic and inflexible." },
          { id: "personality-water", q: "Describe the Water type.", a: "Tough, independent, self-possessed, with a steady will; can turn hardened, rigid or suspicious. Kidney, fear, black, winter." },
          { id: "personality-fire", q: "Describe the Fire type.", a: "Warm, generous, intuitive and emotionally wild; can be excitable with unrealistic expectations. Heart, joy, red, early summer." },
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
          { id: "lifegate-where", q: "Where is the Life Gate, and what is its key?", a: "Around the Kidneys; an abundance of Blood." },
          { id: "lifegate-boost", q: "What strengthens the Life Gate fire?", a: "Circulating Qi and Blood, through massage and Qigong (also good breathing and meditation)." },
          { id: "lifegate-def", q: "What are the signs of deficient Premier Fire, and what does the handbook suggest?", a: "Feeling cold, cold to the touch, a cold low back. Warm the lumbar area, such as Tiger Balm or a heat pad." },
          { id: "lifegate-schools", q: "Name the two schools of Chinese health.", a: "Premier Fire (pre-natal; Tai Chi, Qigong) and Spleen (post-natal; eat and live right to preserve Jing)." },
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
          { id: "pain-six", q: "Name the six pain types.", a: "Qi, Blood, Wind, Damp, Cold and Hot." },
          { id: "pain-qi-blood", q: "How do Qi pain and Blood pain differ through the day?", a: "Qi pain is fine on waking and builds as the day goes on. Blood pain is worse in the morning or after rest and better with activity." },
          { id: "pain-damp", q: "Heavy, swollen, sluggish pain with dull cramps is which type?", a: "Damp." },
          { id: "pain-cold", q: "Contracting, fast stabbing pain with sharp cramps is which type?", a: "Cold." },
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
          { id: "tienqi-what", q: "What is Tien Qi?", a: "Heavenly Qi: the most basic form of Qi, everywhere, light and potential." },
          { id: "tienqi-yuan", q: "What is Yuan Qi, and can it be repaired?", a: "The power, the push behind Jing, needed for anything the body does. It can't be repaired; Jing can." },
          { id: "tienqi-chain", q: "Give the chain from Qi to the body.", a: "Qi, then Jing, then the organs, then the channels and body." },
          { id: "tienqi-health", q: "What is the course's basic definition of health?", a: "An abundance of Tien Qi, and its use." },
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
          { id: "jinshang-what", q: "What does Jinshang cover?", a: "Ligament, tendon and muscle damage." },
          { id: "jinshang-one", q: "How long does the first stage last, and what topicals are used?", a: "Usually 4 to 7 days (2 to 3 if light). Only cooling liniments and topicals." },
          { id: "jinshang-two", q: "What is the second stage like, and how is it treated?", a: "Milder swelling and pain, up to about 3 weeks; Qi and Blood are stuck. Massage, steam, soaks and compresses." },
          { id: "jinshang-three", q: "When does the third stage begin, and what is used?", a: "About a month after the injury, once swelling and redness have gone. Hard plasters, moxibustion, massage, steam and soaks." },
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
          { id: "topicals-dda", q: "What is Dit Da Jiao for?", a: "Clearing stagnant Qi and Blood, and clearing heat." },
          { id: "topicals-zgs", q: "What is Zheng Gu Shui for?", a: "Clearing stagnant Qi and Blood, soothing pain, and helping bones, ligaments and tendons heal in an acute condition." },
          { id: "topicals-tiger", q: "Which Tiger Balm is for warm conditions and which for cold?", a: "White for warm conditions; red for cold conditions." },
          { id: "topicals-psm", q: "What is Po Sum On for?", a: "Blood pain." },
          { id: "topicals-list", q: "Name the five topicals the handbook lists.", a: "Dit Da Jiao, Zheng Gu Shui, Po Sum On, Tiger Balm (white and red) and Okazaki Massage Oil." },
          { id: "topicals-kinds", q: "Name the three kinds of topical.", a: "Compresses, salves and liniments." },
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
          { id: "moxa-what", q: "What is moxibustion, and is it Yin or Yang?", a: "Heat applied directly or indirectly. Yang: warming, tonifying and dispersing." },
          { id: "moxa-when", q: "In which kind of condition can moxibustion be used?", a: "Bu (deficient) conditions." },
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
          { id: "food-natures", q: "Name the natures of food.", a: "Hot, warm, cool and cold, plus neutral." },
          { id: "food-tastes", q: "Match each taste to its organ.", a: "Salty: Kidney. Sour: Liver. Bitter: Heart. Sweet: Spleen. Pungent: Lung." },
          { id: "food-sweet", q: "What does the sweet taste do?", a: "Warms and tonifies, supplementing deficiency (Spleen)." },
          { id: "food-pungent", q: "What does the pungent taste do?", a: "Disperses and helps circulation (Lung)." },
          { id: "food-rule", q: "What is the basic rule of food therapy?", a: "If it is cold, heat it; if it is hot, cool it." },
          { id: "food-dir", q: "Name the four directions food moves Qi.", a: "Ascending, descending, floating and sinking." },
        ],
        watch: ["v-assessment~6", "Assessment: moxibustion and food"],
      },
    ],
  },
};

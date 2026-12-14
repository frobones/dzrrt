/*
 * Figures for the reading pages and the DZRSI page: one labeled diagram per section or group
 * whose content has a shape (sources and flows, pairs, layers, stages, a timeline). A section or
 * group names its figure with `fig`, and Atlas.groupsHtml draws it. Labels repeat the content's
 * own words; colors are the Five Phases.
 */
window.Atlas = window.Atlas || {};

(function () {
  const PH = { wood: "var(--wood)", fire: "var(--fire)", earth: "var(--earth)", metal: "var(--metal)", water: "var(--water)", none: "var(--muted)" };
  const DEFS = `<defs><marker id="rf-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="rf-head"/></marker></defs>`;

  /** Lines of small text starting at (x, y), one per entry, 14px apart. */
  const lines = (x, y, arr, cls = "rf-s", anchor = "middle") =>
    arr.map((t, i) => `<text x="${x}" y="${y + i * 14}" text-anchor="${anchor}" class="${cls}">${t}</text>`).join("");
  /** A rounded box in a phase color, with a bold title and optional lines under it. */
  function box(x, y, w, h, ph, title, sub = []) {
    const subs = [].concat(sub);
    const ty = y + h / 2 - (subs.length * 7) + 5;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="rf-box" style="fill:${PH[ph]};stroke:${PH[ph]}"/>`
      + `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" class="rf-t">${title}</text>` + lines(x + w / 2, ty + 15, subs);
  }
  const arrow = (d, dashed = false) => `<path class="rf-ar${dashed ? " dash" : ""}" d="${d}" marker-end="url(#rf-ah)"/>`;
  const svg = (h, label, body) => `<svg class="rf" viewBox="0 0 520 ${h}" role="img" aria-label="${label}">${DEFS}${body}</svg>`;

  /** Two columns of Yin and Yang pairs, under a header. */
  function pairs(rows, left = "Yin", right = "Yang", lph = "water", rph = "fire") {
    let y = 44;
    return box(10, 0, 240, 34, lph, left) + box(270, 0, 240, 34, rph, right) + rows.map(([a, b, as = "", bs = ""]) => {
      const h = as || bs ? 44 : 30, out = `<line x1="10" x2="510" y1="${y + h - 4}" y2="${y + h - 4}" class="rf-rule"/>`
        + `<text x="130" y="${y + 14}" text-anchor="middle" class="rf-t">${a}</text>${as ? lines(130, y + 29, [as]) : ""}`
        + `<text x="390" y="${y + 14}" text-anchor="middle" class="rf-t">${b}</text>${bs ? lines(390, y + 29, [bs]) : ""}`;
      y += h;
      return out;
    }).join("");
  }


  /** A left-to-right chain of boxes, wrapping onto a second row after `per` boxes. */
  function chain(items, per = 4, w = 112, ph = "metal") {
    const gap = (520 - per * w) / (per - 1);
    return items.map(([t, sub, c], i) => {
      const row = Math.floor(i / per), col = row % 2 ? per - 1 - (i % per) : i % per;
      const x = col * (w + gap), y = 10 + row * 90;
      let out = box(x, y, w, 50, c || ph, t, sub || []);
      if (i < items.length - 1) {
        const nrow = Math.floor((i + 1) / per);
        if (nrow !== row) out += arrow(`M${x + w / 2},${y + 52} L${x + w / 2},${y + 88}`);
        else out += row % 2 ? arrow(`M${x - 2},${y + 25} L${x - gap + 2},${y + 25}`) : arrow(`M${x + w + 2},${y + 25} L${x + w + gap - 2},${y + 25}`);
      }
      return out;
    }).join("");
  }

  Atlas.FIGURES = {
    tao: () => svg(250, "The Tao divides into Yin and Yang, which give rise to the Ten Thousand Things; Yi is the intention within the Tao and works through the Spleen.",
      box(180, 10, 160, 56, "metal", "The Tao", ["formless, before form"])
      + box(366, 10, 150, 56, "earth", "Yi", ["intention within it", "works through the Spleen"])
      + `<path class="rf-ar dash" d="M364,38 L342,38"/>`
      + box(40, 106, 150, 46, "water", "Yin") + box(330, 106, 150, 46, "fire", "Yang")
      + arrow("M230,68 L140,104") + arrow("M290,68 L380,104") + lines(260, 100, ["divides"])
      + box(150, 190, 220, 50, "wood", "The Ten Thousand Things", ["everything that exists"])
      + arrow("M120,154 L200,188") + arrow("M400,154 L320,188")),

    yinyang: () => svg(340, "Yin and Yang as pairs: shady and sunny, rest and activity, substance and energy, interior and exterior, downward and upward, moist and dry, in the body the front and the back, the Zang and the Fu, Blood and Qi.",
      pairs([["shady side", "sunny side"], ["rest", "activity"], ["substance", "energy"], ["interior, inward", "exterior, outward"],
        ["downward, decrease", "upward, increase"], ["moist", "dry"], ["the front", "the back"], ["the Zang, organ structure", "the Fu, organ function"], ["Blood and Body Fluids", "Qi"]])
      + lines(260, 332, ["Each creates and controls the other, and can turn into the other."])),

    qi: () => svg(330, "Kinds of Qi as a flow: Jing gives Yuan Qi; food gives Gu Qi and air gives Kong Qi, which gather in the chest as Zong Qi; Zong Qi and Yuan Qi make Zhen Qi, which runs as Wei Qi outside the channels and Ying Qi inside them.",
      box(10, 10, 110, 46, "water", "Jing", "Kidneys") + box(10, 76, 110, 46, "earth", "Food", "Spleen, Stomach") + box(10, 142, 110, 46, "metal", "Air", "Lungs")
      + box(170, 10, 110, 46, "water", "Yuan Qi", "original") + box(170, 76, 110, 46, "earth", "Gu Qi", "food Qi") + box(170, 142, 110, 46, "metal", "Kong Qi", "air Qi")
      + arrow("M122,33 L168,33") + arrow("M122,99 L168,99") + arrow("M122,165 L168,165")
      + box(330, 110, 120, 50, "fire", "Zong Qi", "gathers in the chest") + arrow("M282,99 L328,128") + arrow("M282,165 L328,145")
      + box(330, 200, 120, 46, "metal", "Zhen Qi", "true Qi") + arrow("M282,33 L490,33 L490,223 L452,223") + arrow("M390,162 L390,198")
      + box(150, 270, 170, 50, "metal", "Wei Qi", "outside: protects · Yang") + box(380, 276, 135, 50, "fire", "Ying Qi", "inside, with Blood · Yin")
      + arrow("M350,248 L300,268") + arrow("M420,248 L440,274")),

    blood: () => svg(290, "Food Qi, through the Spleen and Stomach, and marrow, through Kidney Essence, make Blood. Qi moves, holds and makes the Blood: the commander of Blood. Blood nourishes Qi: the mother of Qi.",
      box(10, 20, 120, 46, "earth", "Food Qi") + box(170, 20, 120, 46, "earth", "Spleen, Stomach") + arrow("M132,43 L168,43")
      + box(10, 110, 120, 46, "water", "Marrow", "Kidney Essence")
      + box(320, 60, 140, 56, "fire", "Blood", "nourishes, moistens") + arrow("M292,50 L318,74") + arrow("M132,128 L318,100")
      + box(320, 200, 140, 56, "metal", "Qi")
      + arrow("M360,118 L360,198") + lines(352, 156, ["nourishes:", "mother of Qi"], "rf-s", "end")
      + arrow("M420,198 L420,118") + lines(428, 156, ["moves, holds:", "commander", "of Blood"], "rf-s", "start")),

    jing: () => svg(290, "Pre-natal Jing from the parents and post-natal Jing from food and air are stored in the Kidneys; Jing and Qi together give Shen, which lives in the Heart and shows in the eyes.",
      lines(70, 18, ["PRE-NATAL"]) + box(10, 28, 120, 50, "metal", "Parents", "fixed at birth")
      + lines(70, 128, ["POST-NATAL"]) + box(10, 138, 120, 44, "earth", "Food", "Spleen") + box(10, 194, 120, 44, "metal", "Air", "Lungs")
      + box(200, 96, 130, 72, "water", "Jing", "stored in the Kidneys")
      + arrow("M132,56 L198,112") + arrow("M132,160 L198,140") + arrow("M132,214 L198,156")
      + box(200, 222, 130, 44, "earth", "Qi")
      + box(390, 140, 120, 64, "fire", "Shen", "lives in the Heart") + arrow("M332,140 L388,162") + arrow("M332,240 L388,190")
      + lines(372, 250, ["Jing and Qi", "together"])
      + `<path d="M416,60 Q450,38 484,60 Q450,82 416,60 z" class="rf-eye"/><circle cx="450" cy="60" r="8" class="rf-pupil"/>`
      + lines(450, 98, ["shows in the eyes"]) + arrow("M450,138 L450,108")),

    treasures: () => {
      const band = (y, ph, name, gloss, organ, realm) => `<rect x="10" y="${y}" width="460" height="64" rx="10" class="rf-box" style="fill:${PH[ph]};stroke:${PH[ph]}"/>`
        + `<text x="30" y="${y + 28}" class="rf-t rf-big">${name}</text>${lines(30, y + 48, [gloss], "rf-s", "start")}`
        + `<text x="262" y="${y + 28}" class="rf-t">${organ}</text>${lines(262, y + 48, ["organ"], "rf-s", "start")}`
        + `<text x="400" y="${y + 28}" class="rf-t">${realm}</text>${lines(400, y + 48, ["matches"], "rf-s", "start")}`;
      return svg(256, "The Three Treasures, from finer to denser: Shen, the Heart, Heaven; Qi, the Stomach and Spleen, the person; Jing, the Kidneys, Earth.",
        band(24, "fire", "Shen", "Spirit: mind and emotions", "Heart", "Heaven")
        + band(104, "earth", "Qi", "the Qi you make each day", "Stomach, Spleen", "Person")
        + band(184, "water", "Jing", "Essence: your constitution", "Kidneys", "Earth")
        + arrow("M500,236 L500,26") + lines(500, 14, ["finer"]));
    },

    channels: () => {
      const band = (y, ph, name, what) => `<rect x="70" y="${y}" width="440" height="50" rx="10" class="rf-box" style="fill:${PH[ph]};stroke:${PH[ph]}"/>`
        + `<text x="90" y="${y + 30}" class="rf-t">${name}</text><text x="230" y="${y + 30}" class="rf-s rf-m">${what}</text>`;
      return svg(272, "The channel layers from surface to deep: the Wei layer holds the myofascial and Luo channels, the Ying layer the primary channels, Wei and Yuan the divergent channels, and the Yuan layer the eight extraordinary vessels. Disease moves from the surface inward and can be turned back before it reaches the organs.",
        lines(290, 12, ["SURFACE"]) + band(20, "metal", "Wei layer", "myofascial (sinew) and Luo channels")
        + band(78, "earth", "Ying layer", "primary channels")
        + band(136, "fire", "Wei and Yuan", "divergent channels")
        + band(194, "water", "Yuan layer", "eight extraordinary vessels") + lines(290, 264, ["DEEP"])
        + arrow("M12,24 L12,240") + lines(40, 124, ["disease", "moves", "inward"], "rf-s", "middle"));
    },

    zangfu: () => {
      const rows = [["Heart", "Small Intestine", "fire"], ["Pericardium", "Triple Burner", "fire"], ["Spleen", "Stomach", "earth"],
        ["Lung", "Large Intestine", "metal"], ["Kidney", "Urinary Bladder", "water"], ["Liver", "Gall Bladder", "wood"]];
      return svg(326, "The six Zang-Fu pairs: Heart and Small Intestine, Pericardium and Triple Burner, Spleen and Stomach, Lung and Large Intestine, Kidney and Urinary Bladder, Liver and Gall Bladder.",
        lines(120, 14, ["ZANG · YIN · solid, store"]) + lines(400, 14, ["FU · YANG · hollow, move"])
        + rows.map(([z, f, ph], i) => {
          const y = 26 + i * 50;
          return box(10, y, 220, 40, ph, z) + box(290, y, 220, 40, ph, f) + `<path class="rf-ar both" d="M234,${y + 20} L286,${y + 20}"/>`;
        }).join(""));
    },

    eight: () => svg(250, "The Eight Principles as four pairs, with a sign of each: Yin worse at rest and at night, Yang worse with activity and in the day; interior chronic, deep and on the torso, exterior acute, superficial and on the limbs; cold eased by heat, hot eased by cooling; deficient better with pressure, excess worse with pressure.",
      pairs([["Yin", "Yang", "worse at rest, at night", "worse with activity, by day"], ["Interior", "Exterior", "chronic, deep, the torso", "acute, superficial, the limbs"],
        ["Cold", "Hot", "eased by heat", "the reverse"], ["Deficient", "Excess", "better with pressure", "worse with pressure"]], "Yin side", "Yang side")
      + lines(260, 242, ["Interior, cold and deficient are Yin; exterior, hot and excess are Yang."])),

    buxie: () => {
      const point = (cx, inward) => `<circle cx="${cx}" cy="120" r="26" class="rf-pt"/>` + [0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
        const [r1, r2] = inward ? [70, 32] : [32, 70];
        return arrow(`M${cx + r1 * c},${120 + r1 * s} L${cx + r2 * c},${120 + r2 * s}`);
      }).join("");
      return svg(250, "Bu fills a deficient point, drawing surface Qi inward with mild stimulation; Xie empties a point in excess, drawing interior Qi to the surface with strong stimulation.",
        box(30, 0, 200, 34, "water", "Bu: for deficiency") + box(290, 0, 200, 34, "fire", "Xie: for excess")
        + point(130, true) + point(390, false)
        + lines(130, 214, ["fill it: draw surface Qi in", "mild stimulation"]) + lines(390, 214, ["empty it: draw Qi out", "strong stimulation"]));
    },

    tienqi: () => svg(270, "Tien Qi, heavenly Qi, housed in the Kidney becomes Jing; Yuan Qi is the push behind Jing; Jing condenses into the organs, and Qi passes through the channels to the rest of the body.",
      box(10, 10, 140, 56, "metal", "Tien Qi", "heavenly, everywhere") + box(190, 10, 140, 56, "water", "Jing", "yours, limited")
      + arrow("M152,38 L188,38") + lines(170, 82, ["housed in", "the Kidney"])
      + box(190, 120, 140, 56, "water", "Yuan Qi", "the push behind Jing") + arrow("M260,118 L260,68")
      + box(370, 10, 140, 50, "earth", "Organs") + box(370, 100, 140, 50, "wood", "Channels") + box(370, 190, 140, 50, "fire", "Body")
      + arrow("M332,36 L368,36") + arrow("M440,62 L440,98") + arrow("M440,152 L440,188")),

    jinshang: () => {
      const stage = (x, ph, n, when, signs, aim) => box(x, 40, 160, 46, ph, n, when)
        + lines(x + 80, 108, signs, "rf-s") + lines(x + 80, 160, aim, "rf-t rf-m");
      return svg(210, "Jinshang, three stages of injury: the first 4 to 7 days, swollen, red and painful, call for cooling and moving Blood; up to about 3 weeks, milder, Qi and Blood need dispersing; from about a month, stiff and worse with cold, move Qi and warm.",
        arrow("M10,18 L506,18") + lines(10, 12, ["time since the injury"], "rf-s", "start")
        + stage(10, "fire", "First stage", "4 to 7 days", ["swelling, pain", "and redness"], ["cool it,", "move Blood"])
        + stage(180, "earth", "Second stage", "up to about 3 weeks", ["milder swelling", "and pain"], ["disperse stuck", "Qi and Blood"])
        + stage(350, "water", "Third stage", "from about a month", ["aching, stiffness,", "worse with cold"], ["warm it,", "move Qi"]));
    },

    heart: () => svg(270, "The heart's two circuits: the right side pumps blood to the lungs, where it picks up oxygen, and back to the left side; the left side pumps it out to the body's tissues and back to the right side.",
      box(190, 10, 140, 50, "metal", "Lungs", "blood picks up oxygen")
      + box(60, 110, 150, 56, "water", "Right side", ["atrium, ventricle", "tricuspid valve"]) + box(310, 110, 150, 56, "fire", "Left side", ["atrium, ventricle", "mitral valve"])
      + box(190, 210, 140, 50, "earth", "Body tissues", "capillaries")
      + arrow("M135,108 L200,62") + arrow("M320,62 L385,108") + lines(150, 76, ["pulmonary"], "rf-s", "end") + lines(370, 76, ["circuit"], "rf-s", "start")
      + arrow("M385,168 L320,210") + arrow("M200,226 L135,170") + lines(370, 206, ["systemic"], "rf-s", "start") + lines(150, 206, ["circuit"], "rf-s", "end")),

    longbone: () => svg(230, "A long bone: an epiphysis at each end with articular cartilage where it forms a joint and spongy bone inside; the diaphysis, the shaft, with compact bone around the marrow cavity and the periosteum around it.",
      `<path d="M40,60 Q20,40 40,22 Q70,8 110,30 L410,30 Q450,8 480,22 Q500,40 480,60 L480,140 Q500,160 480,178 Q450,192 410,170 L110,170 Q70,192 40,178 Q20,160 40,140 Z" class="rf-bone"/>`
      + `<rect x="130" y="72" width="260" height="56" rx="20" class="rf-marrow"/>`
      + `<path d="M30,40 Q24,100 30,160" class="rf-cart"/><path d="M490,40 Q496,100 490,160" class="rf-cart"/>`
      + `<path d="M115,24 L405,24" class="rf-peri"/>`
      + lines(82, 104, ["epiphysis"], "rf-t") + lines(82, 120, ["spongy bone"]) + lines(438, 104, ["epiphysis"], "rf-t") + lines(438, 120, ["spongy bone"])
      + lines(260, 104, ["marrow cavity"], "rf-s") + lines(260, 152, ["diaphysis (shaft): compact bone"], "rf-t")
      + lines(260, 16, ["periosteum around the shaft"]) + lines(30, 200, ["articular cartilage", "on the joint surface"], "rf-s", "start")),

    gut: () => svg(220, "The digestive tube in order: mouth, pharynx, esophagus, stomach, small intestine (duodenum, jejunum, ileum), large intestine (cecum, colon), rectum and anal canal.",
      chain([["Mouth"], ["Pharynx"], ["Esophagus"], ["Stomach", "", "earth"], ["Small intestine", ["duodenum, jejunum,", "ileum"], "fire"],
        ["Large intestine", ["cecum and", "the colon"], "metal"], ["Rectum"], ["Anal canal"]], 4, 112, "earth")
      + lines(260, 205, ["Joining it: the salivary glands, liver, gallbladder and pancreas."])),

    airway: () => svg(190, "The airway: nose and sinuses, pharynx, larynx, trachea, bronchi, then the alveoli, tiny air sacs in the lungs.",
      chain([["Nose", "and sinuses"], ["Pharynx"], ["Larynx"], ["Trachea"], ["Bronchi", "branching"], ["Alveoli", "air sacs"]], 4, 112, "metal")
      + lines(260, 182, ["Upper tract: nose to larynx · lower tract: trachea to lungs"])),

    bloodflow: () => svg(100, "Arteries carry blood away from the heart and branch into arterioles, then capillaries, which drain into venules and veins that bring it back.",
      chain([["Arteries", "from the heart", "fire"], ["Arterioles", "", "fire"], ["Capillaries", "gases, nutrients", "earth"], ["Venules", "", "water"], ["Veins", "to the heart", "water"]], 5, 92)),

    urinary: () => svg(80, "Kidneys, which filter the blood and make urine, then the ureters, the urinary bladder and the urethra.",
      chain([["Kidneys", "filter, make urine", "water"], ["Ureters", "carry it down", "water"], ["Bladder", "stores, releases", "water"], ["Urethra", "carries it out", "water"]], 4)),

    backlines: () => {
      const L = [[182, "l1"], [146, "l2"], [100, "l3"]];
      return svg(270, "The three kata back lines, shown on one side of the spine: Line 1 beside the spinous processes, over the Hua Tuo Jia Ji points; Line 2 on the ridge of the longissimus, the Urinary Bladder channel's medial branch with the Back-Shu points; Line 3 along the medial border of the scapula, its lateral branch.",
        `<path d="M100,46 L36,40 L100,158 Z" class="rf-blade"/>`
        + `<path d="M200,26 L200,236" class="rf-spine"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<circle cx="200" cy="${40 + k * 24}" r="5" class="rf-vert"/>`).join("")
        + L.map(([x, c]) => `<path d="M${x},34 L${x},228" class="rf-line ${c}"/>`).join("")
        + L.map(([x], i) => lines(x, 254, [String(i + 1)], "rf-t")).join("")
        + lines(200, 18, ["spine"], "rf-s") + lines(52, 180, ["scapula"], "rf-s")
        + lines(250, 52, ["1 · beside the spinous processes:", "Hua Tuo Jia Ji points (not UB)"], "rf-m", "start")
        + lines(250, 120, ["2 · ridge of the longissimus:", "UB medial branch, Back-Shu points"], "rf-m", "start")
        + lines(250, 188, ["3 · medial border of the scapula:", "UB lateral branch"], "rf-m", "start"));
    },

    timeline: () => {
      const ev = [["1890", "Okazaki born on Honshu, Japan", "fire"], ["1906", "moves to Hawaii with his parents", "fire"],
        ["1924", "tours Japan, over 50 dojo; ranked Sandan at the Kodokan", "fire"], ["1929", "publishes his self-defense book for women", "fire"],
        ["1930", "revives a lightning-struck dairy worker with Kappo", "fire"], ["1942", "his techniques underlie Army Field Manual 21-150", "fire"],
        ["1951", "Professor Okazaki dies", "fire"], ["1958", "the AJJF is incorporated, founded by four of his students", "water"],
        ["1983", "the DZRSI is established; its kata is first taught in Sacramento", "water"],
        ["2010", "the DZRSI adopts the name Danzan Ryu Restorative Therapy", "water"],
        ["2011", "Keith Okazaki trains the Standards Committee in the family massage", "water"]];
      return svg(28 + ev.length * 30, "Timeline: " + ev.map(([y, t]) => y + ", " + t).join("; ") + ".",
        `<path d="M70,14 L70,${14 + (ev.length - 1) * 30}" class="rf-rule" style="stroke-width:2"/>`
        + ev.map(([y, t, ph], i) => `<circle cx="70" cy="${14 + i * 30}" r="6" style="fill:${PH[ph]}"/>`
          + `<text x="56" y="${18 + i * 30}" text-anchor="end" class="rf-t">${y}</text><text x="86" y="${18 + i * 30}" class="rf-m">${t}</text>`).join("")
        + `<circle cx="300" cy="${18 + ev.length * 30}" r="5" style="fill:${PH.fire}"/>` + lines(310, 22 + ev.length * 30, ["Professor Okazaki"], "rf-s", "start")
        + `<circle cx="420" cy="${18 + ev.length * 30}" r="5" style="fill:${PH.water}"/>` + lines(430, 22 + ev.length * 30, ["AJJF and DZRSI"], "rf-s", "start"));
    },

    japan: () => {
      const per = [["538-1192", "With Buddhism", ["monks bring Asian medicine from China;", "bodywork required for medical students (about 701)"], "metal"],
        ["1192-1333", "Kamakura", ["Seifukujitsu, Kappo and Katsu,", "and Seigotsu"], "earth"],
        ["1603-1867", "Edo", ["first records of Anma; Do-In and Ampuku;", "Anma a profession for the blind (Sakoku)"], "fire"],
        ["1915", "Taisho", ["licensing rules: Anma renamed", "Shiatsu, finger pressure"], "water"]];
      return svg(per.length * 70, "Bodywork in Japan by period: " + per.map(([y, n, d]) => `${n} (${y}): ${d.join(" ")}`).join("; ") + ".",
        per.map(([y, n, d, ph], i) => `<rect x="10" y="${i * 70 + 4}" width="500" height="60" rx="10" class="rf-box" style="fill:${PH[ph]};stroke:${PH[ph]}"/>`
          + `<text x="26" y="${i * 70 + 30}" class="rf-t">${n}</text>${lines(26, i * 70 + 48, [y], "rf-s", "start")}`
          + lines(180, i * 70 + 28, d, "rf-m", "start")).join(""));
    },

    bleach: () => svg(100, "Blood clean-up: mix 1 part bleach to 10 parts water, fresh; gloved, dab it on the stain; wait about a minute; rinse well with cold water; peel the gloves off inside out and throw them away.",
      chain([["Mix fresh", ["1 part bleach", "to 10 water"], "water"], ["Dab it on", "gloved", "water"], ["Wait", "about a minute", "water"],
        ["Rinse", "cold water", "water"], ["Gloves off", "inside out, bin", "water"]], 5, 92)),

    consent: () => svg(100, "Informed consent in four parts: tell the client what you propose, explain why, agree together on the aim, and the client can accept or refuse at any time.",
      chain([["Tell", "what you propose", "earth"], ["Explain", "why", "earth"], ["Agree", "on the aim", "earth"], ["Client decides", ["accept or refuse", "at any time"], "fire"]], 4)),
  };
})();

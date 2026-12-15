/*
 * The Videos view: the exam video series, one topic per episode, each in the shared player
 * (video.js). SERIES sets the order, the exam each episode belongs to and its summary; its video,
 * chapters and transcript come from data/video-<id>.js. The episode list sits beside the player,
 * grouped by exam. Deep link: #v-<id>.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const SERIES = [
    {
      id: "intro",
      exam: "Start here",
      about: "The ideas the Asian Medicine exam opens with: the Tao and Yi, Yin and Yang, Qi and its types, Blood and Body Fluids, Jing, Shen and the Three Treasures, and how they meet DZRRT.",
      ref: "Handbook 3.9-3.25, 3.58",
    },
    {
      id: "five-phases",
      exam: "Asian Medicine",
      about: "The five phases and what belongs to each, the Sheng and Ko cycles, how to draw the diagram, the Five Spirits, and the personality types.",
      ref: "Handbook 3.37-3.40, 3.91-3.95",
    },
    {
      id: "zang-fu",
      exam: "Asian Medicine",
      about: "The Yin Zang and Yang Fu organs, the six pairs, what each organ does, the Triple Burner, the extraordinary organs, and the Life Gate.",
      ref: "Handbook 3.41-3.45, 3.96",
    },
    {
      id: "channels",
      exam: "Asian Medicine",
      about: "The six layers of channels from the skin to the deepest vessels, what each kind does, the daily circuit, how disease moves inward, and what the hands reach.",
      ref: "Handbook 3.26-3.36, 3.58",
    },
    {
      id: "arm-channels",
      exam: "Asian Medicine",
      about: "The six arm channels traced on the body: each one's Yin-Yang name, Phase, partner and hours, which way its Qi and its sinew channel run, and the kata points along it.",
      ref: "Handbook 3.30-3.32, 3.64-3.81",
    },
    {
      id: "leg-channels",
      exam: "Asian Medicine",
      about: "The six leg channels with Du and Ren traced on the body: each one's Yin-Yang name, Phase, partner and hours, which way its Qi and its sinew channel run, and the kata points along it.",
      ref: "Handbook 3.30-3.35, 3.64-3.81",
    },
    {
      id: "causes",
      exam: "Asian Medicine",
      about: "The three causes of disease: the six external pathogens, the seven emotions with the handout's treatment zones, and the miscellaneous causes.",
      ref: "Handbook 3.50-3.56",
    },
    {
      id: "eight-principles",
      exam: "Asian Medicine",
      about: "The Eight Principles applied to pain, the six pain types with how each behaves through the day, and how each guides the bodywork.",
      ref: "Handbook 3.48-3.49, 3.97; Types of Pain handout",
    },
    {
      id: "assessment",
      exam: "Asian Medicine",
      about: "The four ways to assess, the tongue and pulse maps, Bu and Xie, the three Jinshang injury stages, moxibustion and food.",
      ref: "Handbook 3.59-3.61, 3.93, 3.99-3.100",
    },
    {
      id: "bodywork",
      exam: "Asian Medicine",
      about: "The Three Pillars, the topicals used with DZRRT, the Asian bodywork styles, Eastern and Western views of bodywork, Lomi Lomi, and the Long Life points.",
      ref: "Handbook 3.8, 3.46-3.47, 3.57-3.58",
    },
    {
      id: "body-terms",
      exam: "Anatomy",
      about: "The anatomical position, the planes, the directional terms, and the movements at the joints.",
      ref: "Handbook 4.5-4.7; Netter plates 1-1 to 1-3",
    },
    {
      id: "bones",
      exam: "Anatomy",
      about: "The skull, spine and limb bones, the palpable landmarks on the exam list, and the knee's ligaments and menisci.",
      ref: "Handbook 4.54, 4.64; Netter plates 2-2 to 2-18",
    },
    {
      id: "muscles-trunk",
      exam: "Anatomy",
      about: "The exam muscles of the neck, back and abdomen, and the breathing muscles: where each starts and ends, and the line it pulls along.",
      ref: "Handbook 4.55-4.57; Netter plates 3-1 to 3-17",
    },
    {
      id: "muscles-limbs",
      exam: "Anatomy",
      about: "The exam muscles of the shoulder, arm, hip and leg: where each starts and ends, and the line it pulls along.",
      ref: "Handbook 4.57-4.61; Netter plates 3-14 to 3-30",
    },
    {
      id: "organs",
      exam: "Anatomy",
      about: "The body systems, the major organs and where they sit, the heart's two loops and its valves, and the pulses you can feel.",
      ref: "Handbook 4.54, 4.63; Netter plates in chapters 1 and 5-11",
    },
    {
      id: "standards",
      exam: "DZRSI",
      about: "The Esoteric Principles, the Code of Ethics, legal limits, Universal Precautions, housekeeping, boundaries, consent, safety and records.",
      ref: "Handbook 5.4-5.22",
    },
    {
      id: "history",
      exam: "DZRSI",
      about: "The AJJF and DZRSI, Professor Okazaki's life and arts, and the bodywork traditions of China, Japan, Europe and America.",
      ref: "Handbook 6.3-6.12",
    },
  ];
  /** The episodes in order for Home: id, exam and length in whole minutes. */
  Atlas.VIDEO_SERIES = SERIES.map((e) => ({ id: e.id, exam: e.exam, min: Math.round(Atlas.VIDEOS[e.id].duration / 60) }));
  let view = null, cur = null, player = null;

  function pick(id) {
    const ep = SERIES.find((e) => e.id === id) || SERIES[0];
    cur = ep.id;
    const V = Atlas.VIDEOS[ep.id];
    view.querySelectorAll(".video-episodes [data-ep]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.ep === cur)));
    view.querySelector(".videos-now").innerHTML = `<h2>${esc(V.title)}</h2>
      <p class="src">${clock(V.duration)} · ${esc(ep.ref)}</p>
      <p class="ep-about">${esc(ep.about)}</p>`;
    player = Atlas.videoPlayer(view.querySelector(".videos-player"), V, view);
  }

  const EXAMS = [...new Set(SERIES.map((e) => e.exam))];
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")}`;

  /* Bring the player back into view when the open episode is picked again; Atlas.go handles other picks. */
  function showPlayer() {
    const header = document.querySelector("header.top");
    const covered = getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
    const top = view.querySelector(".videos-main").getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, top - covered - 12));
  }

  Atlas.views.videos = function () {
    view = document.querySelector("#view-videos");
    view.innerHTML = `
      <p class="view-intro">Narrated videos for the Chuden Ichi written exams, one topic each, in our own words with the
        handbook pages for every chapter. New to the material? Start with the introduction at the top of the list. These are a
        traditional framework for the bodywork, not medical advice.</p>
      <div class="videos-split">
        <nav class="videos-rail" aria-label="Episodes">${EXAMS.map((x) => {
          const eps = SERIES.filter((e) => e.exam === x);
          return `<h3>${esc(x)} · ${eps.length}</h3>
          <ol class="video-episodes">${eps.map((e) => {
            const V = Atlas.VIDEOS[e.id];
            return `<li><button type="button" data-ep="${e.id}">
              <span class="ep-title">${esc(V.title)}</span><span class="src">${clock(V.duration)}</span>
            </button></li>`;
          }).join("")}</ol>`;
        }).join("")}</nav>
        <div class="videos-main">
          <div class="videos-now"></div>
          <div class="videos-player"></div>
          <p class="v3d-credit">${Atlas.BODY_CREDIT}</p>
        </div>
      </div>`;
    view.querySelector(".videos-rail").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ep]");
      if (!b) return;
      if (b.dataset.ep === cur) showPlayer();
      else Atlas.go("videos", b.dataset.ep);
    });
    pick(SERIES[0].id);
  };

  /** Open episode `arg` (a deep link or a pick): an id, or "id~n" to cue chapter n. */
  Atlas.videosGo = function (arg) {
    const { id, ch } = Atlas.videoArg(arg);
    if (id !== cur) pick(id);
    if (ch !== null) Atlas.videoCue(player, Atlas.VIDEOS[cur], ch);
  };
})();

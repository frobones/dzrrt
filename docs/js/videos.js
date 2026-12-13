/*
 * The Videos view: the exam video series, one topic per episode, each in the shared player
 * (video.js). SERIES sets the order and each episode's summary; its video, chapters and
 * transcript come from data/video-<id>.js. Deep link: #v-<id>.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const SERIES = [
    {
      id: "five-phases",
      about: "The five phases and what belongs to each, the Sheng and Ko cycles, how to draw the diagram, the Five Spirits, and the personality types.",
      ref: "Handbook 3.37-3.40, 3.91-3.95",
    },
    {
      id: "zang-fu",
      about: "The Yin Zang and Yang Fu organs, the six pairs, what each organ does, the Triple Burner, the extraordinary organs, and the Life Gate.",
      ref: "Handbook 3.41-3.45, 3.96",
    },
    {
      id: "channels",
      about: "The six layers of channels from the skin to the deepest vessels, what each kind does, the daily circuit, how disease moves inward, and what the hands reach.",
      ref: "Handbook 3.26-3.36, 3.58",
    },
    {
      id: "arm-channels",
      about: "The six arm channels traced on the body: where each begins and ends, its Yin-Yang name, Phase and hours, and the kata points along it.",
      ref: "Handbook 3.30-3.32, 3.64-3.81",
    },
    {
      id: "leg-channels",
      about: "The six leg channels with Du and Ren traced on the body: where each begins and ends, its Yin-Yang name, Phase and hours, and the kata points along it.",
      ref: "Handbook 3.30-3.35, 3.64-3.81",
    },
    {
      id: "causes",
      about: "The three causes of disease: the six external pathogens, the seven emotions with the handout's treatment zones, and the miscellaneous causes.",
      ref: "Handbook 3.50-3.56",
    },
    {
      id: "eight-principles",
      about: "The Eight Principles applied to pain, the six pain types with how each behaves through the day, and how each guides the bodywork.",
      ref: "Handbook 3.48-3.49, 3.97; Types of Pain handout",
    },
    {
      id: "assessment",
      about: "The four ways to assess, the tongue and pulse maps, Bu and Xie, the three Jinshang injury stages, moxibustion and food.",
      ref: "Handbook 3.59-3.61, 3.93, 3.99-3.100",
    },
    {
      id: "bodywork",
      about: "The Three Pillars, the topicals used with DZRRT, the Asian bodywork styles, Eastern and Western views of bodywork, Lomi Lomi, and the Long Life points.",
      ref: "Handbook 3.8, 3.46-3.47, 3.57-3.58",
    },
    {
      id: "body-terms",
      about: "The anatomical position, the planes, the directional terms, and the movements at the joints.",
      ref: "Handbook 4.5-4.7; Netter plates 1-1 to 1-3",
    },
    {
      id: "bones",
      about: "The skull, spine and limb bones, the palpable landmarks on the exam list, and the knee's ligaments and menisci.",
      ref: "Handbook 4.54, 4.64; Netter plates 2-2 to 2-18",
    },
    {
      id: "muscles-trunk",
      about: "The exam muscles of the neck, back and abdomen, and the breathing muscles: where each starts and ends, and the line it pulls along.",
      ref: "Handbook 4.55-4.57; Netter plates 3-1 to 3-17",
    },
    {
      id: "muscles-limbs",
      about: "The exam muscles of the shoulder, arm, hip and leg: where each starts and ends, and the line it pulls along.",
      ref: "Handbook 4.57-4.61; Netter plates 3-14 to 3-30",
    },
    {
      id: "organs",
      about: "The body systems, the major organs and where they sit, the heart's two loops and its valves, and the pulses you can feel.",
      ref: "Handbook 4.54, 4.63; Netter plates in chapters 1 and 5-11",
    },
    {
      id: "standards",
      about: "The Esoteric Principles, the Code of Ethics, legal limits, Universal Precautions, housekeeping, boundaries, consent, safety and records.",
      ref: "Handbook 5.4-5.22",
    },
    {
      id: "history",
      about: "The AJJF and DZRSI, Professor Okazaki's life and arts, and the bodywork traditions of China, Japan, Europe and America.",
      ref: "Handbook 6.3-6.12",
    },
  ];
  let view = null, cur = null;

  function pick(id) {
    const ep = SERIES.find((e) => e.id === id) || SERIES[0];
    cur = ep.id;
    view.querySelectorAll(".video-episodes [data-ep]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.ep === cur)));
    Atlas.videoPlayer(view.querySelector(".videos-player"), Atlas.VIDEOS[ep.id], view);
  }

  /* Bring the player into view below the header, which stays on screen only on wide pages. */
  function showPlayer() {
    const header = document.querySelector("header.top");
    const covered = getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
    const top = view.querySelector(".videos-player").getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.max(0, top - covered - 12));
  }

  Atlas.views.videos = function () {
    view = document.querySelector("#view-videos");
    view.innerHTML = `
      <p class="view-intro">Narrated videos for the Chuden Ichi written exams, one topic each, in our own words with the
        handbook pages for every chapter. New to the material? Start with the <a href="#intro">Intro</a>. These are a
        traditional framework for the bodywork, not medical advice.</p>
      <div class="videos-player"></div>
      <h2 class="videos-list-title">All episodes</h2>
      <ol class="video-episodes">${SERIES.map((e) => {
        const V = Atlas.VIDEOS[e.id];
        return `<li><button type="button" data-ep="${e.id}">
          <img src="${esc(V.poster)}" alt="" loading="lazy">
          <span class="ep-title">${esc(V.title)}</span>
          <span class="src">${Math.round(V.duration / 60)} min · ${esc(e.ref)}</span>
          <span class="ep-about">${esc(e.about)}</span>
        </button></li>`;
      }).join("")}</ol>`;
    view.querySelector(".video-episodes").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ep]");
      if (!b) return;
      if (b.dataset.ep === cur) showPlayer();
      else Atlas.go("videos", b.dataset.ep);
    });
    pick(SERIES[0].id);
  };

  /** Open episode `id` (a deep link or a pick). */
  Atlas.videosGo = function (id) {
    if (id !== cur) pick(id);
    showPlayer();
  };
})();

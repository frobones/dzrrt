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
      id: "bones",
      about: "The skull, spine and limb bones, the palpable landmarks on the exam list, and the knee's ligaments and menisci.",
      ref: "Handbook 4.54, 4.64; Netter plates 2-2 to 2-18",
    },
  ];
  let view = null, cur = null;

  function pick(id) {
    const ep = SERIES.find((e) => e.id === id) || SERIES[0];
    cur = ep.id;
    view.querySelectorAll(".video-episodes [data-ep]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.ep === cur)));
    Atlas.videoPlayer(view.querySelector(".videos-player"), Atlas.VIDEOS[ep.id], view);
  }

  Atlas.views.videos = function () {
    view = document.querySelector("#view-videos");
    view.innerHTML = `
      <p class="view-intro">Narrated videos for the Chuden Ichi written exams, one topic each, in our own words with the
        handbook pages for every chapter. New to the material? Start with the <a href="#intro">Intro</a>. These are a
        traditional framework for the bodywork, not medical advice.</p>
      <ol class="video-episodes">${SERIES.map((e) => {
        const V = Atlas.VIDEOS[e.id];
        return `<li><button type="button" data-ep="${e.id}">
          <img src="${esc(V.poster)}" alt="" loading="lazy">
          <span class="ep-title">${esc(V.title)}</span>
          <span class="src">${Math.round(V.duration / 60)} min · ${esc(e.ref)}</span>
          <span class="ep-about">${esc(e.about)}</span>
        </button></li>`;
      }).join("")}</ol>
      <div class="videos-player"></div>`;
    view.querySelector(".video-episodes").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ep]");
      if (b && b.dataset.ep !== cur) Atlas.go("videos", b.dataset.ep);
    });
    pick(SERIES[0].id);
  };

  /** Open episode `id` (a deep link or a pick). */
  Atlas.videosGo = function (id) {
    if (id !== cur) pick(id);
  };
})();

/*
 * The Intro view: the narrated "Introduction to Asian Medicine" video (Atlas.INTRO,
 * data/intro.js) with captions, a chapter list that seeks the video, and the transcript.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const refs = (list) => (list.length ? `Handbook ${list.join(", ")}` : "");

  Atlas.views.intro = function () {
    const I = Atlas.INTRO;
    const view = $("#view-intro");
    view.innerHTML = `
      <p class="view-intro">A narrated introduction, about ${Math.round(I.duration / 60)} minutes long, to the ideas the Asian Medicine
        exam opens with: the Tao and Yi, Yin and Yang, Qi and its types, Blood and Body Fluids, Jing, Shen and the
        Three Treasures, and how they meet DZRRT. The narration is in our own words, from Handbook 3.9-3.25 and 3.58.
        It is a traditional framework for the bodywork, not medical advice.</p>
      <div class="intro-layout">
        <div class="intro-player">
          <video id="intro-video" controls preload="metadata" playsinline poster="${esc(I.poster)}">
            <source src="${esc(I.video)}" type="video/mp4">
            <track kind="captions" src="${esc(I.captions)}" srclang="en" label="English" default>
          </video>
          <p class="src">Voice: Kokoro (Apache-2.0). Made with explainroo (MIT). Titles: Shippori Mincho (OFL-1.1).</p>
        </div>
        <nav class="panel intro-chapters" aria-label="Chapters">
          <h3>Chapters</h3>
          <ol>${I.chapters.map((c, i) => `<li><button type="button" data-ch="${i}"><span class="src">${clock(c.t)}</span> ${esc(c.title)}</button></li>`).join("")}</ol>
        </nav>
      </div>
      <details class="panel intro-transcript">
        <summary>Transcript</summary>
        ${I.chapters.map((c, i) => `<section>
          <h4><button type="button" class="intro-time" data-ch="${i}">${clock(c.t)}</button> ${esc(c.title)}</h4>
          ${c.text.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${c.refs.length ? `<div class="src">${esc(refs(c.refs))}</div>` : ""}
        </section>`).join("")}
      </details>`;

    const video = $("#intro-video");
    const buttons = [...view.querySelectorAll(".intro-chapters [data-ch]")];
    view.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ch]");
      if (!b) return;
      video.currentTime = I.chapters[Number(b.dataset.ch)].t;
      video.play();
      if (b.classList.contains("intro-time")) video.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    /* Mark the chapter that is playing. */
    video.addEventListener("timeupdate", () => {
      let cur = 0;
      I.chapters.forEach((c, i) => { if (video.currentTime >= c.t) cur = i; });
      buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === cur)));
    });
    /* Leaving the tab hides the view, so stop the sound with it. */
    new MutationObserver(() => { if (!view.classList.contains("active")) video.pause(); })
      .observe(view, { attributes: true, attributeFilter: ["class"] });
  };
})();

/*
 * The narrated video player the Intro and Videos tabs share: a video with captions, a chapter
 * list that seeks it, and the transcript with each chapter's handbook references. The videos'
 * data comes from data/video-<id>.js (Atlas.VIDEOS), written by tools/video/publish_video.mjs.
 */
window.Atlas = window.Atlas || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const refs = (list) => (list.length ? `Handbook ${list.join(", ")}` : "");

  /**
   * Fill `root` with the player for video `V` and wire it up. `view` is the tab's section: the
   * video pauses when the tab is left.
   */
  Atlas.videoPlayer = function (root, V, view) {
    root.innerHTML = `
      <div class="video-layout">
        <div class="video-player">
          <video controls preload="metadata" playsinline poster="${esc(V.poster)}">
            <source src="${esc(V.video)}" type="video/mp4">
            <track kind="captions" src="${esc(V.captions)}" srclang="en" label="English" default>
          </video>
          <p class="src">Voice: Kokoro (Apache-2.0). Made with explainroo (MIT). Titles: Shippori Mincho (OFL-1.1).</p>
        </div>
        <nav class="panel video-chapters" aria-label="Chapters">
          <h3>Chapters</h3>
          <ol>${V.chapters.map((c, i) => `<li><button type="button" data-ch="${i}"><span class="src">${clock(c.t)}</span> ${esc(c.title)}</button></li>`).join("")}</ol>
        </nav>
      </div>
      <details class="panel video-transcript">
        <summary>Transcript</summary>
        ${V.chapters.map((c, i) => `<section>
          <h4><button type="button" class="video-time" data-ch="${i}">${clock(c.t)}</button> ${esc(c.title)}</h4>
          ${c.text.map((p) => `<p>${esc(p)}</p>`).join("")}
          ${c.refs.length ? `<div class="src">${esc(refs(c.refs))}</div>` : ""}
        </section>`).join("")}
      </details>`;

    const video = root.querySelector("video");
    const buttons = [...root.querySelectorAll(".video-chapters [data-ch]")];
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ch]");
      if (!b) return;
      video.currentTime = V.chapters[Number(b.dataset.ch)].t;
      video.play();
      if (b.classList.contains("video-time")) video.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    /* Mark the chapter that is playing. */
    video.addEventListener("timeupdate", () => {
      let cur = 0;
      V.chapters.forEach((c, i) => { if (video.currentTime >= c.t) cur = i; });
      buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === cur)));
    });
    /* Mark the chapter at the start, before the video has played. */
    buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === 0)));
    /* Leaving the tab hides the view, so stop the sound with it. */
    new MutationObserver(() => { if (!view.classList.contains("active")) video.pause(); })
      .observe(view, { attributes: true, attributeFilter: ["class"] });
    return video;
  };

  /**
   * Cue `video` (from Atlas.videoPlayer) to chapter `n` of `V` without playing it, for a link
   * such as #v-causes~2. The chapter list shows it as current.
   */
  Atlas.videoCue = function (video, V, n) {
    const c = V.chapters[n];
    if (!c) return;
    const seek = () => { video.currentTime = c.t; };
    if (video.readyState >= 1) seek(); else video.addEventListener("loadedmetadata", seek, { once: true });
    video.closest(".video-layout").querySelectorAll(".video-chapters [data-ch]")
      .forEach((b, i) => b.setAttribute("aria-current", String(i === n)));
  };
  /** A link's "id~n" split into the video id and a chapter number, or null when there is none. */
  Atlas.videoArg = (arg) => {
    const [id, n] = String(arg).split("~");
    return { id, ch: n === undefined || n === "" || Number.isNaN(Number(n)) ? null : Number(n) };
  };
})();

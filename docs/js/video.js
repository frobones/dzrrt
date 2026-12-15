/*
 * The narrated video player of the Videos tab: a video with captions, a chapter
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
   * video pauses when the tab is left. Each call replaces the last player in `root`, which is
   * stopped, so only the new one answers clicks.
   */
  Atlas.videoPlayer = function (root, V, view) {
    const old = root.querySelector("video");
    if (old) { old.pause(); old.removeAttribute("src"); old.load(); }
    const box = document.createElement("div");
    root.replaceChildren(box);
    box.innerHTML = `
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

    const video = box.querySelector("video");
    const buttons = [...box.querySelectorAll(".video-chapters [data-ch]")];
    const mark = (n) => buttons.forEach((b, i) => b.setAttribute("aria-current", String(i === n)));
    /* The chapter at a time: the last one that starts at or before it. */
    const at = (t) => V.chapters.reduce((cur, c, i) => (t >= c.t ? i : cur), 0);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ch]");
      if (!b) return;
      const n = Number(b.dataset.ch);
      mark(n);
      video.currentTime = V.chapters[n].t;
      /* A pause (leaving the tab, another pick) before playback starts rejects play(); that is expected. */
      video.play().catch((err) => { if (err.name !== "AbortError") throw err; });
      if (b.classList.contains("video-time")) video.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    /* Mark the chapter that is playing; while a seek is still loading, keep the one picked. */
    video.addEventListener("timeupdate", () => { if (!video.seeking) mark(at(video.currentTime)); });
    /* Mark the chapter at the start, before the video has played. */
    mark(0);
    /* Leaving the tab hides the view, so stop the sound with it; a replaced player stops watching. */
    const watch = new MutationObserver(() => {
      if (!video.isConnected) watch.disconnect();
      else if (!view.classList.contains("active")) video.pause();
    });
    watch.observe(view, { attributes: true, attributeFilter: ["class"] });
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

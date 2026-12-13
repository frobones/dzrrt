/*
 * The Intro view: the narrated "Introduction to Asian Medicine" video (Atlas.VIDEOS.intro,
 * data/video-intro.js) in the shared player (video.js).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  let player = null;
  /** Cue the intro to chapter `n`, for a link such as #intro~3. */
  Atlas.introGo = (n) => { if (n !== null) Atlas.videoCue(player, Atlas.VIDEOS.intro, n); };
  Atlas.views.intro = function () {
    const I = Atlas.VIDEOS.intro;
    const view = document.querySelector("#view-intro");
    view.innerHTML = `
      <p class="view-intro">A narrated introduction, about ${Math.round(I.duration / 60)} minutes long, to the ideas the Asian Medicine
        exam opens with: the Tao and Yi, Yin and Yang, Qi and its types, Blood and Body Fluids, Jing, Shen and the
        Three Treasures, and how they meet DZRRT. The narration is in our own words, from Handbook 3.9-3.25 and 3.58.
        It is a traditional framework for the bodywork, not medical advice. More topics are on the
        <a href="#videos">Videos</a> tab.</p>
      <div class="intro-video"></div>`;
    player = Atlas.videoPlayer(view.querySelector(".intro-video"), I, view);
  };
})();

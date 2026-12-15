/*
 * Bridge between the classic-script views and the 3D viewer module (viewer3d.js).
 *
 * Atlas.load3D(host, opts) loads the module on first use and builds a viewer in host,
 * showing a message in place when it can't. Atlas.Figure3D wraps that viewer in the
 * same methods as the 2D Atlas.Figure (showChannels, filterPoints, highlight, select,
 * zoomTo...), so a view can swap one for the other. It adds switches for the body layers (skin and
 * its opacity, muscles, bones), whose choice every 3D body figure shares, in the view's own panel,
 * and Front, Back, Left, Right and reset buttons on the body. Calls made
 * while the model is still loading are remembered and applied once it is ready.
 * Atlas.loadTermFigures() loads the Body Terms figures (terms3d.js) on first use.
 * Atlas.dim(tab) is that tab's 2D/3D choice; Atlas.setDim(tab, d) saves it and fires "dimchange".
 */
window.Atlas = window.Atlas || {};

(function () {
  const VIEWER_URL = new URL("viewer3d.js", document.currentScript.src).href;
  const TERMS_URL = new URL("terms3d.js", document.currentScript.src).href;

  /*
   * Each tab with a figure toggle (the Atlas) remembers its own figure type. It starts flat: the 2D
   * figures show front and back at once, as the handbook's channel diagrams do.
   */
  const DEFAULT_DIM = { atlas: "2d" };
  Atlas.dim = (tab) => Atlas.store.get("dim:" + tab, DEFAULT_DIM[tab]);
  /** Save a tab's choice; "dimchange" on document carries {tab, dim}. */
  Atlas.setDim = (tab, d) => {
    if (d === Atlas.dim(tab)) return;
    Atlas.store.set("dim:" + tab, d);
    document.dispatchEvent(new CustomEvent("dimchange", { detail: { tab, dim: d } }));
  };

  /** Resolves to a viewer, or to null after showing why it couldn't load. viewer.loaded resolves true or false. */
  Atlas.load3D = async function (host, opts = {}) {
    const failed = (what, err) => {
      console.error(what, err);
      host.innerHTML = `<p class="v3d-status v3d-error">The 3D viewer couldn't load. Reload the page${opts.only3d ? "" : ", or switch to the 2D view"}.</p>`;
      return null;
    };
    let Viewer3D;
    try {
      ({ Viewer3D } = await import(VIEWER_URL));
    } catch (err) {
      return failed("3D viewer module failed to load", err);
    }
    if (!host.isConnected) return null;
    let v;
    try {
      v = new Viewer3D(host, opts);
    } catch (err) {
      /* three.js throws here when the browser has no WebGL. */
      return failed("3D viewer could not start", err);
    }
    v.loaded = v.ready.then(() => true, (err) => { v.fail(err); return false; });
    return v;
  };

  /**
   * The soft tissue a muscle's end attaches to, where the 3D body has it: the iliotibial tract for tensor
   * fasciae latae's insertion. end: "o" or "i". Each one's name, and its model pieces on both sides.
   */
  Atlas.tissueAt = (id, end) => {
    const m = Atlas.MUSCLES.find((x) => x.id === id);
    return ((end === "o" ? m.ol : m.il) || []).filter((l) => Atlas.LM3D[l]?.tissue)
      .map((l) => ({ n: Atlas.LANDMARKS[l].n, pieces: Atlas.LM3D[l].tissue.flatMap((p) => [...new Set([p, p.replace(/\.l$/, ".r")])]) }));
  };

  let termFigures = null;
  /**
   * The Body Terms figures (terms3d.js): resolves to { stage, FigureCard }, shared by every card,
   * or rejects when the modules or WebGL aren't available.
   */
  Atlas.loadTermFigures = () => {
    termFigures ??= Promise.all([import(VIEWER_URL), import(TERMS_URL)])
      .then(([{ loadLayer }, { TermStage, FigureCard }]) => ({ stage: new TermStage(loadLayer), FigureCard }));
    return termFigures;
  };

  /* The layers a 3D body figure starts with: the skin the points sit on, solid, over the muscles and bones. */
  const BODY_LAYERS = { skin: true, opacity: 100, muscles: true, bones: true };

  /* Swatches for the layer switches, the colors the viewer draws each layer in. */
  const SWATCH = { skin: "#c4bab0", muscles: "#a9443c", bones: "#e9e1cf", joints: "#8fb39a", organs: "#d29a5c" };
  Atlas.LAYER_SWATCH = SWATCH;

  /** The skin switch with its opacity slider under it, each carrying the given attributes. */
  Atlas.skinRows = (on, opacity, switchAttrs, sliderAttrs) => `${Atlas.switchRow({ name: "Skin", swatch: SWATCH.skin, on, attrs: switchAttrs })}
    <label class="sw-sub">Opacity <input type="range" min="0" max="100" step="5" value="${opacity}" ${sliderAttrs} ${on ? "" : "disabled"}><output>${opacity}%</output></label>`;

  /* The buttons that turn the body to face a side, and reset it to the whole front. */
  const TURNS = `<div class="v3d-turns" role="group" aria-label="Turn the body">${["front", "back", "left", "right"]
    .map((k) => `<button type="button" data-turn="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join("")}<button type="button" data-turn="reset" title="Reset the view" aria-label="Reset the view">↺</button></div>`;
  Atlas.TURNS = TURNS;

  /* Region keys that are seen from behind; the rest frame the front of the body. */
  const BACK_REGIONS = new Set(["back", "upperBack"]);

  class Figure3D {
    /**
     * @param {HTMLElement} host
     * @param {{onPoint?: (id: string) => void, panel: HTMLElement}} opts  panel: where the body layer switches go
     */
    constructor(host, opts = {}) {
      this.host = host;
      this.state = {
        layer: "primary", chans: null, pred: null, hlChs: [], hlPts: [], sel: null, focus: null,
        flow: true, labels: false, lines: true,
      };
      this.v = null;
      const L = (this.layers = { ...BODY_LAYERS, ...Atlas.store.get("body3d", {}) });
      const rows = `${Atlas.skinRows(L.skin, L.opacity, 'data-body="skin"', 'data-body="opacity"')}
        ${Atlas.switchRow({ name: "Muscles", swatch: SWATCH.muscles, on: L.muscles, attrs: 'data-body="muscles"' })}
        ${Atlas.switchRow({ name: "Bones", swatch: SWATCH.bones, on: L.bones, attrs: 'data-body="bones"' })}`;
      host.innerHTML = `<div class="body3d-view"><div class="body3d-canvas"></div>${TURNS}</div>`;
      opts.panel.innerHTML = `<h3>Body</h3><div class="sw-list" role="group" aria-label="Body layers">${rows}</div>`;
      this.box = opts.panel;
      this.box.addEventListener("input", (e) => { if (e.target.dataset.body) this.layerInput(e.target); });
      host.querySelector(".v3d-turns").addEventListener("click", (e) => {
        const b = e.target.closest("[data-turn]");
        if (b && this.v) this.v.view(b.dataset.turn === "reset" ? "front" : b.dataset.turn);
      });
      this.ready = Atlas.load3D(host.querySelector(".body3d-canvas"), { onPoint: opts.onPoint }).then((v) => {
        if (!v) return false;
        return v.loaded.then((ok) => {
          if (!ok) return false;
          this.v = v;
          v.showBody();
          this.applyLayers();
          this.flush();
          return true;
        });
      });
    }

    /** A change in the layer switches: saved for every 3D body figure, then shown. */
    layerInput(t) {
      const L = this.layers, k = t.dataset.body;
      if (k === "opacity") {
        L.opacity = Number(t.value);
        t.nextElementSibling.textContent = `${L.opacity}%`;
      } else L[k] = t.checked;
      if (k === "skin") this.box.querySelector("[data-body='opacity']").disabled = !t.checked;
      Atlas.store.set("body3d", L);
      this.applyLayers();
    }

    applyLayers() {
      const v = this.v, L = this.layers;
      if (!v) return;
      v.setSkinOpacity(L.opacity / 100);
      v.setLayer("skin", L.skin);
      v.setLayer("muscles", L.muscles);
      v.setLayer("bones", L.bones);
    }

    flush() {
      const v = this.v, s = this.state;
      if (!v) return;
      v.setBody({ channels: s.chans, pointFilter: s.pred, layer: s.layer, highlightChs: s.hlChs, highlightPts: s.hlPts, selected: s.sel });
      if (v.flowOn !== s.flow) v.setFlow(s.flow);
      v.setPointLabels(s.labels);
      v.setLines(s.lines);
      const f = s.focus;
      s.focus = null;
      if (!f) return;
      if (f.point) v.focusPoint(f.point);
      else if (f.full) v.view(f.full);
      else if (f.region) v.focusRegion(f.region, f.view);
    }

    setLayer(layer) { this.state.layer = layer; this.flush(); }
    showChannels(set) { this.state.chans = set ? new Set(set) : null; this.flush(); }
    filterPoints(pred) { this.state.pred = pred; this.flush(); }
    highlight(chs = [], pts = []) { this.state.hlChs = chs; this.state.hlPts = pts; this.flush(); }
    /** Selecting a point also turns the body to face it. */
    select(id) { this.state.sel = id; if (id) this.state.focus = { point: id }; this.flush(); }

    /** Accepts an Atlas.REGIONS box, as the 2D figure does. */
    zoomTo(box) {
      const key = Object.keys(Atlas.REGIONS).find((k) => Atlas.REGIONS[k] === box);
      if (!key || key === "full") this.state.focus = { full: "front" };
      else {
        const view = BACK_REGIONS.has(key) ? "back" : "front";
        this.state.focus = { region: Atlas.REG3D[key][view], view };
      }
      this.flush();
    }

    setFlow(on) { this.state.flow = on; this.flush(); }
    setLabels(on) { this.state.labels = on; this.flush(); }
    setLines(on) { this.state.lines = on; this.flush(); }

    dispose() { if (this.v) this.v.dispose(); }
  }
  Atlas.Figure3D = Figure3D;
})();

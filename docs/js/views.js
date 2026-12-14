/*
 * Secondary views: Kata walkthrough, Body Clock, Five Phases, Depth and Pain, Study.
 * Each init function renders once, the first time its tab opens.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);

  /* Mirror a region box for the client's right side or a supine (front) view. */
  function regionFor(step, view) {
    const box = Atlas.REGIONS[step.r].slice();
    const flip = (view === "front") !== (step.side === "R");
    if (flip && step.side !== "both") box[0] = 300 - box[0] - box[2];
    return box;
  }

  /* ---------- Kata ---------- */
  /**
   * A kata step's group, number, title, position, side, note, channels and points: shared by the
   * Kata and Connections cards. pic: a window on the body at its first point, for a card away from the figure.
   */
  Atlas.kataFacts = function (i, { pic = true } = {}) {
    const s = Atlas.KATA[i], grp = Atlas.KATA_GROUPS.find((g) => g.id === s.g), fn = Atlas.footnotes();
    const side = { L: "client's left side", R: "client's right side", both: "both sides or the midline" }[s.side];
    const pts = s.pts.filter((id) => Atlas.POINTS[id]);
    const tiles = pts.length ? Atlas.glance(pts.map((id) => ["Point", Atlas.ptLink(id), esc(Atlas.POINTS[id].en)]), pic ? Atlas.pointPic(Atlas.POINTS[pts[0]]) : "") : "";
    return `<div class="eyebrow">${esc(grp.name)}</div>
        <div style="display:flex;gap:14px;align-items:end"><div class="kata-num">${esc(s.n)}</div><h2 style="font-size:22px">${esc(s.t)}</h2></div>
        <p class="card-sub">${grp.pos === "prone" ? "Prone" : "Supine"}, ${side}</p>
        ${tiles ? (Atlas.inDeck("k:" + s.n) ? Atlas.testCard("k:" + s.n, tiles) : tiles) : ""}
        <div class="card-prose" style="margin-top:12px"><p>${esc(s.note)}${fn.cite("Handbook " + s.ref)}</p></div>
        ${Atlas.linkRows([["Channels", `${s.ch.map((c) => `<span class="chip" style="color:${Atlas.elColor(c)}"><span class="dot"></span>${esc(Atlas.CHANNELS[c].name)}</span>`).join("")}`]])}
        ${fn.list()}`;
  };
  const KATA_REMINDER = `<p class="muted" style="font-size:12.5px;margin:0">Remember the pre-session interview and contraindications (2.7-2.19). For a pregnant client: no Long Life points, no deep pressure, no prone or supine after 13 weeks (2.33).</p>`;
  Atlas.kataReminder = KATA_REMINDER;

  Atlas.views.kata = function () {
    const root = $("#view-kata");
    const groups = Atlas.KATA_GROUPS.map((g) => `<h4>${esc(g.name)}</h4>` + Atlas.KATA.map((s, i) => s.g === g.id
      ? `<button data-i="${i}"><span class="n">${esc(s.n)}</span><span>${esc(s.t)}</span></button>` : "").join("")).join("");
    root.innerHTML = `
      <p class="view-intro">Walk through the 60-step kata in order. Each step zooms to where your hands are and lights up the channels and points underneath them. Use the arrow keys or the Play button. Step names follow the handbook (2.35-2.47); notes are summaries.</p>
      <div class="kata">
        <nav class="panel kata-list" id="kata-list" aria-label="Kata steps">${groups}</nav>
        <div class="kata-figure">
          <div class="seg kata-dim" id="kata-dim" role="group" aria-label="Figure type"><button data-dim="3d">3D</button><button data-dim="2d">2D</button></div>
          <div id="kata-fig"></div>
          <div class="body3d" id="kata-3d" hidden></div>
        </div>
        <aside class="panel kata-card" id="kata-card"></aside>
      </div>`;
    let i = 0, timer = null, fig = null, figView = null, fig3d = null;

    function render() {
      const s = Atlas.KATA[i];
      const grp = Atlas.KATA_GROUPS.find((g) => g.id === s.g);
      const view = s.v || (grp.pos === "prone" ? "back" : "front");
      const dim = Atlas.dim("kata");
      $("#kata-dim").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dim === dim)));
      $("#kata-fig").hidden = dim === "3d";
      $("#kata-3d").hidden = dim !== "3d";
      if (dim === "3d") {
        if (!fig3d) fig3d = new Atlas.Figure3D($("#kata-3d"), { onPoint: (id) => Atlas.go("atlas", id), hlLabels: true });
        fig3d.clearOverlay();
        if (s.lines) fig3d.drawKataLines();
        fig3d.highlight(s.ch, s.pts);
        fig3d.filterPoints((p) => s.pts.includes(p.id) || s.ch.includes(p.ch));
        fig3d.showChannels(s.ch.length ? new Set(s.ch) : null);
        fig3d.focusKata(s.r, view, s.side);
      }
      if (dim === "2d" && view !== figView) { fig = new Atlas.Figure($("#kata-fig"), view, { onPoint: (id) => Atlas.go("atlas", id) }); figView = view; fig.svg.classList.add("labels-hl-only"); }
      if (dim === "2d") {
        fig.clearOverlay();
        if (s.lines) fig.drawKataLines();
        fig.highlight(s.ch, s.pts);
        fig.filterPoints((p) => s.pts.includes(p.id) || s.ch.includes(p.ch));
        fig.zoomTo(regionFor(s, view));
      }
      root.querySelectorAll("#kata-list button").forEach((b) => b.setAttribute("aria-current", Number(b.dataset.i) === i ? "true" : "false"));
      const cur = root.querySelector(`#kata-list button[data-i="${i}"]`);
      if (cur) {
        /* Scroll only the step list, never the page. */
        const list = $("#kata-list"), lr = list.getBoundingClientRect(), cr = cur.getBoundingClientRect();
        if (cr.top < lr.top || cr.bottom > lr.bottom) list.scrollTop += cr.top - lr.top - list.clientHeight / 2;
      }
      $("#kata-card").innerHTML = `
        <div class="progress"><span style="width:${((i + 1) / Atlas.KATA.length) * 100}%"></span></div>
        ${Atlas.kataFacts(i, { pic: false })}
        <div class="kata-nav">
          <button class="btn ghost" id="k-prev" ${i === 0 ? "disabled" : ""}>← Previous</button>
          <button class="btn" id="k-play">${timer ? "Pause" : "Play"}</button>
          <button class="btn ghost" id="k-next" ${i === Atlas.KATA.length - 1 ? "disabled" : ""}>Next →</button>
        </div>
        ${KATA_REMINDER}`;
      $("#k-prev").onclick = () => go(i - 1);
      $("#k-next").onclick = () => go(i + 1);
      $("#k-play").onclick = () => {
        if (timer) { clearInterval(timer); timer = null; }
        else timer = setInterval(() => { if (i >= Atlas.KATA.length - 1) { clearInterval(timer); timer = null; render(); } else go(i + 1, true); }, 3200);
        render();
      };
    }
    /* A clicked step is a step for Back; Play and the arrow keys replace it instead. */
    function go(n, replace = false) {
      i = Math.max(0, Math.min(Atlas.KATA.length - 1, n));
      Atlas.setHash("kata-" + i, replace);
      render();
    }
    Atlas.kataGo = (n) => { if (!Number.isNaN(n)) go(n); };
    $("#kata-list").addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (b) go(Number(b.dataset.i)); });
    $("#kata-dim").addEventListener("click", (e) => {
      const b = e.target.closest("[data-dim]"); if (!b || b.dataset.dim === Atlas.dim("kata")) return;
      Atlas.setDim("kata", b.dataset.dim);
    });
    document.addEventListener("dimchange", (e) => { if (e.detail.tab === "kata") { figView = null; render(); } });
    document.addEventListener("keydown", (e) => {
      if (!$("#view-kata").classList.contains("active") || e.target.matches("input, textarea")) return;
      if (e.key === "ArrowRight") go(i + 1, true);
      if (e.key === "ArrowLeft") go(i - 1, true);
    });
    render();
  };

  /* ---------- Body clock ---------- */
  Atlas.views.clock = function () {
    const root = $("#view-clock");
    root.innerHTML = `
      <p class="view-intro">Qi and Blood circulate through the twelve primary channels once a day, two hours in each, starting in the Lung at 3am (Handbook 3.31-3.32). Each channel hands its Qi to the next, alternating Yin and Yang, arm and leg. Click a segment to follow the circuit.</p>
      <div class="two-col clock">
        <div class="panel"><svg id="clock-svg" viewBox="-210 -210 420 420" role="img" aria-label="24-hour channel clock"></svg></div>
        <div style="display:grid;gap:16px">
          <div class="panel" id="clock-card"></div>
          <div class="mini-figs"><div id="clock-front"></div><div id="clock-back"></div></div>
        </div>
      </div>`;
    const svg = $("#clock-svg");
    const figs = [new Atlas.Figure($("#clock-front"), "front", { points: false, zoom: false }), new Atlas.Figure($("#clock-back"), "back", { points: false, zoom: false })];
    const R1 = 190, R0 = 120;
    /* Hour to polar position: midnight at the top, 6am at the right, noon at the bottom. */
    const pol = (h, r) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
    let html = "";
    Atlas.HORARY.forEach((c, i) => {
      const ch = Atlas.CHANNELS[c];
      const a = ch.time[0], b = a + 2;
      const [x0, y0] = pol(a, R1), [x1, y1] = pol(b, R1), [x2, y2] = pol(b, R0), [x3, y3] = pol(a, R0);
      const [tx, ty] = pol(a + 1, (R0 + R1) / 2);
      html += `<g class="seg-path" data-ch="${c}" tabindex="0" role="button" aria-label="${ch.name} ${Atlas.fmtTime(ch.time)}">
        <path d="M${x0},${y0} A${R1},${R1} 0 0 1 ${x1},${y1} L${x2},${y2} A${R0},${R0} 0 0 0 ${x3},${y3}Z" fill="${Atlas.elColor(c)}" opacity="${ch.yy === "yin" ? 0.95 : 0.6}" stroke="var(--surface)" stroke-width="2"/>
        <text x="${tx}" y="${ty - 3}" text-anchor="middle" style="fill:var(--surface);font-weight:600;font-size:15px">${c}</text>
        <text x="${tx}" y="${ty + 12}" text-anchor="middle" style="fill:var(--surface);font-size:9px">${Atlas.fmtTime(ch.time)}</text></g>`;
    });
    for (let h = 0; h < 24; h += 3) {
      const [x, y] = pol(h, R1 + 12);
      html += `<text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:var(--muted);font-size:10px">${h === 0 ? "12am" : h === 12 ? "12pm" : h < 12 ? h + "am" : h - 12 + "pm"}</text>`;
    }
    html += `<circle r="${R0 - 6}" fill="var(--surface-2)"/><g id="clock-center"></g><line id="clock-hand" x1="0" y1="0" x2="0" y2="-${R0 - 10}" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/><circle r="5" fill="var(--ink)"/>`;
    svg.innerHTML = html;

    function nowCh() {
      const h = new Date().getHours();
      return Atlas.HORARY.find((c) => { const [a] = Atlas.CHANNELS[c].time; return h === a || h === (a + 1) % 24; });
    }
    function setHand() {
      const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
      const [x, y] = pol(h, R0 - 10);
      $("#clock-hand").setAttribute("x2", x); $("#clock-hand").setAttribute("y2", y);
    }
    function pick(c) {
      const ch = Atlas.CHANNELS[c], idx = Atlas.HORARY.indexOf(c);
      const prev = Atlas.HORARY[(idx + 11) % 12], next = Atlas.HORARY[(idx + 1) % 12], opp = Atlas.HORARY[(idx + 6) % 12];
      svg.querySelectorAll(".seg-path").forEach((g) => g.style.opacity = g.dataset.ch === c ? 1 : 0.45);
      $("#clock-center").innerHTML = `<text y="-18" text-anchor="middle" style="font-family:var(--f-display);font-size:30px;fill:var(--ink)">${esc(ch.hz)}</text>
        <text y="10" text-anchor="middle" style="font-size:12px;fill:var(--ink)">${esc(ch.name)}</text><text y="28" text-anchor="middle" style="font-size:10px;fill:var(--muted)">${esc(ch.limb)} ${esc(ch.div)}</text>`;
      const pts = Object.values(Atlas.POINTS).filter((p) => p.ch === c);
      const link = (x) => `<button class="chip" data-clock="${x}">${x} ${esc(Atlas.CHANNELS[x].name)}</button>`;
      $("#clock-card").innerHTML = `
        <div class="eyebrow">${c === nowCh() ? "Active now" : "Channel"}</div>
        <div class="big-stat" style="color:${Atlas.elColor(c)}">${esc(ch.name)} ${esc(ch.hz)}</div>
        <p class="card-sub">${esc(ch.limb)} ${esc(ch.div)}</p>
        ${Atlas.glance([
          ["Its two hours", Atlas.fmtTime(ch.time)],
          ["Flows", directionShort(ch)],
          ["Receives Qi from", esc(Atlas.CHANNELS[prev].name)],
          ["Passes Qi to", esc(Atlas.CHANNELS[next].name)],
        ])}
        <div class="card-prose" style="margin-top:12px"><p>${esc(ch.organ)}</p></div>
        ${Atlas.linkRows([["Circuit", link(prev) + link(next)], ["Paired", link(ch.pair)], ["Opposite", `${link(opp)}<span class="tag-outside">general TCM</span>`]])}
        <div class="folds">
          ${Atlas.fold("clock-dir", "Why it flows that way", `<p>${direction(ch)}</p>`)}
          ${Atlas.fold("clock-pts", `Points on this channel <span class="fold-sum">${pts.length}</span>`, `<div class="chips">${pts.map((p) => `<button class="chip" data-pt="${p.id}">${esc(Atlas.code(p.id))}</button>`).join("")}</div>`)}
        </div>`;
      figs.forEach((f) => { f.highlight([c], []); f.showChannels(new Set([c])); });
    }
    function directionShort(ch) {
      if (ch.limb === "Arm") return ch.yy === "yin" ? "Chest to fingers" : "Fingers to face";
      return ch.yy === "yang" ? "Face to toes" : "Toes to chest";
    }
    function direction(ch) {
      const arms = "With the hands raised above the head, Yin channels flow up from earth toward heaven and Yang channels flow down (3.31).";
      if (ch.limb === "Arm" && ch.yy === "yin") return "Chest to fingers. " + arms;
      if (ch.limb === "Arm") return "Fingers to face. " + arms;
      if (ch.yy === "yang") return "Face to toes. " + arms;
      return "Toes to chest. " + arms;
    }
    svg.addEventListener("click", (e) => { const g = e.target.closest(".seg-path"); if (g) pick(g.dataset.ch); });
    svg.addEventListener("keydown", (e) => { const g = e.target.closest(".seg-path"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.ch); } });
    root.addEventListener("click", (e) => { const b = e.target.closest("[data-clock]"); if (b) pick(b.dataset.clock); });
    setHand(); setInterval(setHand, 60000);
    pick(nowCh());
  };

  /* ---------- Five Phases ---------- */
  const andList = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  /** An emotion's effect and the class handout's DZRRT approach to it. fn: the card's footnotes, if it keeps them. */
  Atlas.emotionFacts = function (k, fn) {
    const em = Atlas.PHASES.emotions[k], notes = fn || Atlas.footnotes();
    return `<div class="card-prose"><p>${esc(em.effect)}${notes.cite("Handbook 3.55")}</p>
      <p><b>In a session:</b> ${esc(em.tx)} Work ${esc(em.zone.charAt(0).toLowerCase() + em.zone.slice(1))}, and press ${andList(em.pts.map(Atlas.ptLink))}.${notes.cite("Pathogens and Emotions handout")}</p></div>${fn ? "" : notes.list()}`;
  };
  /** The Sheng and Ko cycles drawn small, with one phase lit and the arrows that touch it. */
  Atlas.phaseCycle = function (k) {
    const P = Atlas.PHASES, n = P.order.length, i = P.order.indexOf(k), at = {};
    P.order.forEach((x, j) => { const a = -Math.PI / 2 + (j * 2 * Math.PI) / n; at[x] = [66 + Math.cos(a) * 46, 70 + Math.sin(a) * 46]; });
    const arrow = (a, b, cls) => {
      const [x0, y0] = at[a], [x1, y1] = at[b], d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      return `<line class="pc-${cls}" x1="${(x0 + ux * 15).toFixed(1)}" y1="${(y0 + uy * 15).toFixed(1)}" x2="${(x1 - ux * 17).toFixed(1)}" y2="${(y1 - uy * 17).toFixed(1)}" marker-end="url(#pc-ah-${cls})"/>`;
    };
    const mother = P.order[(i + n - 1) % n], child = P.order[(i + 1) % n], target = P.order[(i + 2) % n];
    const e = (x) => Atlas.ELEMENTS[x];
    return `<svg class="phase-cycle" viewBox="0 -6 132 150" role="img" aria-label="${e(mother).name} nourishes ${e(k).name}, ${e(k).name} nourishes ${e(child).name}, and ${e(k).name} controls ${e(target).name}">
      <defs>${["sheng", "ko"].map((c) => `<marker id="pc-ah-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10z" class="pc-head-${c}"/></marker>`).join("")}</defs>
      ${arrow(mother, k, "sheng")}${arrow(k, child, "sheng")}${arrow(k, target, "ko")}
      ${P.order.map((x) => { const [cx, cy] = at[x], on = x === k;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="13" style="stroke:var(${e(x).color});fill:${on ? `var(${e(x).color})` : "var(--surface-2)"}" class="pc-node"/>
          <text x="${cx.toFixed(1)}" y="${(cy + (cy > 70 ? 25 : -17)).toFixed(1)}" text-anchor="middle" class="pc-label" style="fill:var(${e(x).color})">${e(x).name}</text>`; }).join("")}
    </svg>`;
  };
  /** A phase's cycles, organs, source points, emotion and personality type: shared by Five Phases and Connections. pic: the small cycle, for a card away from the big diagram. */
  Atlas.phaseFacts = function (k, { pic = true } = {}) {
    const P = Atlas.PHASES, i = P.order.indexOf(k), e = Atlas.ELEMENTS[k], org = P.organs[k], fn = Atlas.footnotes();
    const name = (x) => Atlas.ELEMENTS[x].name;
    const colored = (x) => `<span style="color:var(${Atlas.ELEMENTS[x].color})">${name(x)}</span>`;
    const chs = [org.yin, org.yang, org.yin2, org.yang2].filter(Boolean);
    const src = Object.values(Atlas.POINTS).filter((p) => chs.includes(p.ch) && p.cats.includes("source"));
    const at = (j) => P.order[(i + j) % 5];
    return `<div class="big-stat" style="color:var(${e.color})">${e.hz} ${e.name}</div>
        <p class="card-sub">One of the Five Phases</p>
        ${Atlas.testCard("ph:" + k, Atlas.glance([
          ["Zang and Fu", esc(chs.map((c) => Atlas.CHANNELS[c].name).join(" · "))],
          ["Emotion", esc(P.emotions[k].e)],
          ["Nourishes", colored(at(1)), `fed by ${name(at(4))}`],
          ["Controls", colored(at(2)), `checked by ${name(at(3))}`],
        ], pic ? Atlas.phaseCycle(k) : ""))}
        <h4 class="card-h">Working with ${esc(P.emotions[k].e.toLowerCase())}</h4>
        ${Atlas.emotionFacts(k, fn)}
        <div class="folds">
          ${Atlas.fold("ph-type", "Personality type", `<p>${esc(P.types[k])}${fn.cite("Handbook 3.94-3.95")}</p>`)}
          ${Atlas.fold("ph-channels", `Channels and source points <span class="fold-sum">${chs.join(", ")}</span>`,
            `<div class="linked">${chs.map((c) => `<span class="chip" style="color:var(${e.color})"><span class="dot"></span>${c} ${esc(Atlas.CHANNELS[c].name)} (${Atlas.CHANNELS[c].yy})</span>`).join("")}</div>
            <p class="muted" style="margin:10px 0 0">Source points: ${src.map((p) => `${Atlas.ptLink(p.id)} ${esc(p.en)}`).join(" · ")}</p>`)}
        </div>
        ${fn.list()}`;
  };

  Atlas.views.phases = function () {
    const root = $("#view-phases");
    const P = Atlas.PHASES;
    root.innerHTML = `
      <p class="view-intro">The Five Phases describe change: each phase nourishes the next around the circle (Sheng, mother to child) and restrains the one across the star (Ko, grandmother to grandchild). Click a phase to see its organs, points, emotion, and how the class handout treats that emotion with DZRRT. Be ready to draw this diagram on the exam (3.5).</p>
      <div class="two-col phases">
        <div class="panel">
          <div class="seg" id="cycle" style="margin-bottom:8px"><button data-c="both" aria-pressed="true">Both cycles</button><button data-c="sheng" aria-pressed="false">Sheng (nourish)</button><button data-c="ko" aria-pressed="false">Ko (control)</button></div>
          <svg id="phase-svg" viewBox="-200 -195 400 390" role="img" aria-label="Five Phases diagram"></svg>
        </div>
        <div class="panel" id="phase-card"></div>
      </div>
      <div class="panel" style="margin-top:16px"><h3 style="font-size:20px;margin-bottom:8px">Correspondences</h3>
        <div class="table-wrap"><table class="phase-table" id="phase-table"></table></div><div class="src" style="margin-top:6px">${esc(P.ref)}</div></div>`;
    const R = 140, pos = {};
    P.order.forEach((k, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; pos[k] = [Math.cos(a) * R, Math.sin(a) * R]; });
    const arrow = (a, b, cls, curve) => {
      const [x0, y0] = pos[a], [x1, y1] = pos[b];
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const sx = x0 + ux * 38, sy = y0 + uy * 38, ex = x1 - ux * 42, ey = y1 - uy * 42;
      const mx = (sx + ex) / 2 + (curve ? -uy * curve : 0), my = (sy + ey) / 2 + (curve ? ux * curve : 0);
      return `<path class="arrow ${cls}" data-from="${a}" data-to="${b}" d="M${sx},${sy} Q${mx},${my} ${ex},${ey}" marker-end="url(#ah-${cls})"/>`;
    };
    let h = `<defs>${["sheng", "ko"].map((c) => `<marker id="ah-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10z" fill="${c === "sheng" ? "var(--ink)" : "var(--fire)"}"/></marker>`).join("")}</defs>`;
    P.order.forEach((k, i) => { h += arrow(k, P.order[(i + 1) % 5], "sheng", 30); });
    P.order.forEach((k, i) => { h += arrow(k, P.order[(i + 2) % 5], "ko", 0); });
    P.order.forEach((k) => {
      const [x, y] = pos[k], e = Atlas.ELEMENTS[k];
      h += `<g class="phase-node" data-el="${k}" tabindex="0" role="button" aria-label="${e.name}"><circle cx="${x}" cy="${y}" r="34" fill="var(${e.color})"/>
        <text x="${x}" y="${y + 2}" text-anchor="middle" style="fill:var(--surface);font-size:24px">${e.hz}</text>
        <text x="${x}" y="${y + 18}" text-anchor="middle" style="fill:var(--surface);font-size:10px;font-family:var(--f-body);font-weight:600">${e.name}</text></g>`;
    });
    $("#phase-svg").innerHTML = h + `<style>#phase-svg .sheng{stroke:var(--ink)} #phase-svg .ko{stroke:var(--fire);stroke-dasharray:5 4}</style>`;

    function setCycle(c) {
      root.querySelectorAll("#cycle button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === c ? "true" : "false"));
      root.querySelectorAll("#phase-svg .sheng").forEach((p) => p.style.display = c === "ko" ? "none" : "");
      root.querySelectorAll("#phase-svg .ko").forEach((p) => p.style.display = c === "sheng" ? "none" : "");
    }
    $("#cycle").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setCycle(b.dataset.c); });

    function pick(k) {
      const i = P.order.indexOf(k);
      root.querySelectorAll("#phase-svg .arrow").forEach((a) => a.style.opacity = a.dataset.from === k || a.dataset.to === k ? 1 : 0.18);
      root.querySelectorAll("#phase-svg .phase-node").forEach((g) => g.style.opacity = g.dataset.el === k ? 1 : 0.75);
      $("#phase-card").innerHTML = Atlas.phaseFacts(k, { pic: false });
      const t = $("#phase-table");
      t.querySelectorAll("td").forEach((td) => td.classList.toggle("on", Number(td.dataset.i) === i));
    }
    const tbl = `<thead><tr><th></th>${P.order.map((k) => `<th style="color:var(${Atlas.ELEMENTS[k].color})">${Atlas.ELEMENTS[k].name}</th>`).join("")}</tr></thead><tbody>
      ${P.rows.map((r) => `<tr><th>${esc(r[0])}</th>${r.slice(1).map((v, i) => `<td data-i="${i}">${esc(v)}</td>`).join("")}</tr>`).join("")}
      <tr><th>Yin organ</th>${P.order.map((k, i) => `<td data-i="${i}">${[P.organs[k].yin, P.organs[k].yin2].filter(Boolean).map((c) => Atlas.CHANNELS[c].name).join(", ")}</td>`).join("")}</tr>
      <tr><th>Yang organ</th>${P.order.map((k, i) => `<td data-i="${i}">${[P.organs[k].yang, P.organs[k].yang2].filter(Boolean).map((c) => Atlas.CHANNELS[c].name).join(", ")}</td>`).join("")}</tr></tbody>`;
    $("#phase-table").innerHTML = tbl;
    const userPick = (k) => { pick(k); Atlas.setHash("ph-" + k); };
    $("#phase-svg").addEventListener("click", (e) => { const g = e.target.closest(".phase-node"); if (g) userPick(g.dataset.el); });
    $("#phase-svg").addEventListener("keydown", (e) => { const g = e.target.closest(".phase-node"); if (g && e.key === "Enter") userPick(g.dataset.el); });
    Atlas.phasesGo = (k) => { if (P.order.includes(k)) pick(k); };
    setCycle("both");
    pick("wood");
  };

  /* ---------- Depth and pain ---------- */
  Atlas.views.depth = function () {
    const root = $("#view-depth");
    const chOpts = Object.keys(Atlas.CHANNELS).filter((c) => Atlas.CHANNELS[c].limb !== "Trunk")
      .map((c) => `<option value="${c}">${c} ${esc(Atlas.CHANNELS[c].name)}</option>`).join("");
    root.innerHTML = `
      <p class="view-intro">The Meridian Theory slides compare a channel to an ocean: shallow at the hands and feet, diving deep through the elbows and knees toward the organs, then rising again where it meets the next channel on the face or chest. A point in the shallows sends ripples along the whole channel (LI 4 treats the face); a point in the depths moves a deep current (ST 36 treats digestion).</p>
      <div class="two-col depth">
        <div class="panel">
          <label class="eyebrow" for="depth-ch">Channel</label>
          <select id="depth-ch" class="search" style="margin:4px 0 10px">${chOpts}</select>
          <svg id="depth-svg" viewBox="0 0 600 300" role="img" aria-label="Depth profile of the selected channel"></svg>
          <p class="muted" style="font-size:12.5px;margin:6px 0 0">Points are placed by where they sit on the limb or trunk. Click one to open it in the Atlas.</p>
        </div>
        <div class="panel"><h3 style="font-size:20px;margin-bottom:10px">Layers of the channel system</h3><div class="layer-list" id="layers"></div>
          <div class="src" style="margin-top:8px">Handbook 3.26-3.36; Meridian Theory part 1</div></div>
      </div>
      <div class="panel" style="margin-top:16px">
        <h3 style="font-size:20px">Where there is flow, there is no pain</h3>
        <p class="muted" style="margin:4px 0 12px">Pain means Qi and Blood are not flowing, from excess (more common) or deficiency (Huang Di Nei Jing, Handbook 3.16; Types of Pain handout). Six kinds of pain, and how DZRRT approaches each:</p>
        <div class="pain-grid" id="pain"></div>
        <div class="two-col" style="margin-top:14px">
          <div class="pain-card"><h4>Deficient</h4><p style="margin:0">${esc(Atlas.PRESSURE.def)}</p></div>
          <div class="pain-card"><h4>Excess</h4><p style="margin:0">${esc(Atlas.PRESSURE.exc)}</p></div>
        </div>
        <div class="table-wrap" style="margin-top:14px"><table class="phase-table"><thead><tr><th>Yin</th><th>Yang</th><th>Yin signs</th><th>Yang signs</th></tr></thead>
          <tbody>${Atlas.EIGHT.map((r) => `<tr>${r.map((c, i) => `<td${i < 2 ? ' style="font-weight:600"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="src" style="margin-top:6px">Handbook 3.48-3.49, 3.97; Types of Pain handout</div>
      </div>`;
    const colors = ["var(--metal)", "var(--wood)", "var(--earth)", "var(--water)", "var(--fire)", "var(--extra)"];
    $("#layers").innerHTML = Atlas.LAYERS.map((l, i) => `<div class="layer-item"><i style="background:${colors[i]};opacity:${1 - i * 0.1}"></i><div><b>${esc(l.k)}</b> <span class="muted">· ${esc(l.lvl)} level · ${esc(l.ref)}</span><br>${esc(l.note)}</div></div>`).join("");
    $("#pain").innerHTML = Atlas.PAIN.map((p) => `<div class="pain-card"><h4>${esc(p.k)} pain <span class="chip">${p.col === "yin" ? "Yin column" : "Yang column"}</span></h4>
      <div><span class="k">Feels</span> ${esc(p.feel)}</div><div><span class="k">Worse</span> ${esc(p.worse)}${p.better ? ` · <span class="k">Better</span> ${esc(p.better)}` : ""}</div><div>${esc(p.tx)}</div></div>`).join("");

    function draw(c) {
      const ch = Atlas.CHANNELS[c];
      const stops = ch.limb === "Arm"
        ? (ch.yy === "yin" ? ["d", "l", "j", "p", "t"] : ["d", "l", "j", "p", "n", "h"])
        : (ch.yy === "yang" ? ["d", "l", "j", "p", "t", "n", "h"] : ["d", "l", "j", "p", "t"]);
      const X = (i) => 40 + (i / (stops.length - 1)) * 520;
      const Y = (z) => 40 + (Atlas.ZONES[z].depth / 5) * 210;
      const pts = stops.map((z, i) => [X(i), Y(z)]);
      const curve = Atlas.catmull(pts, false);
      let h = `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--water)" stop-opacity=".15"/><stop offset="1" stop-color="var(--water)" stop-opacity=".55"/></linearGradient></defs>
        <line x1="20" y1="40" x2="580" y2="40" stroke="var(--line)"/><text x="22" y="32" style="font-size:11px;fill:var(--muted)">Surface</text>
        <path d="${curve} L${X(stops.length - 1)},40 L${X(0)},40Z" fill="url(#sea)"/>
        <path d="${curve}" fill="none" stroke="${Atlas.elColor(c)}" stroke-width="2.5"/>`;
      stops.forEach((z, i) => { h += `<text x="${X(i)}" y="290" text-anchor="middle" style="font-size:10.5px;fill:var(--muted)">${esc(Atlas.ZONES[z].name.replace(" and ", " / "))}</text>`; });
      const list = Object.values(Atlas.POINTS).filter((p) => p.ch === c);
      const byZone = {};
      list.forEach((p) => { (byZone[p.z] = byZone[p.z] || []).push(p); });
      for (const z in byZone) {
        const si = stops.indexOf(z);
        if (si < 0) continue;
        const half = ((byZone[z].length - 1) / 2) * 34;
        const base = Math.min(Math.max(X(si), 24 + half), 576 - half);
        byZone[z].forEach((p, k) => {
          const x = base + k * 34 - half, y = Y(z);
          h += `<g data-dpt="${p.id}" style="cursor:pointer;color:${Atlas.pointColor(p)}"><line x1="${x}" y1="40" x2="${x}" y2="${y}" stroke="currentColor" stroke-dasharray="2 3" opacity=".5"/>
            <circle cx="${x}" cy="${y}" r="6" fill="${Atlas.isCourse(p) ? "currentColor" : "var(--surface)"}" stroke="currentColor" stroke-width="1.5"/>
            <text x="${x}" y="${y - 10}" text-anchor="middle" style="font:600 11px var(--f-mono);fill:var(--ink)">${esc(Atlas.code(p.id))}</text></g>`;
        });
      }
      h += `<text x="580" y="270" text-anchor="end" style="font-size:11px;fill:var(--muted)">Deep (organs)</text>`;
      $("#depth-svg").innerHTML = h;
    }
    $("#depth-ch").addEventListener("change", (e) => draw(e.target.value));
    $("#depth-svg").addEventListener("click", (e) => { const g = e.target.closest("[data-dpt]"); if (g) Atlas.go("atlas", g.dataset.dpt); });
    $("#depth-ch").value = "LI";
    draw("LI");
  };
})();

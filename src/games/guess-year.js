
/* =====================================================================
   📅 GUESS THE YEAR
   Three clues appear one at a time. The team talks it over and the host moves the
   dial to their year (drag it, or ←/→; hold Shift for 5 years), then reveals.
   The dial spans 30 years with randomised ends, so its position never gives the answer away.
   Points by distance: spot on 4, one year off 3, within three 2, within five 1.
   Revealing before the third clue earns a bonus point.
   Content: src/content/guess-year.js
   ===================================================================== */
const YEAR_CLUE_GAP = 9;    // seconds between clues
const YEAR_LOCK_SECS = 15;  // seconds left to decide once all three clues are showing
const YEAR_SPAN = 30;       // years from one end of the dial to the other
const YEAR_BANDS = [[5, 1, "#ffd86b"], [3, 2, "#ffb347"], [1, 3, "#ff7a59"], [0, 4, "#e23b6b"]]; // [within, points, colour]
const yearPts = (g, y) => { const d = Math.abs(g - y); for (const [w, p] of YEAR_BANDS.slice().reverse()) if (d <= w) return p; return 0; };

GAME_DEFS.year = {
  id: "year", name: "Guess the Year", icon: "📅", color: "#00a39a", isNew: true,
  desc: "Three clues, one year. Set the dial as close as you can.",
  tag: "Three clues, one year.",
  rules: ["Clues appear one at a time. Talk it over, then the host <b>sets the dial</b> to the team's year.",
          "Spot on scores 4, one year off 3, within three 2, within five 1. Reveal before the last clue for a bonus point!"],
  keys: [["Drag / ← →", "Move the dial (Shift: 5 yrs)"], ["H", "Next clue"], ["Space", "Reveal / Next"]],
  create() {
    let q, phase, shown, t, lockLeft, lastTick, guess, lo, hi, dragging = false, sweep = null;
    const CX = 300, CY = 296, R = 244;
    const ang = v => Math.PI * (1 - (v - lo) / (hi - lo));
    const pt = (v, r) => [CX + r * Math.cos(ang(v)), CY - r * Math.sin(ang(v))];
    const f = n => Math.round(n * 10) / 10;
    const arc = (a, b, r0, r1) => { // annulus slice between years a and b
      a = Math.max(lo, a); b = Math.min(hi, b); if (b <= a) return "";
      const [x0, y0] = pt(a, r1), [x1, y1] = pt(b, r1), [x2, y2] = pt(b, r0), [x3, y3] = pt(a, r0);
      return `M${f(x0)} ${f(y0)} A${r1} ${r1} 0 0 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${r0} ${r0} 0 0 0 ${f(x3)} ${f(y3)} Z`;
    };
    const needle = (v, cls) => { const [x, y] = pt(v, R - 30); return `<g class="ydn ${cls}"><line x1="${CX}" y1="${CY}" x2="${f(x)}" y2="${f(y)}"/><circle cx="${f(x)}" cy="${f(y)}" r="11"/></g>`; };
    const dial = (real) => {
      let s = `<path class="yface" d="${arc(lo, hi, 70, R)}"/>`;
      if (real != null) YEAR_BANDS.forEach(([w, , col]) => s += `<path class="yband" fill="${col}" d="${arc(real - w - .5, real + w + .5, 70, R)}"/>`);
      for (let v = lo; v <= hi; v++) {
        const big = v % 5 === 0, [x0, y0] = pt(v, R), [x1, y1] = pt(v, R - (big ? 22 : 11));
        s += `<line class="ytk ${big ? "big" : ""}" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`;
        if (big || v === lo || v === hi) { const [lx, ly] = pt(v, R + 26); s += `<text class="ytl5 ${v === lo || v === hi ? "end" : ""}" x="${f(lx)}" y="${f(ly)}" text-anchor="middle" dominant-baseline="central">${v}</text>`; }
      }
      s += needle(guess, "guess");
      if (real != null) s += `<g id="yreal">${needle(sweep != null ? sweep : real, "real")}</g>`;
      return s + `<circle class="yhub" cx="${CX}" cy="${CY}" r="16"/>`;
    };
    const draw = (real) => {
      const svg = $("#ydial"); if (!svg) return;
      svg.innerHTML = dial(real);
      $("#yval").textContent = guess;
    };
    const renderClues = () => {
      $("#yclues").innerHTML = q.c.map((c, i) => i < shown
        ? `<div class="yclue" style="animation:pop .4s"><span class="yn">${i + 1}</span><span>${esc(c)}</span></div>`
        : `<div class="yclue locked"><span class="yn">${i + 1}</span><span>🔒 Clue ${i + 1}</span></div>`).join("");
    };
    const status = () => {
      const el = $("#ynext"); if (!el) return;
      if (phase !== "clues") { el.textContent = ""; return; }
      el.textContent = shown < 3 ? `💡 Next clue in ${Math.max(0, Math.ceil(shown * YEAR_CLUE_GAP - t))}s · reveal now for +1 bonus` : `⏳ Revealing in ${Math.ceil(lockLeft)}s`;
      el.classList.toggle("soon", shown >= 3 && lockLeft <= 5);
    };
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "clues"
        ? `${shown < 3 ? `<button class="btn" data-y="clue">💡 Next clue <kbd>H</kbd></button>` : ""}<button class="btn primary big" data-y="reveal">👀 Reveal <kbd>Space</kbd></button>`
        : `<button class="btn primary big" data-y="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-y]", c).forEach(b => b.onclick = () => act(b.dataset.y));
    };
    const nextClue = () => { if (phase !== "clues" || shown >= 3) return; shown++; t = Math.max(t, (shown - 1) * YEAR_CLUE_GAP); Sound.click(); renderClues(); controls(); status(); };
    const setGuess = (v) => { v = clamp(Math.round(v), lo, hi); if (v !== guess) { guess = v; Sound.tick(); draw(); } };
    const fromPointer = (e) => {
      const svg = $("#ydial"), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const s = p.matrixTransform(svg.getScreenCTM().inverse());
      let a = Math.atan2(CY - s.y, s.x - CX); if (a < 0) a = s.x < CX ? Math.PI : 0;
      setGuess(lo + (1 - a / Math.PI) * (hi - lo));
    };
    const reveal = () => {
      if (phase !== "clues") return;
      phase = "revealed"; App.stageEl.classList.add("yrevealed");
      const bonus = shown < 3 ? 1 : 0, base = yearPts(guess, q.y), pts = base ? base + bonus : 0;
      if (shown < 3) { shown = 3; renderClues(); }
      App.result(pts > 0, pts || 1);
      pts ? Sound.good() : Sound.bad();
      const diff = Math.abs(guess - q.y);
      const verdict = diff === 0 ? "🎯 Bullseye!" : `${diff} year${diff > 1 ? "s" : ""} ${guess < q.y ? "too early" : "too late"}`;
      $("#yres").innerHTML = `<div class="yreveal"><div class="yhead"><div class="answer">${q.y}</div>
        <div class="msg ${pts ? "good" : "bad"}">${verdict}${pts ? ` · +${pts}${bonus ? " (incl. early bonus)" : ""}` : " · no points"}</div></div>
        <div class="why">💡 ${esc(q.f)}</div></div>`;
      // the answer needle sweeps in from the team's guess
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && diff) {
        let k = 0; const steps = 22, from = guess;
        const tick = () => { if (phase !== "revealed" || !$("#ydial")) return; k++; sweep = from + (q.y - from) * (1 - Math.pow(1 - k / steps, 3)); draw(q.y); if (k < steps) setTimeout(tick, 40); else sweep = null; };
        tick();
      } else draw(q.y);
      App.setStatus(pts ? `<span class="ptsbadge">+${pts}</span>` : "");
      status(); controls();
    };
    const act = (a) => {
      if (a === "clue") nextClue();
      else if (a === "reveal" && phase === "clues") reveal();
      else if (a === "next" && phase === "revealed") App.nextRound();
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="cat" id="ycat">📅 Guess the year</div><div class="yclues" id="yclues"></div>
          <div class="ydialWrap"><svg id="ydial" class="ydial" viewBox="0 6 600 304" role="slider" aria-label="Year dial"></svg>
            <div class="yvalBox"><div class="ylbl">Team's guess</div><div class="yval" id="yval"></div></div></div>
          <div class="ynext" id="ynext"></div><div id="yres" class="yres"></div>`;
        const svg = $("#ydial");
        svg.addEventListener("pointerdown", e => { if (phase !== "clues") return; dragging = true; svg.setPointerCapture(e.pointerId); fromPointer(e); });
        svg.addEventListener("pointermove", e => { if (dragging && phase === "clues") fromPointer(e); });
        const up = () => { dragging = false; }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
      },
      round() {
        q = App.deck("year", xmasPick(GUESS_YEAR, XMAS_GUESS_YEAR), x => x.y + x.c[0]).next();
        // a 30-year dial with the answer somewhere between 4 years from either end, never past this year
        const top = new Date().getFullYear();
        lo = clamp(q.y - YEAR_SPAN + 4 + Math.floor(Math.random() * (YEAR_SPAN - 7)), 1960, top - YEAR_SPAN); hi = lo + YEAR_SPAN;
        guess = lo + YEAR_SPAN / 2; sweep = null;
        phase = "clues"; shown = 1; t = 0; lockLeft = YEAR_LOCK_SECS; lastTick = 99;
        App.stageEl.classList.remove("yrevealed"); $("#yres").innerHTML = ""; renderClues(); draw(); status(); controls();
        Host.set({ game: "Guess the Year", answer: String(q.y), detail: q.c.join(" · ") + " — " + q.f });
        App.setStatus(`<span class="ptsbadge">Up to 5 pts</span>`);
      },
      frame(dt) {
        if (phase !== "clues") return;
        t += dt / 1000;
        if (shown < 3 && t >= shown * YEAR_CLUE_GAP) nextClue();
        else if (shown >= 3) {
          lockLeft -= dt / 1000;
          const s = Math.ceil(lockLeft); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
          if (lockLeft <= 0) { App.toast("⏰ Time! Revealing the team's guess"); reveal(); }
        }
        status();
      },
      onArrow(d, big) { if (phase !== "clues") return false; setGuess(guess + d * (big ? 5 : 1)); return true; },
      onSpace() { act(phase === "clues" ? "reveal" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { nextClue(); },
      onKey(k) {
        if (k === "enter") { act(phase === "clues" ? "reveal" : "next"); return true; }
        if (k === "r") { act("reveal"); return true; }
        return false;
      },
      pickingNumbers: () => false,
      destroy() { phase = "done"; },
    };
  },
};

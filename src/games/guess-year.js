
/* =====================================================================
   📅 GUESS THE YEAR
   Three clues appear one at a time. The team calls out a year; the host types it
   (four digits, or two like "07") and presses Enter to lock it in.
   Closer guesses score more; locking in before the last clue earns a bonus.
   Content: src/content/guess-year.js
   ===================================================================== */
const YEAR_CLUE_GAP = 9;    // seconds between clues
const YEAR_LOCK_SECS = 12;  // seconds to lock in once all three clues are showing
const yearPts = (g, y, decade) => {
  if (decade) return Math.floor(g / 10) === Math.floor(y / 10) ? 2 : 0;
  const d = Math.abs(g - y); return d === 0 ? 3 : d === 1 ? 2 : d <= 3 ? 1 : 0;
};

GAME_DEFS.year = {
  id: "year", name: "Guess the Year", icon: "📅", color: "#00a39a", isNew: true,
  desc: "Three clues, one year. How close can the team get?",
  tag: "Three clues, one year.",
  rules: ["Clues appear one at a time. <b>Call out the year</b> they all happened.",
          "Spot on scores 3, one year off scores 2, within three scores 1. Lock in early for a bonus point!"],
  keys: [["0–9", "Type the year"], ["Enter", "Lock in"], ["H", "Next clue"], ["Space", "Next clue / Next"], ["R", "Reveal"]],
  create() {
    let q, phase, shown, t, lockLeft, digits, lastTick, guess, decade, n = 0;
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "clues"
        ? `${shown < 3 ? `<button class="btn" data-y="clue">💡 Next clue <kbd>H</kbd></button>` : ""}<button class="btn primary big" data-y="lock" ${fullGuess() ? "" : "disabled"}>🔒 Lock in <kbd>Enter</kbd></button><button class="btn" data-y="reveal">👀 Reveal <kbd>R</kbd></button>`
        : `<button class="btn primary big" data-y="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-y]", c).forEach(b => b.onclick = () => act(b.dataset.y));
    };
    const fullGuess = () => {
      if (digits.length === 4) return +digits;
      if (digits.length === 2) { const v = +digits; return v >= 30 ? 1900 + v : 2000 + v; }
      return null;
    };
    const renderGuess = () => {
      const el = $("#yguess"); if (!el) return;
      const full = fullGuess(), show = digits.length === 2 && full ? String(full) : digits;
      el.innerHTML = Array.from({ length: 4 }, (_, i) => `<span class="ydig ${show[i] ? "on" : ""}">${show[i] || ""}</span>`).join("");
      el.classList.toggle("ready", !!full);
      const lock = $("[data-y=lock]"); if (lock) lock.disabled = !full;
    };
    const renderClues = () => {
      $("#yclues").innerHTML = q.c.map((c, i) => i < shown
        ? `<div class="yclue" style="animation:pop .4s"><span class="yn">${i + 1}</span><span>${esc(c)}</span></div>`
        : `<div class="yclue locked"><span class="yn">${i + 1}</span><span>🔒 Clue ${i + 1}</span></div>`).join("");
    };
    const status = () => {
      const el = $("#ynext"); if (!el) return;
      if (phase !== "clues") { el.textContent = ""; return; }
      el.textContent = shown < 3 ? `💡 Next clue in ${Math.max(0, Math.ceil(shown * YEAR_CLUE_GAP - t))}s · lock in now for +1 bonus` : `🔒 Lock in within ${Math.ceil(lockLeft)}s`;
      el.classList.toggle("soon", shown >= 3 && lockLeft <= 5);
    };
    const nextClue = () => { if (phase !== "clues" || shown >= 3) return; shown++; t = Math.max(t, (shown - 1) * YEAR_CLUE_GAP); Sound.click(); renderClues(); controls(); renderGuess(); status(); };
    const reveal = (g) => {
      if (phase !== "clues") return;
      phase = "revealed"; guess = g; App.stageEl.classList.add("yrevealed");
      const bonus = g != null && shown < 3 ? 1 : 0, base = g != null ? yearPts(g, q.y, decade) : 0, pts = base ? base + bonus : 0;
      if (shown < 3) { shown = 3; renderClues(); }
      App.result(pts > 0, pts || 1);
      pts ? Sound.good() : Sound.bad();
      const lo = Math.min(1980, q.y - 4, g || 9999) , hi = Math.max(2026, q.y + 4, g || 0);
      const pos = v => ((v - lo) / (hi - lo)) * 100;
      const ticks = []; for (let d = Math.ceil(lo / 10) * 10; d <= hi; d += 10) if (g == null || Math.abs(d - g) > (hi - lo) * .06) ticks.push(d); // keep decade labels clear of the guess label
      const diff = g != null ? Math.abs(g - q.y) : null;
      const verdict = g == null ? "No guess locked in" : decade ? (base ? "✅ Right decade!" : "❌ Wrong decade") : diff === 0 ? "🎯 Bullseye!" : `${diff} year${diff > 1 ? "s" : ""} ${g < q.y ? "too early" : "too late"}`;
      $("#yres").innerHTML = `<div class="yreveal"><div class="yhead"><div class="answer" id="ybig">${g || q.y}</div>
        <div class="msg ${pts ? "good" : "bad"}">${verdict}${pts ? ` · +${pts}${bonus ? " (incl. early bonus)" : ""}` : ""}</div></div>
        <div class="ytl"><div class="ytrack">${ticks.map(d => `<span class="ytick" style="left:${pos(d)}%">${d}</span>`).join("")}
          ${g != null ? `<span class="ymark guess" style="left:${pos(g)}%" title="Your guess">▼<b>${g}</b></span>` : ""}
          <span class="ymark real" style="left:${pos(q.y)}%">▲<b>${q.y}</b></span></div></div>
        <div class="why">💡 ${esc(q.f)}</div></div>`;
      // count the big number from the guess to the real year
      const big = $("#ybig"), from = g || q.y; let k = 0; const steps = 16;
      if (from !== q.y && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const tick = () => { if (!big.isConnected) return; k++; big.textContent = Math.round(from + (q.y - from) * (1 - Math.pow(1 - k / steps, 3))); if (k < steps) setTimeout(tick, 55); };
        tick();
      } else big.textContent = q.y;
      App.setStatus(pts ? `<span class="ptsbadge">+${pts}</span>` : "");
      status(); controls();
    };
    const act = (a) => {
      if (a === "clue") nextClue();
      else if (a === "lock" && phase === "clues") { const g = fullGuess(); if (g) reveal(g); else App.toast("Type a year first (e.g. 2007 or 07)"); }
      else if (a === "reveal" && phase === "clues") reveal(fullGuess());
      else if (a === "next" && phase === "revealed") App.nextRound();
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="cat" id="ycat"></div><div class="yclues" id="yclues"></div>
          <div class="yrow"><div class="ylbl">Team's guess</div><div class="yguess" id="yguess"></div><div class="ynext" id="ynext"></div></div>
          <div id="yres" class="yres"></div>`;
      },
      round() {
        decade = n === 0 && isLongSession(); n++;
        q = App.deck("year", xmasPick(GUESS_YEAR, XMAS_GUESS_YEAR), x => x.y + x.c[0]).next();
        phase = "clues"; shown = 1; t = 0; lockLeft = YEAR_LOCK_SECS; digits = ""; lastTick = 99; guess = null;
        $("#ycat").textContent = decade ? "🔥 Warm-up: just get the decade" : `📅 Guess the year`;
        App.stageEl.classList.remove("yrevealed"); $("#yres").innerHTML = ""; renderClues(); renderGuess(); status(); controls();
        Host.set({ game: "Guess the Year", answer: String(q.y), detail: q.c.join(" · ") + " — " + q.f });
        App.setStatus(`<span class="ptsbadge">Up to ${decade ? 3 : 4} pts</span>`);
      },
      frame(dt) {
        if (phase !== "clues") return;
        t += dt / 1000;
        if (shown < 3 && t >= shown * YEAR_CLUE_GAP) nextClue();
        else if (shown >= 3) {
          lockLeft -= dt / 1000;
          const s = Math.ceil(lockLeft); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
          if (lockLeft <= 0) reveal(fullGuess());
        }
        status();
      },
      onSpace() { if (phase === "clues") { if (fullGuess()) act("lock"); else if (shown < 3) nextClue(); } else act("next"); },
      onSkip() { App.nextRound(true); },
      onHint() { nextClue(); },
      onKey(k) {
        if (phase === "clues" && /^[0-9]$/.test(k)) { if (digits.length >= 4) digits = ""; digits += k; Sound.click(); renderGuess(); return true; }
        if (phase === "clues" && (k === "backspace" || k === "delete")) { digits = digits.slice(0, -1); renderGuess(); return true; }
        if (k === "enter") { act(phase === "clues" ? "lock" : "next"); return true; }
        if (k === "r") { act("reveal"); return true; }
        return false;
      },
      pickingNumbers: () => phase === "clues",
      destroy() {},
    };
  },
};

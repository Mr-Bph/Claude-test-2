
/* =====================================================================
   ✋ NAME FIVE
   A category appears; the host presses Space to start the clock and taps +1 (Y)
   for every good answer the team shouts out. Content: src/content/name-five.js
   Round types (repeating): plain "Name 5", letter rounds "Name 3 starting with B",
   and in 5-minute sessions a "Name 8" finale every sixth round.
   ===================================================================== */
const FIVE_SECS = 20;        // seconds for a Name 5 or a letter round
const FIVE_EIGHT_SECS = 30;  // seconds for a Name 8 round
const fiveLetters = x => {   // letters that at least 3 of the examples start with
  const n = {}; x.a.forEach(a => { const l = a[0].toUpperCase(); if (/[A-Z]/.test(l)) n[l] = (n[l] || 0) + 1; });
  return Object.keys(n).filter(l => n[l] >= 3);
};
const isLongSession = () => { const s = App.session; return !!s && s.games.length === 1 && (s.untimed || s.cfg.total >= 270); };

GAME_DEFS.five = {
  id: "five", name: "Name Five", icon: "✋", color: "#ff7a1a", isNew: true,
  desc: "A category and a ticking clock. Shout out five before time's up!",
  tag: "Shout out five, fast.",
  rules: ["A category appears. When the clock starts, <b>shout out five things</b> that fit.",
          "Some rounds add a letter: <b>name three starting with it</b>. The host counts every good answer."],
  keys: [["Space", "Start, then +1"], ["Y", "+1 answer"], ["N", "Undo"], ["R", "Stop"], ["L", "Swap letter"]],
  create() {
    let q, letter, target, secs, remain, count, phase, lastTick, n = 0;
    const pts = () => target >= 8 ? 3 : 2;
    const title = () => letter ? `Name ${target} starting with` : `Name ${target}`;
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "ready"
        ? `${letter ? `<button class="btn" data-f="swap">🔀 Swap letter <kbd>L</kbd></button>` : ""}<button class="btn primary big" data-f="go">⏱️ Start the clock <kbd>Space</kbd></button>`
        : phase === "go"
        ? `<button class="btn" data-f="undo">↩️ Undo <kbd>N</kbd></button><button class="btn good big" data-f="plus">✅ +1 <kbd>Y</kbd></button><button class="btn" data-f="stop">✋ Stop <kbd>R</kbd></button>`
        : `<button class="btn primary big" data-f="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-f]", c).forEach(b => b.onclick = () => act(b.dataset.f));
    };
    const slots = () => {
      const el = $("#fslots"); if (!el) return;
      el.innerHTML = Array.from({ length: target }, (_, i) => `<div class="fslot ${i < count ? "on" : ""}">${i < count ? "✓" : i + 1}</div>`).join("");
      el.classList.toggle("eight", target > 5);
    };
    const bar = () => {
      const b = $("#fbar"); if (!b) return;
      b.style.visibility = phase === "go" ? "visible" : "hidden";
      b.querySelector("i").style.width = clamp(remain / secs, 0, 1) * 100 + "%";
      b.classList.toggle("low", remain <= 5);
      $("#fsec").textContent = phase === "go" ? Math.ceil(remain) + "s" : phase === "ready" ? secs + "s" : "";
    };
    const examples = () => {
      const list = letter ? q.a.filter(a => a[0].toUpperCase() === letter) : q.a;
      return shuffle(list.slice()).slice(0, letter ? 8 : 10);
    };
    const finish = (why) => {
      if (phase !== "go") return;
      phase = "done"; const ok = count >= target;
      ok ? Sound.good() : why === "time" ? Sound.buzzer() : Sound.chime();
      App.result(ok, pts());
      $("#fmsg").innerHTML = ok ? `<div class="msg good">🎉 ${target} in ${Math.round(secs - remain)} seconds! +${pts()}</div>`
        : `<div class="msg ${why === "time" ? "bad" : ""}">${why === "time" ? "⏰ Time! " : ""}${count} of ${target}. So close!</div>`;
      $("#fans").innerHTML = `<div class="note fsome">Some we thought of:</div><div class="fchips">${examples().map((a, i) => `<span class="fchip" style="animation-delay:${i * .06}s">${esc(a)}</span>`).join("")}</div>`;
      App.setStatus(ok ? `<span class="ptsbadge">+${pts()}</span>` : "");
      bar(); controls();
    };
    const act = (a) => {
      if (a === "go" && phase === "ready") { phase = "go"; remain = secs; lastTick = 99; Sound.whoosh(); bar(); controls(); }
      else if (a === "plus" && phase === "go") {
        count++; Sound.click(); slots();
        const s = $$(".fslot")[count - 1]; if (s) { s.style.animation = "none"; void s.offsetWidth; s.style.animation = ""; }
        if (count >= target) finish("full");
      }
      else if (a === "undo" && phase === "go" && count > 0) { count--; Sound.click(); slots(); }
      else if (a === "stop" && phase === "go") finish("stop");
      else if (a === "swap" && phase === "ready" && letter) {
        const others = fiveLetters(q).filter(l => l !== letter);
        if (others.length) { letter = rand(others); render(); Sound.click(); } else App.toast("No other letters for this one");
      }
      else if (a === "next" && phase === "done") App.nextRound();
    };
    const render = () => {
      $("#fcat").textContent = letter ? `🔤 Letter round` : target > 5 ? "🔥 Name 8 finale" : "✋ Name 5";
      $("#fq").innerHTML = `<span class="fhead">${title()}${letter ? ` <span class="fletter">${letter}</span>` : ""}</span><span class="ftopic"><span class="emoji">${q.e}</span> ${esc(q.c)}</span>`;
      const qa = $("#fq"); qa.style.animation = "none"; void qa.offsetWidth; qa.style.animation = "";
      slots(); bar();
      Host.set({ game: "Name Five", answer: `${title()}${letter ? " " + letter : ""}: ${q.c}`, detail: "Ideas: " + examples().join(", ") });
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="cat" id="fcat"></div><div class="fq" id="fq"></div><div class="fslots" id="fslots"></div>
          <div style="display:flex;align-items:center;gap:1rem"><div class="roundbar" id="fbar"><i></i></div><b id="fsec" style="font-size:1.8rem;min-width:3rem"></b></div>
          <div id="fmsg" class="fmsg"></div><div id="fans" class="fans"></div>`;
      },
      round() {
        const seq = isLongSession() ? ["p", "l", "p", "l", "p", "8"] : ["p", "p", "l", "p", "l"];
        const type = seq[n++ % seq.length];
        const deck = App.deck("five", xmasPick(NAME_FIVE, XMAS_NAME_FIVE), x => x.c);
        q = type === "l" ? deck.next(x => fiveLetters(x).length > 0) : null;
        letter = q ? rand(fiveLetters(q)) : null;
        if (!q) q = deck.next();
        target = letter ? 3 : type === "8" ? 8 : 5; secs = type === "8" ? FIVE_EIGHT_SECS : FIVE_SECS;
        count = 0; phase = "ready"; remain = secs; lastTick = 99;
        $("#fmsg").innerHTML = ""; $("#fans").innerHTML = "";
        render(); controls();
        App.setStatus(`<span class="ptsbadge">Worth ${pts()} pts</span>`);
      },
      frame(dt) {
        if (phase !== "go") return;
        remain -= dt / 1000;
        const s = Math.ceil(remain); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
        if (remain <= 0) { remain = 0; finish("time"); }
        bar();
      },
      onSpace() { act(phase === "ready" ? "go" : phase === "go" ? "plus" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { if (phase === "ready" && letter) act("swap"); },
      onKey(k) {
        if (k === "y" || k === "enter" || k === "+" || k === "=") { act(phase === "ready" && k === "enter" ? "go" : "plus"); return true; }
        if (k === "n" || k === "backspace" || k === "-") { act("undo"); return true; }
        if (k === "r") { act("stop"); return true; }
        if (k === "l") { act("swap"); return true; }
        return false;
      },
      pickingNumbers: () => false,
      destroy() {},
    };
  },
};

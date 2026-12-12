
/* =====================================================================
   🥇 TOP FIVE
   A real top-5 list is hidden on the board. The team calls out answers; the host clicks
   the matching tile (or presses 1–5) to flip it, and presses X for a wrong answer.
   #1 is worth 5 points down to #5 worth 1. Three wrong answers and the round ends:
   the team keeps what it flipped. The rest are shown at the reveal.
   Content: src/content/top-five.js
   ===================================================================== */
const TOP5_SECS = 60;       // time limit per board
const TOP5_STRIKES = 3;
const top5Pts = i => 5 - i; // rank 0 (#1) = 5 points … rank 4 (#5) = 1

GAME_DEFS.five = {
  id: "five", name: "Top Five", icon: "🥇", color: "#ff7a1a", isNew: true,
  desc: "Guess the real top 5. The #1 answer is worth the most.",
  tag: "Guess the real top 5.",
  rules: ["A real top 5 is hidden on the board. <b>Call out answers</b>: the host flips any that are on it.",
          "#1 is worth 5 points, #5 is worth 1. Three wrong answers and the round is over: you keep what you flipped."],
  keys: [["Click / 1–5", "Flip a tile"], ["X", "Wrong answer"], ["Space", "Reveal / Next"]],
  create() {
    let q, phase, found, strikes, remain, lastTick, pts;
    const board = () => {
      $("#t5board").innerHTML = q.a.map((a, i) => {
        const open = found.has(i) || phase === "done", got = found.has(i);
        return `<button class="t5tile ${open ? "open" : ""} ${got ? "got" : open ? "missed" : ""}" data-i="${i}">
          <span class="t5rank">${i + 1}</span><span class="t5ans">${open ? esc(a) : ""}</span><span class="t5pts">${open ? (got ? "+" : "") + top5Pts(i) : `${top5Pts(i)} pt${i < 4 ? "s" : ""}`}</span></button>`;
      }).join("");
      $$(".t5tile", $("#t5board")).forEach(b => b.onclick = () => flip(+b.dataset.i));
      $("#t5x").innerHTML = Array.from({ length: TOP5_STRIKES }, (_, i) => `<span class="t5strike ${i < strikes ? "on" : ""}">✖</span>`).join("");
      $("#t5score").textContent = pts;
    };
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "play"
        ? `<span class="note shint">👆 Click a tile when someone says it</span><button class="btn" data-t="x">✖ Wrong answer <kbd>X</kbd></button><button class="btn primary big" data-t="reveal">👀 Reveal <kbd>Space</kbd></button>`
        : `<button class="btn primary big" data-t="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-t]", c).forEach(b => b.onclick = () => act(b.dataset.t));
    };
    const bar = () => {
      const b = $("#t5bar"); if (!b) return;
      b.parentElement.style.display = phase === "play" ? "" : "none"; // the result message takes its place
      b.querySelector("i").style.width = clamp(remain / TOP5_SECS, 0, 1) * 100 + "%"; b.classList.toggle("low", remain <= 10);
      $("#t5sec").textContent = phase === "play" ? Math.ceil(remain) + "s" : "";
    };
    const hostList = () => Host.set({ game: "Top Five", answer: q.a.map((a, i) => `${found.has(i) ? "✅" : `${i + 1}.`} ${a}`).join("  ·  "), detail: `Top 5: ${q.c} (${q.s})` });
    const flip = (i) => {
      if (phase !== "play" || found.has(i) || !q.a[i]) return;
      found.add(i); pts += top5Pts(i); Sound.good(); board(); hostList();
      const t = $$(".t5tile")[i]; if (t) { t.classList.add("pop"); }
      if (found.size === q.a.length) { App.toast("🎉 Clean sweep!"); finish("all"); }
    };
    const strike = () => {
      if (phase !== "play") return;
      strikes++; Sound.buzzer(); board();
      const x = $("#t5x"); x.classList.remove("shake"); void x.offsetWidth; x.classList.add("shake");
      if (strikes >= TOP5_STRIKES) finish("strikes");
    };
    const finish = (why) => {
      if (phase !== "play") return;
      phase = "done"; board(); bar(); controls();
      App.result(pts > 0, pts || 1);
      if (why !== "all") Sound.chime();
      const lead = why === "all" ? "🎉 All five!" : why === "strikes" ? "✖✖✖ Three strikes!" : why === "time" ? "⏰ Time's up!" : "👀 Revealed!";
      $("#t5msg").innerHTML = `<div class="msg ${pts ? "good" : ""}">${lead} ${pts ? `You keep <b>${pts}</b> point${pts > 1 ? "s" : ""}.` : "No points this time."}</div>`;
      App.setStatus(pts ? `<span class="ptsbadge">+${pts}</span>` : "");
    };
    const act = (a) => {
      if (a === "x") strike();
      else if (a === "reveal") finish("reveal");
      else if (a === "next" && phase === "done") App.nextRound();
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="t5">
          <div class="t5head"><span class="emoji t5e" id="t5e"></span><div><div class="t5kick">Top 5</div><div class="t5topic" id="t5topic"></div><div class="t5src" id="t5src"></div></div></div>
          <div class="t5mid"><div class="t5board" id="t5board"></div>
            <div class="t5side"><div class="t5scorebox"><div class="ylbl">Points</div><div class="t5score" id="t5score">0</div></div><div class="t5x" id="t5x"></div></div></div>
          <div class="t5timer"><div class="roundbar" id="t5bar" style="width:22rem;margin:0"><i></i></div><b id="t5sec"></b></div>
          <div id="t5msg" class="t5msg"></div></div>`;
      },
      round() {
        q = App.deck("five", TOP_FIVE, x => x.c).next();
        phase = "play"; found = new Set(); strikes = 0; remain = TOP5_SECS; lastTick = 99; pts = 0;
        $("#t5e").textContent = q.e; $("#t5topic").textContent = q.c; $("#t5src").textContent = `📊 ${q.s}`; $("#t5msg").innerHTML = "";
        const h = $(".t5head"); h.style.animation = "none"; void h.offsetWidth; h.style.animation = "";
        board(); bar(); controls(); hostList();
        App.setStatus(`<span class="ptsbadge">Up to 15 pts</span>`);
      },
      frame(dt) {
        if (phase !== "play") return;
        remain -= dt / 1000;
        const s = Math.ceil(remain); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
        if (remain <= 0) { remain = 0; finish("time"); }
        bar();
      },
      onSpace() { act(phase === "play" ? "reveal" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() {},
      onKey(k) {
        if (phase === "play" && /^[1-5]$/.test(k)) { flip(+k - 1); return true; }
        if (k === "x" || k === "backspace") { strike(); return true; }
        if (k === "r") { act("reveal"); return true; }
        if (k === "enter") { this.onSpace(); return true; }
        return false;
      },
      pickingNumbers: () => phase === "play",
      destroy() { phase = "gone"; },
    };
  },
};

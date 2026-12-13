
/* =====================================================================
   ENGINE: you shouldn't need to edit below here to add content.
   ===================================================================== */
const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rand = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const firstLetters = a => a.replace(/[^\p{L}\p{N}' ]/gu, " ").split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase()).join(" ");
// word blanks as HTML: one group per word with a clear gap between words, e.g. "_ _ _ _ _ _   _ _ _ _ _ _ _" (6, 7)
const blanksHTML = a => { const ws = a.split(/\s+/).filter(Boolean);
  return `<span class="blanks">${ws.map(w => `<span class="bw">${esc(w.replace(/[\p{L}\p{N}]/gu, "_").split("").join(" "))}</span>`).join("")}</span>` +
    (ws.length > 1 ? `<span class="bwn">${ws.length} words (${ws.map(w => w.replace(/[^\p{L}\p{N}]/gu, "").length).join(", ")})</span>` : ""); };

/* ---------- safe storage: the app works fine without it ---------- */
const Store = {
  get(k, def) { try { const v = window.localStorage.getItem("tcg." + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { window.localStorage.setItem("tcg." + k, JSON.stringify(v)); } catch (e) { /* storage unavailable: ignore */ } },
};

const DEFAULTS = { dark: false, mute: false, legend: true, legendPin: false, decoderTimer: 30, drawSpeed: "normal", stepAuto: 0, zoomPics: "photos", xmas: false, xmasMix: false, snow: true, celebFeatSecs: 20, celebChallenge: 10,
  minutes: 3, customMin: 7, scoring: "group", teams: "Team Koala, Team Wombat", mode: "single", mix: ["zoom", "decoder"] };
const S = Object.assign({}, DEFAULTS, Store.get("settings", {}));
const saveSettings = () => Store.set("settings", S);

/* ---------- sound (Web Audio, generated, no files) ---------- */
const Sound = {
  ctx: null,
  init() {
    try { if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); } catch (e) {}
  },
  tone(f, dur, type = "sine", vol = .12, when = 0, slide) {
    if (S.mute || !this.ctx) return;
    try {
      const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + .05);
    } catch (e) {}
  },
  tick() { this.tone(1200, .045, "square", .035); },
  click() { this.tone(520, .05, "triangle", .06); },
  jingle() { for (let i = 0; i < 7; i++) { const f = 2300 + Math.random() * 900; this.tone(f, .18, "triangle", .045, i * .045); this.tone(f * 1.5, .12, "sine", .025, i * .045 + .01); } },
  chime() { if (S.xmas) { this.jingle(); [1047, 1319, 1568].forEach((f, i) => this.tone(f, .5, "sine", .06, .12 + i * .09)); return; }
    [784, 988, 1319].forEach((f, i) => this.tone(f, .55, "sine", .1, i * .09)); },
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .3, "triangle", .09, i * .07)); if (S.xmas) this.jingle(); },
  bad() { this.tone(260, .25, "sawtooth", .05, 0, 180); this.tone(180, .35, "sawtooth", .05, .15, 120); },
  buzzer() { this.tone(130, 1.0, "square", .07); this.tone(138, 1.0, "sawtooth", .05); },
  whoosh() { this.tone(300, .3, "sine", .05, 0, 900); },
  freeze() { this.tone(880, .12, "square", .05); this.tone(660, .15, "square", .05, .1); },
};

/* ---------- no-repeat decks (per session + recent history across sessions) ---------- */
/* No-repeat history, kept in this browser's local storage (works fine without it).
   Every item shown is remembered, most recent last. New items are always picked first, at random.
   Once everything has been seen, a random pick from the least recently seen quarter is used,
   so repeats are as far apart as possible and never come back in the same order. */
const HISTORY_CAP = 600; // per game; far more than any pool, so nothing is forgotten early
const History = {
  data: Store.get("history", {}),
  list(g) { return this.data[g] || []; },
  add(g, key) {
    const a = this.data[g] || (this.data[g] = []); const i = a.indexOf(key); if (i >= 0) a.splice(i, 1); a.push(key);
    while (a.length > HISTORY_CAP) a.shift(); Store.set("history", this.data);
  },
  seen(g, keys) { const h = new Set(this.list(g)); return keys.filter(k => h.has(k)).length; },
  reset() { this.data = {}; Store.set("history", {}); },
};
class Deck {
  constructor(gid, items, keyFn) { this.gid = gid; this.items = items; this.key = keyFn; this.used = new Set(); }
  left(filter) { return this.items.filter(it => !this.used.has(this.key(it)) && (!filter || filter(it))).length; }
  fresh() { const h = new Set(History.list(this.gid)); return this.items.filter(it => !h.has(this.key(it)) && !this.used.has(this.key(it))).length; }
  next(filter, prefer) {
    let avail = this.items.filter(it => !this.used.has(this.key(it)) && (!filter || filter(it)));
    if (!avail.length) { if (filter) return null; this.used.clear(); App.toast("🔄 Seen them all! Reshuffling"); avail = this.items.slice(); }
    const hist = History.list(this.gid), rank = new Map(hist.map((k, i) => [k, i]));
    const byPref = (list) => { if (!prefer) return list; const p = list.filter(prefer); return p.length ? p : list; };
    let pool = avail.filter(it => !rank.has(this.key(it)));       // never seen in this browser
    if (pool.length) pool = byPref(pool);
    else {                                                          // all seen: least recently seen quarter
      avail.sort((x, y) => rank.get(this.key(x)) - rank.get(this.key(y)));
      pool = byPref(avail.slice(0, Math.max(1, Math.ceil(avail.length / 4))));
    }
    const pick = rand(pool);
    this.used.add(this.key(pick)); History.add(this.gid, this.key(pick));
    return pick;
  }
}

/* ---------- Christmas mode: which content each game uses ---------- */
const xmasPick = (reg, xm) => !S.xmas ? reg : S.xmasMix ? reg.concat(xm) : xm;
const zoomImg = slug => (typeof ZOOM_IMAGES !== "undefined" && ZOOM_IMAGES[slug]) || (typeof XMAS_ZOOM_IMAGES !== "undefined" && XMAS_ZOOM_IMAGES[slug]) || "";
const celebImg = slug => (typeof CELEB_PHOTOS !== "undefined" && CELEB_PHOTOS[slug]) || (typeof XMAS_CELEB_PHOTOS !== "undefined" && XMAS_CELEB_PHOTOS[slug]) || "";
const xmasCelebs = () => (typeof XMAS_CELEBRITIES !== "undefined" ? XMAS_CELEBRITIES : [])
  .concat(XMAS_CELEB_REFS.map(r => { const b = CELEBRITIES.find(c => c.n === r.ref); return b ? Object.assign({}, b, { x: r.x }) : null; }).filter(Boolean));
const zoomPhotoPool = () => xmasPick(ZOOM_PHOTOS, typeof XMAS_ZOOM_PHOTOS !== "undefined" ? XMAS_ZOOM_PHOTOS : []).filter(x => zoomImg(x.photo) && x.focus.length);
const celebPool = () => xmasPick(CELEBRITIES, xmasCelebs()).filter(x => celebImg(x.photo));

/* Gentle snowfall on the menu, rules and wrap-up screens in Christmas mode (never during play,
   so it doesn't stutter over a screen share). Off for people who ask for reduced motion. */
const Snow = {
  cv: null, ctx: null, flakes: [], raf: 0,
  update() {
    let reduce = false; try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    const want = S.xmas && S.snow !== false && App.screen !== "game" && !reduce;
    if (want && !this.cv) {
      this.cv = document.createElement("canvas"); this.cv.id = "snow";
      this.cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30";
      document.body.appendChild(this.cv); this.ctx = this.cv.getContext("2d");
      this.flakes = Array.from({ length: 70 }, () => this.flake(true));
      const tick = () => { if (!this.cv) return; this.draw(); this.raf = requestAnimationFrame(tick); }; tick();
    } else if (!want && this.cv) { cancelAnimationFrame(this.raf); this.cv.remove(); this.cv = null; }
  },
  flake(anyY) { return { x: Math.random(), y: anyY ? Math.random() : -0.05, r: 1.5 + Math.random() * 3.5, v: .0006 + Math.random() * .0012, d: Math.random() * 6.28 }; },
  draw() {
    const c = this.cv, x = this.ctx, W = c.width = innerWidth, H = c.height = innerHeight;
    const dark = document.documentElement.dataset.theme === "dark";
    x.clearRect(0, 0, W, H); x.fillStyle = dark ? "rgba(255,255,255,.85)" : "rgba(150,175,215,.75)";
    this.flakes.forEach((f, i) => {
      f.y += f.v; f.d += .01; const px = (f.x + Math.sin(f.d) * .01) * W;
      x.beginPath(); x.arc(px, f.y * H, f.r, 0, 6.283); x.fill();
      if (f.y > 1.05) this.flakes[i] = this.flake(false);
    });
  },
};

/* =====================================================================
   GAME DEFINITIONS
   ===================================================================== */
const GAME_DEFS = {};

/* ---------------- HOST ANSWERS WINDOW ----------------
   A small private pop-up that always shows the current answer, so the host
   can judge guesses. Share only the game window (not your whole screen),
   or drag this pop-up onto a second monitor. */
const Host = {
  win: null, data: { game: "", answer: "Start a game and the answer appears here", detail: "" },
  open() {
    try {
      if (this.win && !this.win.closed) { this.win.focus(); return; }
      this.win = window.open("", "tcg_host_answers", "width=600,height=460");
      if (!this.win) { App.toast("🔒 Pop-up blocked. Allow pop-ups for this file to use host answers"); return; }
      this.built = false; this.render();
      App.toast("🔑 Host answers opened. Keep that window off your shared screen!");
    } catch (e) { App.toast("Host answers window isn't available in this browser"); }
  },
  set(d) { this.data = Object.assign({ detail: "", clue: "" }, d); this.render(); },
  render() {
    const w = this.win; if (!w || w.closed) return;
    try {
      const doc = w.document;
      if (!doc.getElementById("hv")) {
        doc.open();
        doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>🔑 Host answers (don't share)</title><style>
          body{margin:0;font-family:"Segoe UI",system-ui,Arial,sans-serif;background:#141127;color:#fdf8ff;padding:22px}
          .warn{background:#e23b3b;color:#fff;font-weight:800;border-radius:10px;padding:8px 12px;font-size:15px}
          .g{margin-top:18px;font-size:18px;font-weight:800;color:#cfc6f5;text-transform:uppercase;letter-spacing:1px}
          .clue{font-size:34px;margin-top:6px;font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif}
          .a{margin-top:10px;font-size:40px;font-weight:900;line-height:1.15;background:#ffc93c;color:#1d1640;border-radius:14px;padding:12px 16px}
          .d{margin-top:12px;font-size:22px;font-weight:700;line-height:1.3}
          .t{margin-top:16px;font-size:13px;color:#8f86b8}</style></head><body><div id="hv"></div></body></html>`);
        doc.close();
      }
      const d = this.data;
      doc.getElementById("hv").innerHTML = `<div class="warn">🙈 Private: don't share this window. In Zoom/Teams, share only the game window.</div>
        <div class="g">${esc(d.game || "Team Connect Games")}</div>
        ${d.clue ? `<div class="clue">${esc(d.clue)}</div>` : ""}
        <div class="a">${esc(d.answer)}</div>${d.detail ? `<div class="d">${esc(d.detail)}</div>` : ""}
        <div class="t">Updated ${new Date().toLocaleTimeString("en-AU")}</div>`;
    } catch (e) {}
  },
};

/* ---------------- shared bits for the two step-by-step games ---------------- */
const STEP_PTS = i => Math.max(1, 5 - i);
function stepPips(n, step, revealed) {
  return Array.from({ length: n }, (_, i) =>
    `<div class="pip ${!revealed && i === step ? "cur" : i < step || revealed ? "past" : ""}">${STEP_PTS(i)}<small>pt${STEP_PTS(i) > 1 ? "s" : ""}</small></div>`).join("");
}
function judgeButtonsHTML(step, attr) {
  let h = "";
  for (let i = 0; i <= step; i++) h += `<button class="btn good" title="Got it at step ${i + 1}" ${attr}="j${i}">✅ +${STEP_PTS(i)}${i === step ? " <kbd>Y</kbd>" : ""}</button>`;
  return h + `<button class="btn bad" ${attr}="no">❌ Nobody <kbd>N</kbd></button>`;
}

/* ---------------- 1. ZOOM OUT (step by step) ---------------- */
GAME_DEFS.zoom = {
  id: "zoom", name: "Zoom Out", icon: "🔍", color: "#ff4f8b",
  desc: "Extreme close-up. Guess it in as few zoom steps as you can!",
  tag: "Guess the close-up.",
  rules: ["We start <b>super zoomed in</b>, then zoom out <b>one step at a time</b>.",
          "Call out or type your guess in chat. Fewer steps = more points (5 → 1)."],
  keys: [["Space", "Next step"], ["Y", "Got it"], ["N", "Nobody"], ["R", "Reveal"], ["H", "Hint"]],
  create() {
    const EMOJI_LEVELS = [8, 4.8, 3, 1.9, 1.3], PHOTO_LEVELS = [4.5, 3, 2.1, 1.5, 1.15]; // zoom factor at each step
    let LEVELS = EMOJI_LEVELS, ZMAX = LEVELS[0];
    const imgCache = {};
    const loadImg = (slug) => imgCache[slug] || (imgCache[slug] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = zoomImg(slug); }));
    let item, prep, step = 0, phase, Z = ZMAX, anim = null, held = 0, judged = false, hinted = false, canvas, ctx, frame;
    const prepEmoji = (emoji) => {
      const N = 900, off = document.createElement("canvas"); off.width = off.height = N;
      const c = off.getContext("2d", { willReadFrequently: true });
      c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600px ${EMOJI_FONT}`;
      c.fillText(emoji, N / 2, N / 2 + 30);
      let d; try { d = c.getImageData(0, 0, N, N).data; } catch (e) { return { off, cx: N / 2, cy: N / 2, size: 640, fx: N / 2 + 40, fy: N / 2 - 30 }; }
      const A = (x, y) => d[(y * N + x) * 4 + 3];
      let minx = N, miny = N, maxx = 0, maxy = 0;
      for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) if (A(x, y) > 40) { if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
      if (maxx - minx < 50) return null; // emoji not supported by this system's font
      const lum = (x, y) => { const i = (y * N + x) * 4; return d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; };
      const cands = [];
      for (let k = 0; k < 700; k++) {
        const x = Math.floor(minx + 30 + Math.random() * (maxx - minx - 60)), y = Math.floor(miny + 30 + Math.random() * (maxy - miny - 60));
        if (x < 30 || y < 30 || x > N - 30 || y > N - 30 || A(x, y) < 220) continue;
        let n = 0, s = 0, s2 = 0, inside = true;
        for (let dy = -24; dy <= 24 && inside; dy += 8) for (let dx = -24; dx <= 24; dx += 8) {
          if (A(x + dx, y + dy) < 150) { inside = false; break; }
          const l = lum(x + dx, y + dy); n++; s += l; s2 += l * l;
        }
        if (!inside) continue;
        cands.push({ x, y, v: s2 / n - (s / n) ** 2 });
      }
      cands.sort((a, b) => b.v - a.v);
      const top = cands.slice(0, Math.max(1, Math.ceil(cands.length * .2)));
      const f = top.length ? rand(top) : { x: (minx + maxx) / 2, y: (miny + maxy) / 2 };
      return { off, cx: (minx + maxx) / 2, cy: (miny + maxy) / 2, size: Math.max(maxx - minx, maxy - miny) * 1.1, fx: f.x, fy: f.y };
    };
    const pts = () => STEP_PTS(step);
    const draw = () => {
      if (!ctx || !prep) return;
      const k = (Z - 1) / (ZMAX - 1);
      let cx = prep.cx + (prep.fx - prep.cx) * k, cy = prep.cy + (prep.fy - prep.cy) * k; const w = prep.size / Z, W = canvas.width;
      if (prep.photo) { cx = clamp(cx, w / 2, prep.size - w / 2); cy = clamp(cy, w / 2, prep.size - w / 2); } // stay inside the photo
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, W);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(prep.off, cx - w / 2, cy - w / 2, w, w, 0, 0, W, W);
    };
    const status = () => {
      $("#zpips").innerHTML = stepPips(LEVELS.length, step, phase === "revealed");
      if (phase === "revealed") return;
      App.setStatus(`<span class="ptsbadge">Worth ${pts()} pt${pts() > 1 ? "s" : ""}</span><span class="pill">Step ${step + 1} of ${LEVELS.length}</span>`);
    };
    const controls = () => {
      const c = App.controlsEl, last = step >= LEVELS.length - 1;
      if (phase === "hold" || phase === "anim")
        c.innerHTML = `<button class="btn primary big" data-z="next">${last ? "👀 Reveal" : "🔍 Zoom out more"} <kbd>Space</kbd></button>
          <button class="btn good" data-z="yes">✅ Got it <kbd>Y</kbd></button><button class="btn" data-z="hint">💡 Hint <kbd>H</kbd></button>${last ? "" : `<button class="btn" data-z="reveal">👀 Reveal <kbd>R</kbd></button>`}`;
      else if (!judged) c.innerHTML = judgeButtonsHTML(step, "data-z");
      else c.innerHTML = `<button class="btn primary big" data-z="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-z]", c).forEach(b => b.onclick = () => act(b.dataset.z));
    };
    const animTo = (to, ms, then) => { anim = { from: Z, to, t: 0, ms, then }; };
    const nextStep = () => {
      if (phase !== "hold") return;
      if (step >= LEVELS.length - 1) { reveal(); return; }
      step++; phase = "anim"; held = 0; Sound.whoosh(); status(); controls();
      animTo(LEVELS[step], 1100, () => { phase = "hold"; controls(); });
    };
    const reveal = () => {
      if (phase === "revealed") return;
      phase = "revealed"; animTo(1, 900, null); Sound.chime();
      $("#zinfo").innerHTML = `<div class="answer">${item.photo ? "" : esc(item.e) + " "}${esc(item.a)}</div>${item.photo ? `<div class="credit">📷 ${esc(item.credit)}<br>via Wikimedia Commons (cropped)</div>` : ""}<div class="judgeq">Did anyone get it? At which step?</div>`;
      $("#zauto").innerHTML = ""; App.setStatus(""); status(); controls();
    };
    const judge = (i) => {
      if (phase !== "revealed" || judged) return;
      judged = true; const p = i < 0 ? 0 : STEP_PTS(i);
      App.result(p > 0, p); p ? Sound.good() : Sound.bad();
      $(".judgeq") && $(".judgeq").remove();
      $("#zinfo").insertAdjacentHTML("beforeend", p ? `<div class="msg good">Nice! +${p} point${p > 1 ? "s" : ""}</div>` : `<div class="msg bad">Tricky one!</div>`);
      App.setStatus(p ? `<span class="ptsbadge">+${p}</span>` : ""); controls();
    };
    const hint = () => {
      if (phase === "revealed" || hinted) return; hinted = true;
      $("#zinfo").innerHTML = `<div class="hintbox">💡 ${esc(item.a[0])}… · ${item.a.replace(/[^\p{L}]/gu, "").length} letters${blanksHTML(item.a)}</div>`;
    };
    const act = (a) => {
      if (a === "next") { if (phase === "anim" && anim) { Z = anim.to; const t = anim.then; anim = null; draw(); if (t) t(); } else if (phase === "hold") nextStep(); else if (phase === "revealed") { if (!judged) judge(-1); App.nextRound(); } }
      else if (a === "reveal") reveal();
      else if (a === "yes") { const s = step; reveal(); judge(s); }
      else if (a === "no") judge(-1);
      else if (a === "hint") hint();
      else if (a[0] === "j") judge(+a.slice(1));
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="layout-row"><div class="pips" id="zpips"></div>
          <div class="zoomframe" id="zframe"><canvas id="zc"></canvas></div><div class="zside"><div id="zinfo" class="zside"></div><div id="zauto"></div></div></div>`;
        frame = $("#zframe"); canvas = $("#zc"); ctx = canvas.getContext("2d");
      },
      round() {
        const photos = zoomPhotoPool(), emoji = xmasPick(ZOOM_ITEMS, XMAS_ZOOM_ITEMS);
        const pool = S.zoomPics === "emoji" || !photos.length ? emoji : S.zoomPics === "mix" ? photos.concat(emoji) : photos;
        const deck = App.deck("zoom", pool, x => x.photo ? "p:" + x.photo : x.e);
        const px = Math.round(frame.clientWidth * (window.devicePixelRatio || 1)); canvas.width = canvas.height = Math.max(200, px);
        step = 0; anim = null; held = 0; judged = false; hinted = false;
        $("#zinfo").innerHTML = `<div class="judgeq">What is it? 🤔<br><small>Guesses in chat or out loud!</small></div>`; $("#zauto").innerHTML = "";
        const start = () => { LEVELS = prep.photo ? PHOTO_LEVELS : EMOJI_LEVELS; ZMAX = LEVELS[0]; Z = ZMAX; phase = "hold"; draw(); status(); controls();
          Host.set({ game: "Zoom Out", clue: item.photo ? "" : item.e, answer: item.a }); };
        item = deck.next();
        if (item.photo) {
          phase = "loading"; prep = null; ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); controls();
          const want = item;
          loadImg(item.photo).then(im => {
            if (item !== want) return;
            if (!im) { App.nextRound(true); return; }
            const N = im.width, f = rand(item.focus);
            prep = { off: im, photo: true, cx: N / 2, cy: N / 2, size: N, fx: f[0] * N, fy: f[1] * N }; start();
          });
          const nx = rand(photos); if (nx) loadImg(nx.photo); // warm up another photo
        } else {
          for (let tries = 0; tries < 10 && !(prep = prepEmoji(item.e)); tries++) item = deck.next();
          start();
        }
      },
      frame(dt) {
        if (anim) {
          anim.t += dt; const k = clamp(anim.t / anim.ms, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          Z = anim.from * Math.pow(anim.to / anim.from, e); draw();
          if (k >= 1) { const f = anim.then; anim = null; if (f) f(); }
        } else if (phase === "hold" && S.stepAuto) {
          held += dt; const left = Math.ceil(S.stepAuto - held / 1000);
          $("#zauto").innerHTML = `<div class="autonote">${step >= LEVELS.length - 1 ? "Revealing" : "Zooming out"} in ${Math.max(0, left)}s</div>`;
          if (held >= S.stepAuto * 1000) nextStep();
        }
      },
      onSpace() { act("next"); },
      onSkip() { App.nextRound(true); },
      onHint() { hint(); },
      onKey(k) { if (k === "y" || k === "enter") { act("yes"); return true; } if (k === "n") { act("no"); return true; } if (k === "r") { act("reveal"); return true; } return false; },
      pickingNumbers: () => false,
      destroy() {},
    };
  },
};

/* ---------------- 2. EMOJI DECODER ---------------- */
const CAT_LABEL = { movie: "🎬 Movie", tv: "📺 TV show", song: "🎵 Song", phrase: "💬 Saying", aussie: "🦘 Aussie thing", xmas: "🎄 Christmas tradition" };
// t: an optional sub-type for clearer tags, e.g. aussie + t:"animal" shows "🦘 Aussie animal"
const catLabel = p => p.t && p.c === "aussie" ? `🦘 Aussie ${p.t}` : CAT_LABEL[p.c] || p.c;
GAME_DEFS.decoder = {
  id: "decoder", name: "Emoji Decoder", icon: "🎬", color: "#6c2bd9",
  desc: "Movies, songs, shows and Aussie favourites in emoji.",
  tag: "Decode the emoji.",
  rules: ["Decode the emoji into a <b>movie, TV show, song, saying or Aussie favourite</b> (the tag says which kind).",
          "First to call it out wins the round. Hints cost a point!"],
  keys: [["Space", "Reveal / Next"], ["Y", "They got it!"], ["H", "Hint"]],
  create() {
    let p, phase, hintLvl = 0, remain = 0, lastTick = 99, marked = false;
    const pts = () => Math.max(1, 3 - hintLvl);
    const controls = () => {
      const c = App.controlsEl;
      if (phase === "ask") c.innerHTML = `<button class="btn good big" data-d="yes">✅ Got it <kbd>Y</kbd></button><button class="btn" data-d="hint">💡 Hint <kbd>H</kbd></button><button class="btn primary big" data-d="reveal">👀 Reveal <kbd>Space</kbd></button>`;
      else if (!marked) c.innerHTML = `<button class="btn good big" data-d="yes">✅ They got it <kbd>Y</kbd></button><button class="btn bad big" data-d="no">❌ Nobody <kbd>N</kbd></button><button class="btn primary" data-d="next">Next ➜ <kbd>Space</kbd></button>`;
      else c.innerHTML = `<button class="btn primary big" data-d="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-d]", c).forEach(b => b.onclick = () => act(b.dataset.d));
    };
    const reveal = () => {
      phase = "revealed"; Sound.chime();
      $("#dans").innerHTML = `<div class="answer">${esc(p.a)}${p.y ? ` <span style="opacity:.6;font-size:.6em;white-space:nowrap">(${p.y})</span>` : ""}</div>`;
      bar(); controls();
    };
    const mark = (ok) => {
      if (marked) return; marked = true; const v = pts();
      App.result(ok, v);
      $("#dans").insertAdjacentHTML("beforeend", ok ? `<div class="msg good">Nice! +${v} point${v > 1 ? "s" : ""}</div>` : `<div class="msg bad">Tricky one!</div>`);
      ok ? Sound.good() : Sound.bad(); controls();
    };
    const act = (a) => {
      if (a === "yes") { if (phase === "ask") reveal(); mark(true); }
      else if (a === "no" && phase === "revealed") mark(false);
      else if (a === "reveal" && phase === "ask") reveal();
      else if (a === "hint") hint();
      else if (a === "next" && phase === "revealed") { if (!marked) mark(false); App.nextRound(); }
    };
    const hint = () => {
      if (phase !== "ask") return;
      if (hintLvl >= 2) { App.toast("That's all the hints!"); return; }
      hintLvl++; Sound.click();
      const lines = [];
      if (hintLvl >= 1) lines.push(p.h ? esc(p.h) : p.y ? `📅 ${p.y}` : `🔤 ${p.a.split(/\s+/).length} words`);
      if (hintLvl >= 2) lines.push(`First letters: <b>${esc(firstLetters(p.a))}</b>`);
      $("#dans").innerHTML = lines.map(l => `<div class="hintbox">💡 ${l}</div>`).join("");
      App.setStatus(`<span class="ptsbadge">Worth ${pts()} pt${pts() > 1 ? "s" : ""}</span>`);
    };
    const bar = () => {
      const b = $("#dbar"); if (!b) return;
      if (!S.decoderTimer) { b.style.visibility = "hidden"; return; }
      b.style.visibility = phase === "ask" ? "visible" : "hidden";
      b.querySelector("i").style.width = (remain / S.decoderTimer * 100) + "%";
      b.classList.toggle("low", remain <= 5); $("#dsec").textContent = phase === "ask" ? Math.ceil(remain) + "s" : "";
    };
    let n = 0;
    return {
      mount(stage) {
        stage.innerHTML = `<div class="cat" id="dcat"></div><div class="emojiseq emoji" id="dseq"></div>
          <div style="display:flex;align-items:center;gap:1rem"><div class="roundbar" id="dbar"><i></i></div><b id="dsec" style="font-size:1.8rem;min-width:3rem"></b></div>
          <div id="dans" style="min-height:8rem;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:1rem"></div>`;
      },
      round() {
        const order = [2, 3, 2, 1, 3, 2]; // mostly medium and hard
        const want = order[n++ % order.length];
        p = App.deck("decoder", xmasPick(EMOJI_PUZZLES, XMAS_EMOJI_PUZZLES), x => x.a).next(null, x => x.d === want);
        phase = "ask"; hintLvl = 0; marked = false; remain = S.decoderTimer || 0; lastTick = 99;
        Host.set({ game: "Emoji Decoder", clue: p.e, answer: p.a, detail: `${catLabel(p)}${p.y ? " · " + p.y : ""}` });
        $("#dcat").textContent = catLabel(p);
        const seq = $("#dseq"); seq.textContent = p.e; seq.style.animation = "none"; void seq.offsetWidth; seq.style.animation = "";
        $("#dans").innerHTML = ""; bar(); controls();
        App.setStatus(`<span class="ptsbadge">Worth ${pts()} pts</span>`);
      },
      frame(dt) {
        if (phase !== "ask" || !S.decoderTimer) return;
        remain -= dt / 1000;
        const s = Math.ceil(remain); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
        if (remain <= 0) { remain = 0; App.toast("⏰ Out of time!"); reveal(); }
        bar();
      },
      onSpace() { act(phase === "ask" ? "reveal" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { hint(); },
      onKey(k) { if (k === "y" || k === "enter") { act("yes"); return true; } if (k === "n") { act("no"); return true; } if (k === "r") { act("reveal"); return true; } return false; },
      pickingNumbers: () => false,
      destroy() {},
    };
  },
};

/* ---------------- 3. HIGHER OR LOWER ---------------- */
GAME_DEFS.hl = {
  id: "hl", name: "Higher or Lower", icon: "⬆️⬇️", color: "#00a39a",
  desc: "Is the next one higher or lower? Build a streak!",
  tag: "Higher or lower?",
  rules: ["Is the hidden value <b>higher ⬆️ or lower ⬇️</b> than the one on the left?",
          "The group votes. Every correct call adds to the streak. One wrong call and the chain starts again."],
  keys: [["↑", "Higher"], ["↓", "Lower"], ["Space", "Next"]],
  create() {
    let deckDef, deck, left, right, phase, chain = 0, bestChain = 0, raf;
    const fmt = (it, v = it.v) => {
      const dp = it.dp != null ? it.dp : deckDef.dp || 0;
      if (deckDef.plain) return String(Math.round(v));
      if (deckDef.big && v >= 1e9) return (v / 1e9).toLocaleString("en-AU", { maximumFractionDigits: 2 }) + " billion";
      if (deckDef.big && v >= 1e6) return (v / 1e6).toLocaleString("en-AU", { maximumFractionDigits: 2 }) + " million";
      return v.toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp });
    };
    const unit = () => deckDef.unit && !deckDef.big ? deckDef.unit : "";
    const okGap = (a, b) => deckDef.gap < 1 ? Math.abs(a.v - b.v) / Math.max(a.v, b.v) >= deckDef.gap : Math.abs(a.v - b.v) >= deckDef.gap;
    const newChain = () => {
      const decks = xmasPick(HIGHER_LOWER_DECKS, XMAS_HIGHER_LOWER_DECKS);
      const ok = decks.filter(d => App.deck("hl-" + d.id, d.items, x => x.n).left() >= 4);
      const pool = ok.length ? ok : decks;
      const w = pool.map(d => 1 + App.deck("hl-" + d.id, d.items, x => x.n).fresh()); // more unseen items = more likely
      let r = Math.random() * w.reduce((a, b) => a + b, 0); deckDef = pool[pool.length - 1];
      for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) { deckDef = pool[i]; break; } }
      deck = App.deck("hl-" + deckDef.id, deckDef.items, x => x.n);
      left = deck.next(); chain = 0;
    };
    const pickRight = () => { right = deck.next(it => okGap(it, left)); if (!right) { newChain(); right = deck.next(it => okGap(it, left)); } };
    const card = (it, hidden, id) => `<div class="hlcard" id="${id}"><div class="e emoji">${esc(it.e)}</div><div class="q">${esc(it.n)}</div><div class="u">${esc(deckDef.q)}</div>
        <div class="v ${hidden ? "hid" : ""}" id="${id}v">${hidden ? "?" : esc(fmt(it))}</div><div class="u">${hidden ? "&nbsp;" : esc(unit())}</div></div>`;
    const render = () => {
      App.stageEl.innerHTML = `<div class="deckname">${esc(deckDef.name)}</div>
        <div class="hl">${card(left, false, "hlL")}<div class="vs">VS</div>${card(right, true, "hlR")}
        </div><div id="hlmsg" style="min-height:5rem;display:flex;align-items:center;justify-content:center;margin-top:.6rem"></div>`;
      controls(); status();
    };
    const status = () => App.setStatus(`<span class="pill">⛓️ Chain: <b>${chain}</b></span>${bestChain ? `<span class="pill">🏅 Best: ${bestChain}</span>` : ""}`);
    const controls = () => {
      const c = App.controlsEl;
      if (phase === "guess") c.innerHTML = `<button class="btn primary big" data-h="up">⬆️ Higher <kbd>↑</kbd></button><button class="btn primary big" data-h="down">⬇️ Lower <kbd>↓</kbd></button><button class="btn" data-h="skip">⏭ New pair <kbd>→</kbd></button>`;
      else c.innerHTML = phase === "revealed" ? `<button class="btn primary big" data-h="next">Next ➜ <kbd>Space</kbd></button>` : "";
      $$("[data-h]").forEach(x => x.onclick = () => act(x.dataset.h));
    };
    const act = (a) => {
      if ((a === "up" || a === "down") && phase === "guess") guess(a === "up");
      else if (a === "next" && phase === "revealed") App.nextRound();
      else if (a === "skip") App.nextRound(true);
    };
    const guess = (up) => {
      phase = "counting"; controls(); Sound.whoosh();
      const correct = up ? right.v > left.v : right.v < left.v;
      const vEl = $("#hlRv"); vEl.classList.remove("hid");
      const t0 = performance.now(), D = 1300;
      const step = () => {
        if (App.paused) { raf = requestAnimationFrame(step); return; }
        const k = clamp((performance.now() - t0) / D, 0, 1), e = 1 - Math.pow(1 - k, 3);
        let v = right.v * e; if (deckDef.plain) v = Math.round(1900 + (right.v - 1900) * e);
        vEl.textContent = fmt(right, k < 1 ? v : right.v);
        if (k < 1) { if (Math.random() < .35) Sound.tick(); raf = requestAnimationFrame(step); }
        else done(correct);
      };
      $("#hlR .u:last-child").innerHTML = esc(unit()) || "&nbsp;";
      raf = requestAnimationFrame(step);
    };
    const done = (correct) => {
      phase = "revealed";
      const R = $("#hlR"); R.classList.add(correct ? "right" : "wrong");
      if (correct) { chain++; bestChain = Math.max(bestChain, chain); Sound.good();
        $("#hlmsg").innerHTML = `<div class="msg good">✅ Correct! Chain: ${chain} 🔥</div>`; }
      else { Sound.bad(); $("#hlmsg").innerHTML = `<div class="msg bad">❌ Oh no! The chain ends at ${chain}.</div>`; }
      App.result(correct, 1); this_.lastCorrect = correct; status(); controls();
    };
    const this_ = {
      lastCorrect: null,
      mount() {},
      round(skipped) {
        if (!deckDef || this_.lastCorrect === false) newChain();
        else if (this_.lastCorrect === true) left = right;
        this_.lastCorrect = null;
        pickRight(); phase = "guess"; render();
        Host.set({ game: "Higher or Lower", answer: right.v > left.v ? "⬆️ HIGHER" : "⬇️ LOWER",
          detail: `${right.n}: ${fmt(right)}${unit() ? " " + unit() : ""} (vs ${left.n}: ${fmt(left)}${unit() ? " " + unit() : ""}). Source: ${right.s}` });
      },
      frame() {},
      onSpace() { act("next"); },
      onSkip() { if (phase !== "counting") { this_.lastCorrect = null; App.nextRound(true); } },
      onHint() { App.toast("No hints here. Trust your gut! 🤔"); },
      onKey(k) { if (k === "arrowup") { act("up"); return true; } if (k === "arrowdown") { act("down"); return true; } return false; },
      pickingNumbers: () => false,
      destroy() { cancelAnimationFrame(raf); },
    };
    return this_;
  },
};

/* ---------------- 4. ODD ONE OUT ---------------- */
GAME_DEFS.odd = {
  id: "odd", name: "Odd One Out", icon: "🤔", color: "#ffb400",
  desc: "Four tiles. One doesn't belong. Debate!",
  tag: "Spot the odd one.",
  rules: ["Three of these tiles have something in common. <b>Which one is the odd one out?</b>",
          "Debate as a group, then lock in your pick before the reveal."],
  keys: [["1–4", "Pick a tile"], ["Space", "Reveal / Next"], ["H", "Rule one out"]],
  create() {
    let q, order, pick = -1, phase, elim = -1;
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "pick"
        ? `<button class="btn" data-o="hint">💡 Rule one out <kbd>H</kbd></button><button class="btn primary big" data-o="reveal">👀 Reveal <kbd>Space</kbd></button>`
        : `<button class="btn primary big" data-o="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-o]", c).forEach(b => b.onclick = () => act(b.dataset.o));
    };
    const select = (i) => {
      if (phase !== "pick" || i === elim) return;
      pick = pick === i ? -1 : i; Sound.click();
      $$(".tile").forEach((t, j) => t.classList.toggle("picked", j === pick));
    };
    const act = (a) => {
      if (a === "reveal" && phase === "pick") reveal();
      else if (a === "next" && phase === "revealed") App.nextRound();
      else if (a === "hint") hint();
    };
    const reveal = () => {
      phase = "revealed"; const oddPos = order.indexOf(q.o);
      $$(".tile").forEach((t, j) => { t.classList.remove("elim"); t.classList.toggle("odd", j === oddPos); t.classList.toggle("dim", j !== oddPos); });
      const ok = pick === oddPos, pts = elim >= 0 ? 1 : 2;
      let msg = pick < 0 ? "" : ok ? `<div class="msg good">✅ Spot on! +${pts}</div>` : `<div class="msg bad">❌ Not quite!</div>`;
      $("#oans").innerHTML = msg + `<div class="why">💡 ${esc(q.w)}</div>`;
      if (pick < 0) Sound.chime(); else ok ? Sound.good() : Sound.bad();
      App.result(pick < 0 ? false : ok, pts); controls();
    };
    const hint = () => {
      if (phase !== "pick" || elim >= 0) return;
      const oddPos = order.indexOf(q.o);
      const cands = [0, 1, 2, 3].filter(i => i !== oddPos && i !== pick);
      elim = rand(cands); Sound.click();
      $$(".tile")[elim].classList.add("elim");
      App.toast("💡 It's definitely not that one");
      App.setStatus(`<span class="ptsbadge">Worth 1 pt</span>`);
    };
    return {
      mount(stage) { stage.innerHTML = `<div class="ootq">Which one is the odd one out?</div><div class="tiles" id="otiles"></div><div id="oans" style="min-height:8rem;display:flex;flex-direction:column;align-items:center;justify-content:center"></div>`; },
      round() {
        q = App.deck("odd", xmasPick(ODD_ONE_OUT, XMAS_ODD_ONE_OUT), x => x.t.join()).next();
        order = shuffle([0, 1, 2, 3]); pick = -1; elim = -1; phase = "pick";
        Host.set({ game: "Odd One Out", answer: "Odd one: " + q.t[q.o].split("|")[1], detail: q.w });
        $("#otiles").innerHTML = order.map((i, j) => { const [e, n] = q.t[i].split("|"); return `<div class="tile" data-i="${j}"><span class="n">${j + 1}</span><div class="e emoji">${esc(e)}</div><div>${esc(n)}</div></div>`; }).join("");
        $$(".tile").forEach(t => t.onclick = () => select(+t.dataset.i));
        $("#oans").innerHTML = ""; controls();
        App.setStatus(`<span class="ptsbadge">Worth 2 pts</span>`);
      },
      frame() {},
      onSpace() { act(phase === "pick" ? "reveal" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { hint(); },
      onKey(k) { if (phase === "pick" && /^[1-4]$/.test(k)) { select(+k - 1); return true; } if (k === "enter") { this.onSpace(); return true; } return false; },
      pickingNumbers: () => phase === "pick",
      destroy() {},
    };
  },
};

/* ---------------- 5. DRAW IT BACK (step by step) ---------------- */
GAME_DEFS.draw = {
  id: "draw", name: "Draw It Back", icon: "✏️", color: "#3b82f6",
  desc: "Drawn a few lines at a time. Guess it before it's finished!",
  tag: "Guess the drawing.",
  rules: ["I'm drawing something <b>a few lines at a time</b>, Pictionary style.",
          "Call out or type your guess in chat. Fewer steps = more points (5 → 1)."],
  keys: [["Space", "Draw more"], ["Y", "Got it"], ["N", "Nobody"], ["R", "Reveal"], ["H", "Hint"]],
  create() {
    let d, phase, f = 0, segs = [], ends = [], step = 0, anim = null, held = 0, judged = false, hinted = false, svg, frame, pen;
    const SPEED = { slow: 18000, normal: 12000, fast: 7000 }; // time to draw the whole picture, split across the steps
    const TARGETS = [.3, .5, .68, .84, 1];
    const build = () => {
      const NS = "http://www.w3.org/2000/svg";
      svg.innerHTML = `<defs><filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${Math.floor(Math.random() * 99)}"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs><g filter="url(#wob)" id="dg"></g>`;
      const g = svg.querySelector("#dg"), paths = [];
      d.s.forEach(str => {
        const p = document.createElementNS(NS, "path"); p.setAttribute("d", str);
        p.setAttribute("fill", "none"); p.setAttribute("stroke", "#241a4d"); p.setAttribute("stroke-width", "4.2");
        p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); g.appendChild(p);
        let len = 100; try { len = p.getTotalLength() || 100; } catch (e) {}
        p.style.strokeDasharray = len + " " + len; p.style.strokeDashoffset = len; paths.push({ p, len });
      });
      // timeline: each stroke takes time proportional to its length, with a short pen-lift between strokes
      const GAP = 15, total = paths.reduce((a, x) => a + x.len + GAP, 0);
      let t = 0; segs = paths.map(x => { const s = t; t += x.len / total; const e = t; t += GAP / total; return { s, e, ...x }; });
      // step boundaries always land at the end of a stroke, so each step shows whole lines
      // five steps: stop at a stroke end when one is close to the target, otherwise pause mid-line
      const last = segs[segs.length - 1].e; ends = [];
      TARGETS.forEach((tg, i) => {
        const want = tg * last, prev = ends.length ? ends[ends.length - 1] : 0;
        if (i === TARGETS.length - 1) { ends.push(last); return; }
        const near = segs.map(x => x.e).filter(e => e > prev + .04 * last && e < last && Math.abs(e - want) <= .08 * last)
          .sort((x, y) => Math.abs(x - want) - Math.abs(y - want))[0];
        ends.push(near != null ? near : Math.max(want, prev + .04 * last));
      });
    };
    const render = () => {
      let cur = null;
      segs.forEach(sg => { const k = clamp((f - sg.s) / (sg.e - sg.s), 0, 1); sg.p.style.strokeDashoffset = sg.len * (1 - k); if (k > 0 && k < 1) cur = { sg, k }; });
      if (cur && pen) {
        try { const pt = cur.sg.p.getPointAtLength(cur.sg.len * cur.k), sc = frame.clientWidth / 200;
          pen.style.left = pt.x * sc + "px"; pen.style.top = pt.y * sc + "px"; pen.style.opacity = 1; } catch (e) {}
      } else if (pen) pen.style.opacity = 0;
    };
    const status = () => {
      $("#wpips").innerHTML = stepPips(ends.length, step, phase === "revealed");
      if (phase === "revealed") return;
      App.setStatus(`<span class="ptsbadge">Worth ${STEP_PTS(step)} pt${STEP_PTS(step) > 1 ? "s" : ""}</span><span class="pill">Step ${step + 1} of ${ends.length}</span>`);
    };
    const controls = () => {
      const c = App.controlsEl, last = step >= ends.length - 1;
      if (phase === "hold" || phase === "anim")
        c.innerHTML = `<button class="btn primary big" data-w="next">${last ? "👀 Reveal" : "✏️ Draw more"} <kbd>Space</kbd></button>
          <button class="btn good" data-w="yes">✅ Got it <kbd>Y</kbd></button><button class="btn" data-w="hint">💡 Hint <kbd>H</kbd></button>${last ? "" : `<button class="btn" data-w="reveal">👀 Reveal <kbd>R</kbd></button>`}`;
      else if (!judged) c.innerHTML = judgeButtonsHTML(step, "data-w");
      else c.innerHTML = `<button class="btn primary big" data-w="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-w]", c).forEach(b => b.onclick = () => act(b.dataset.w));
    };
    const drawTo = (to) => {
      phase = "anim"; held = 0;
      anim = { from: f, to, t: 0, ms: Math.max(900, (to - f) * (SPEED[S.drawSpeed] || SPEED.normal)) };
      status(); controls();
    };
    const nextStep = () => {
      if (phase !== "hold") return;
      if (step >= ends.length - 1) { reveal(); return; }
      step++; drawTo(ends[step]);
    };
    const reveal = () => {
      if (phase === "revealed") return;
      phase = "revealed"; anim = null; f = 1; render(); Sound.chime();
      $("#winfo").innerHTML = `<div class="answer">${esc(d.a)}</div><div class="judgeq">Did anyone get it? At which step?</div>`;
      $("#wauto").innerHTML = ""; App.setStatus(""); status(); controls();
    };
    const judge = (i) => {
      if (phase !== "revealed" || judged) return;
      judged = true; const p = i < 0 ? 0 : STEP_PTS(i);
      App.result(p > 0, p); p ? Sound.good() : Sound.bad();
      $(".judgeq") && $(".judgeq").remove();
      $("#winfo").insertAdjacentHTML("beforeend", p ? `<div class="msg good">Nice! +${p} point${p > 1 ? "s" : ""}</div>` : `<div class="msg bad">Tricky one!</div>`);
      App.setStatus(p ? `<span class="ptsbadge">+${p}</span>` : ""); controls();
    };
    const hint = () => {
      if (phase === "revealed" || hinted) return; hinted = true;
      $("#winfo").innerHTML = `<div class="hintbox">💡 ${blanksHTML(d.a)}</div>`;
    };
    const act = (a) => {
      if (a === "next") { if (phase === "anim" && anim) { f = anim.to; anim = null; phase = "hold"; held = 0; render(); controls(); } else if (phase === "hold") nextStep(); else if (phase === "revealed") { if (!judged) judge(-1); App.nextRound(); } }
      else if (a === "reveal") reveal();
      else if (a === "yes") { const s = step; reveal(); judge(s); }
      else if (a === "no") judge(-1);
      else if (a === "hint") hint();
      else if (a[0] === "j") judge(+a.slice(1));
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="layout-row"><div class="pips" id="wpips"></div><div class="drawframe" id="wframe"><svg viewBox="0 0 200 200" id="wsvg"></svg><div class="pen emoji" id="wpen">✏️</div></div>
          <div class="zside"><div id="winfo" class="zside"></div><div id="wauto"></div></div></div>`;
        svg = $("#wsvg"); frame = $("#wframe"); pen = $("#wpen");
      },
      round() {
        d = App.deck("draw", xmasPick(DRAWINGS, XMAS_DRAWINGS), x => x.a).next();
        f = 0; step = 0; judged = false; hinted = false; build(); render();
        $("#winfo").innerHTML = `<div class="judgeq">What is it? 🤔<br><small>Guesses in chat or out loud!</small></div>`; $("#wauto").innerHTML = "";
        drawTo(ends[0]);
        Host.set({ game: "Draw It Back", answer: d.a });
      },
      frame(dt) {
        if (anim) {
          anim.t += dt; const k = clamp(anim.t / anim.ms, 0, 1);
          f = anim.from + (anim.to - anim.from) * k; render();
          if (k >= 1) { anim = null; phase = "hold"; held = 0; controls(); }
        } else if (phase === "hold" && S.stepAuto) {
          held += dt; const left = Math.ceil(S.stepAuto - held / 1000);
          $("#wauto").innerHTML = `<div class="autonote">${step >= ends.length - 1 ? "Revealing" : "Drawing more"} in ${Math.max(0, left)}s</div>`;
          if (held >= S.stepAuto * 1000) nextStep();
        }
      },
      onSpace() { act("next"); },
      onSkip() { App.nextRound(true); },
      onHint() { hint(); },
      onKey(k) { if (k === "y" || k === "enter") { act("yes"); return true; } if (k === "n") { act("no"); return true; } if (k === "r") { act("reveal"); return true; } return false; },
      pickingNumbers: () => false,
      destroy() {},
    };
  },
};

/* ---------------- 6. FAMOUS FEATURES ---------------- */
/* Famous Features timeline and scoring (edit freely).
   Each face starts on the forehead and reveals clues on a fixed timeline, one "stage" per feature
   (Settings → seconds per feature, 20 by default, so 60s per face at most):
     stage 1  🧠 forehead   + hints 1 and 2
     stage 2  😁 smile      + hint 3
     stage 3  👀 eyes       + hint 4
   Points start at FF_BASE. Each extra feature costs its `cost`; each hint costs FF_HINT_COST.
   A correct answer always scores at least 1. */
const FF_BASE = 10, FF_HINT_COST = 1;
const FEATURES = {
  forehead: { label: "Forehead", icon: "🧠", cost: 0 },
  smile:    { label: "Smile",    icon: "😁", cost: 2 },
  eyes:     { label: "Eyes",     icon: "👀", cost: 3 },
};
const FEAT_ORDER = ["forehead", "smile", "eyes"];
const FF_STAGE_HINTS = [2, 1, 1]; // hints revealed during each feature's stage
GAME_DEFS.celeb = {
  id: "celeb", name: "Famous Features", icon: "🕵️", color: "#e8590c",
  desc: "Forehead, then smile, then eyes. Name the celebrity as early as you can!",
  tag: "Name the celebrity.",
  rules: ["Name the famous face! We start with just the <b>forehead</b>, then add hints, the <b>smile</b> and finally the <b>eyes</b>.",
          "Guess early for up to <b>10 points</b>. Each new feature costs more than a hint, so the sooner the better."],
  keys: [["Space", "Next clue / next"], ["Y", "Got it"], ["N", "Nobody"], ["R", "Reveal"]],
  create() {
    let c, img, phase, shown = [], hints = 0, elapsed = 0, real = 0, T = 20, judged = false, revealK = 0, anim = null,
      canvas, ctx, lastTick = 99, finalPts = 0, finalSecs = 0, view = null, events = [], nextEv = 0, done = 0; // done = faces judged in this game
    const cache = {};
    const load = (slug) => cache[slug] || (cache[slug] = new Promise(res => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = celebImg(slug);
    }));
    const pts = () => Math.max(1, FF_BASE - hints * FF_HINT_COST - shown.slice(1).reduce((a, k) => a + FEATURES[k].cost, 0));
    const sumHTML = () => {
      const parts = [`<b>${FF_BASE}</b>`];
      shown.slice(1).forEach(k => parts.push(`− ${FEATURES[k].cost} ${FEATURES[k].icon}`));
      if (hints) parts.push(`− ${hints * FF_HINT_COST} 💡`);
      return `🧮 ${parts.join(" ")} = <b>${pts()}</b>`;
    };
    // hints get steadily more specific: who (decade + nationality) → what they do → a notable detail → the big giveaway
    const hintText = () => c.m ? [`🎂 Born in the ${Math.floor(c.b / 10) * 10}s · ${c.c}`, c.k, `🔎 ${c.m}`, `💡 ${c.x}`]
      : [`🎂 Born in the ${Math.floor(c.b / 10) * 10}s`, c.c, c.k, `💡 ${c.x}`];
    // the timeline for one face, in seconds
    const buildEvents = () => {
      events = [];
      FEAT_ORDER.forEach((k, i) => {
        if (i) events.push({ t: i * T, type: "feat", k });
        const n = FF_STAGE_HINTS[i];
        for (let j = 1; j <= n; j++) events.push({ t: i * T + T * j / (n + 1), type: "hint" });
      });
      events.push({ t: FEAT_ORDER.length * T, type: "end" });
      events.sort((a, b) => a.t - b.t); nextEv = 0;
    };
    const fire = (ev) => {
      if (ev.type === "hint") { hints = Math.min(4, hints + 1); Sound.click(); }
      else if (ev.type === "feat") { if (!shown.includes(ev.k)) shown.push(ev.k); Sound.whoosh(); App.toast(`${FEATURES[ev.k].icon} Here comes the ${FEATURES[ev.k].label.toLowerCase()}!`); }
      else if (ev.type === "end") { App.toast("⏰ Time! Here's who it was"); reveal(); return; }
      renderHints(); status(); draw();
    };
    // geometry: boxes are [x, y, w, h] as fractions of the photo
    const px = (b) => ({ x: b[0] * img.width, y: b[1] * img.height, w: b[2] * img.width, h: b[3] * img.height });
    const fitView = (r) => { const A = canvas.width / canvas.height; let w = r.w, h = r.h;
      if (w / h > A) h = w / A; else w = h * A; return { x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h }; };
    const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });
    const rrect = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    const targetView = () => {
      if (phase === "revealed") return fitView({ x: 0, y: 0, w: img.width, h: img.height });
      if (!shown.length) return fitView(px(c.face));
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      shown.forEach(k => { const r = px(c[k]); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
      const pw = (x1 - x0) * .08, ph = (y1 - y0) * .25;
      return fitView({ x: x0 - pw, y: y0 - ph, w: x1 - x0 + 2 * pw, h: y1 - y0 + 2 * ph });
    };
    const draw = () => {
      if (!ctx) return;
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#1b1538"; ctx.fillRect(0, 0, W, H);
      if (!img) { ctx.fillStyle = "#cfc6f5"; ctx.font = `${W / 14}px sans-serif`; ctx.textAlign = "center"; ctx.fillText(phase === "loading" ? "…" : "Photo unavailable", W / 2, H / 2); return; }
      const face = px(c.face); if (!view) view = targetView(); const v = view;
      const s = W / v.w, map = (r) => ({ x: (r.x - v.x) * s, y: (r.y - v.y) * s, w: r.w * s, h: r.h * s });
      if (revealK < 1) { // faint face outline so people can see where the window sits
        const f = map(face); ctx.save(); ctx.globalAlpha = .35 * (1 - revealK); ctx.setLineDash([W / 60, W / 60]); ctx.strokeStyle = "#a99bea"; ctx.lineWidth = W / 220;
        ctx.beginPath(); ctx.ellipse(f.x + f.w / 2, f.y + f.h * .55, f.w * .46, f.h * .52, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (revealK > 0) { ctx.globalAlpha = revealK; ctx.drawImage(img, 0, 0, img.width, img.height, (0 - v.x) * s, (0 - v.y) * s, img.width * s, img.height * s); ctx.globalAlpha = 1; }
      shown.forEach(k => {
        let r = px(c[k]); const x0 = Math.max(0, r.x), y0 = Math.max(0, r.y), x1 = Math.min(img.width, r.x + r.w), y1 = Math.min(img.height, r.y + r.h);
        r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; if (r.w <= 0 || r.h <= 0) return;
        const d = map(r), rad = Math.min(d.w, d.h) * .18;
        ctx.save(); rrect(d.x, d.y, d.w, d.h, rad); ctx.clip(); ctx.drawImage(img, r.x, r.y, r.w, r.h, d.x, d.y, d.w, d.h); ctx.restore();
        if (revealK < 1) { ctx.save(); ctx.globalAlpha = 1 - revealK; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = W / 120; rrect(d.x, d.y, d.w, d.h, rad); ctx.stroke(); ctx.restore(); }
      });
    };
    const roundNo = () => { const s = App.session; return s ? `<span class="pill">Face ${done + (judged ? 0 : 1)}${s.roundLimit ? ` of ${s.roundLimit}` : ""}</span>` : ""; };
    const status = () => {
      const el = $("#cscore"); if (el) el.innerHTML = shown.length ? sumHTML() : "";
      App.setStatus(phase === "play" ? `<span class="ptsbadge">Worth ${pts()} pt${pts() > 1 ? "s" : ""}</span>${roundNo()}` : roundNo());
    };
    const renderHints = () => {
      const list = hintText();
      $("#chints").innerHTML = list.map((h, i) => i < hints ? `<div class="hintbox chint">${esc(h)}</div>` : `<div class="chint locked">🔒 Hint ${i + 1}</div>`).join("");
    };
    // timeline bar: fills across the three feature stages, with the next clue spelled out
    const bar = () => {
      const b = $("#cbar"); if (!b) return;
      b.style.visibility = phase === "play" ? "visible" : "hidden";
      $("#cfill").style.width = clamp(elapsed / (FEAT_ORDER.length * T), 0, 1) * 100 + "%";
      const ev = events[nextEv], n = $("#cnext");
      if (phase !== "play" || !ev) { n.textContent = ""; return; }
      const secs = Math.max(0, Math.ceil(ev.t - elapsed));
      n.textContent = ev.type === "hint" ? `💡 Next hint in ${secs}s` : ev.type === "feat" ? `${FEATURES[ev.k].icon} ${FEATURES[ev.k].label} in ${secs}s` : `⏰ Reveal in ${secs}s`;
      n.classList.toggle("soon", secs <= 3);
    };
    const controls = () => {
      const C = App.controlsEl, ev = events[nextEv];
      const nextLbl = !ev ? "" : ev.type === "hint" ? "💡 Next hint" : ev.type === "feat" ? `${FEATURES[ev.k].icon} Show ${FEATURES[ev.k].label.toLowerCase()}` : "👀 Reveal";
      if (phase === "play") C.innerHTML = `<button class="btn good big" data-c="yes">✅ Got it <kbd>Y</kbd></button><button class="btn primary big" data-c="skip">⏭ ${nextLbl} <kbd>Space</kbd></button>${ev && ev.type === "end" ? "" : `<button class="btn" data-c="reveal">👀 Reveal <kbd>R</kbd></button>`}`;
      else if (phase === "revealed" && !judged) C.innerHTML = `<button class="btn good big" data-c="yes">✅ They got it +${finalPts} <kbd>Y</kbd></button><button class="btn bad big" data-c="no">❌ Nobody <kbd>N</kbd></button><button class="btn primary" data-c="next">Next ➜ <kbd>Space</kbd></button>`;
      else if (phase === "revealed") C.innerHTML = `<button class="btn primary big" data-c="next">Next ➜ <kbd>Space</kbd></button>`;
      else C.innerHTML = "";
      $$("[data-c]", C).forEach(b => b.onclick = () => act(b.dataset.c));
    };
    const skipAhead = () => { // jump straight to the next clue on the timeline
      if (phase !== "play") return;
      const ev = events[nextEv]; if (!ev) return;
      elapsed = ev.t; nextEv++; fire(ev); if (phase === "play") { bar(); controls(); }
    };
    const reveal = () => {
      if (phase !== "play") return;
      phase = "revealed"; finalPts = pts(); finalSecs = real; anim = { t: 0 }; Sound.chime();
      $("#cprompt").innerHTML = `<div class="answer">${esc(c.n)}</div><div class="credit">📷 ${esc(c.credit)}<br>via Wikimedia Commons (cropped)</div>`;
      bar(); status(); controls();
    };
    const judge = (ok) => {
      if (phase !== "revealed" || judged) return;
      judged = true; done++; App.result(ok, finalPts, ok ? finalSecs : null); ok ? Sound.good() : Sound.bad();
      $("#cprompt").insertAdjacentHTML("beforeend", ok ? `<div class="msg good">Got it in ${Math.round(finalSecs)}s! +${finalPts}</div>` : `<div class="msg bad">Tricky one!</div>`);
      status(); controls();
    };
    const act = (a) => {
      if (a === "skip") skipAhead();
      else if (a === "reveal") reveal();
      else if (a === "yes") { reveal(); judge(true); }
      else if (a === "no") judge(false);
      else if (a === "next" && phase === "revealed") { if (!judged) judge(false); App.nextRound(); }
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="layout-row"><div class="celebframe"><canvas id="cc"></canvas></div>
          <div class="zside" style="width:23rem;gap:.6rem">
            <div class="ffbar" id="cbar"><i id="cfill"></i><span style="left:0">🧠</span><span style="left:33.3%">😁</span><span style="left:66.6%">👀</span></div>
            <div class="ffnext" id="cnext"></div>
            <div id="cscore" class="cscore"></div><div id="chints" class="chints"></div><div id="cprompt" class="zside" style="width:23rem;min-height:0"></div></div></div>`;
        canvas = $("#cc"); ctx = canvas.getContext("2d");
      },
      round() {
        T = S.celebFeatSecs || 20; buildEvents();
        const ok = celebPool();
        c = App.deck("celeb", ok.length ? ok : CELEBRITIES, x => x.n).next();
        phase = "loading"; shown = []; hints = 0; elapsed = 0; real = 0; judged = false; revealK = 0; anim = null; img = null; view = null; lastTick = 99;
        const fr = canvas.parentElement, dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(fr.clientWidth * dpr); canvas.height = Math.round(fr.clientHeight * dpr);
        Host.set({ game: "Famous Features", answer: c.n, detail: `Born ${c.b} · ${c.c} · ${c.k}. ${c.m ? c.m + ". " : ""}${c.x}` });
        $("#cprompt").innerHTML = `<div class="judgeq">Who is it? 🤔<br><small>Guesses in chat or out loud!</small></div>`;
        renderHints(); status(); draw(); bar(); controls();
        const want = c;
        load(c.photo).then(im => { if (c !== want) return; img = im; shown = ["forehead"]; phase = "play"; view = null; draw(); status(); bar(); controls(); });
        const nx = rand(ok.length ? ok : CELEBRITIES); if (nx) load(nx.photo); // warm up another photo
      },
      frame(dt) {
        if (anim) { anim.t += dt; const k = clamp(anim.t / 1100, 0, 1); revealK = 1 - Math.pow(1 - k, 3); if (k >= 1) anim = null; }
        if (img && view) { // ease the camera towards whatever should be in view
          const t = targetView(), k = 1 - Math.pow(.0025, dt / 1000), d = Math.abs(t.x - view.x) + Math.abs(t.w - view.w) + Math.abs(t.y - view.y);
          if (d > .5 || anim) { view = lerp(view, t, k); draw(); }
        }
        if (phase !== "play") return;
        elapsed += dt / 1000; real += dt / 1000;
        while (phase === "play" && events[nextEv] && elapsed >= events[nextEv].t) { const ev = events[nextEv++]; fire(ev); if (phase === "play") controls(); }
        const end = FEAT_ORDER.length * T, sec = Math.ceil(end - elapsed);
        if (phase === "play" && sec <= 3 && sec > 0 && sec < lastTick) { lastTick = sec; Sound.tick(); }
        bar();
      },
      onSpace() { act(phase === "play" ? "skip" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { if (phase === "play" && events[nextEv] && events[nextEv].type === "hint") skipAhead(); },
      onKey(k) {
        if (k === "y" || k === "enter") { if (phase === "play" || phase === "revealed") act("yes"); return true; }
        if (k === "n") { act("no"); return true; } if (k === "r") { act("reveal"); return true; }
        return false;
      },
      pickingNumbers: () => false,
      destroy() {},
    };
  },
};

/* ---------------- Cartoon avatars (Mii-style), drawn in SVG ----------------
   look: skin, hair (short | crop | swept | curly | bun | bald | capback), hairColor,
         beard (short | long | stubble | mo), beardColor, glasses (dark | round | thin),
         shirt, trim, capColor, extra (headset | headphones)
   mood: idle | cheer | sad | think.   hat: true adds a Santa hat. */
function drawMii(L, mood = "idle", hat = false) {
  const skin = L.skin, hc = L.hairColor || "#2a1f18", bc = L.beardColor || hc, shirt = L.shirt || "#333";
  const dark = "rgba(0,0,0,.28)", o = [];
  // hair that sits behind the head
  if (L.hair === "curly") {
    o.push(`<path d="M36 104 Q20 38 100 24 Q180 38 164 104 Q178 162 156 216 L44 216 Q22 162 36 104 Z" fill="${hc}"/>`);
    [[34,120],[30,150],[38,180],[48,206],[166,120],[170,150],[162,180],[152,206]].forEach(([x, y]) => o.push(`<circle cx="${x}" cy="${y}" r="15" fill="${hc}"/>`));
  }
  if (L.hair === "bun") o.push(`<circle cx="100" cy="30" r="21" fill="${hc}"/><path d="M84 36 Q100 26 116 36" stroke="${dark}" stroke-width="3" fill="none"/>`);
  // arms
  if (mood === "cheer") o.push(`<path d="M58 200 L30 150" stroke="${shirt}" stroke-width="20" stroke-linecap="round"/><path d="M142 200 L170 150" stroke="${shirt}" stroke-width="20" stroke-linecap="round"/><circle cx="28" cy="144" r="11" fill="${skin}"/><circle cx="172" cy="144" r="11" fill="${skin}"/>`);
  else o.push(`<path d="M56 198 L46 244" stroke="${shirt}" stroke-width="20" stroke-linecap="round"/><path d="M144 198 L154 244" stroke="${shirt}" stroke-width="20" stroke-linecap="round"/>`);
  // neck and body
  o.push(`<rect x="86" y="146" width="28" height="40" rx="12" fill="${skin}"/>`);
  o.push(`<path d="M42 252 Q42 186 100 178 Q158 186 158 252 Z" fill="${shirt}"/>`);
  if (L.trim) o.push(`<path d="M80 182 L100 214 L120 182" stroke="${L.trim}" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M100 214 L100 252" stroke="${L.trim}" stroke-width="6"/>`);
  else o.push(`<path d="M84 182 Q100 196 116 182" stroke="${dark}" stroke-width="4" fill="none"/>`);
  // head and ears
  o.push(`<ellipse cx="50" cy="104" rx="9" ry="13" fill="${skin}"/><ellipse cx="150" cy="104" rx="9" ry="13" fill="${skin}"/>`);
  o.push(`<ellipse cx="100" cy="98" rx="50" ry="57" fill="${skin}"/>`);
  // stubble / beards that sit under the features
  const jaw = "M52 106 Q54 160 100 166 Q146 160 148 106 Q146 130 132 138 Q116 148 100 148 Q84 148 68 138 Q54 130 52 106 Z";
  if (L.beard === "short") o.push(`<path d="${jaw}" fill="${bc}"/>`);
  if (L.beard === "stubble") o.push(`<path d="${jaw}" fill="${bc}" opacity=".45"/>`);
  if (L.beard === "mo") o.push(`<path d="${jaw}" fill="${bc}" opacity=".18"/>`);
  if (L.beard === "long") o.push(`<path d="M56 112 Q60 150 80 160 Q84 206 100 240 Q116 206 120 160 Q140 150 144 112 Q132 140 100 146 Q68 140 56 112 Z" fill="${bc}"/><path d="M92 170 Q96 205 100 230 M108 170 Q104 205 100 230" stroke="#6d6d6d" stroke-width="3" fill="none"/><path d="M90 150 Q100 175 110 150" fill="#5a5a5a"/>`);
  // cheeks, brows, eyes, nose
  o.push(`<circle cx="70" cy="120" r="8" fill="#ff7b7b" opacity=".22"/><circle cx="130" cy="120" r="8" fill="#ff7b7b" opacity=".22"/>`);
  const browC = L.hair === "bald" ? bc : hc;
  if (mood === "sad") o.push(`<path d="M72 90 Q82 84 90 82" stroke="${browC}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M128 90 Q118 84 110 82" stroke="${browC}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
  else o.push(`<path d="M72 86 Q81 ${mood === "cheer" ? 78 : 81} 90 85" stroke="${browC}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M110 85 Q119 ${mood === "cheer" ? 78 : 81} 128 86" stroke="${browC}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
  if (mood === "cheer") o.push(`<path d="M75 103 Q82 94 89 103" stroke="#2a2320" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M111 103 Q118 94 125 103" stroke="#2a2320" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  else o.push(`<ellipse cx="82" cy="101" rx="4.6" ry="6.4" fill="#2a2320"/><ellipse cx="118" cy="101" rx="4.6" ry="6.4" fill="#2a2320"/><circle cx="83.5" cy="98.5" r="1.5" fill="#fff"/><circle cx="119.5" cy="98.5" r="1.5" fill="#fff"/>`);
  o.push(`<path d="M96 110 Q100 117 104 110" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  // moustaches, then the mouth on top
  if (L.beard === "short" || L.beard === "stubble" || L.beard === "mo") o.push(`<path d="M82 125 Q100 114 118 125 Q109 129 100 126 Q91 129 82 125 Z" fill="${bc}"/>`);
  if (L.beard === "long") o.push(`<path d="M80 126 Q100 114 120 126 Q110 132 100 128 Q90 132 80 126 Z" fill="#5f5f5f"/>`);
  if (mood === "cheer") o.push(`<path d="M86 130 Q100 152 114 130 Z" fill="#7a2e2e"/><path d="M90 131 L110 131" stroke="#fff" stroke-width="3"/>`);
  else if (mood === "sad") o.push(`<path d="M88 140 Q100 131 112 140" stroke="#7a2e2e" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  else if (mood === "think") o.push(`<path d="M92 136 Q100 133 108 136" stroke="#7a2e2e" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  else o.push(`<path d="M88 132 Q100 142 112 132" stroke="#7a2e2e" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  // glasses
  if (L.glasses === "dark") o.push(`<rect x="65" y="89" width="32" height="25" rx="9" fill="rgba(255,255,255,.12)" stroke="#1b1b1b" stroke-width="4.5"/><rect x="103" y="89" width="32" height="25" rx="9" fill="rgba(255,255,255,.12)" stroke="#1b1b1b" stroke-width="4.5"/><path d="M97 99 Q100 95 103 99" stroke="#1b1b1b" stroke-width="4" fill="none"/><path d="M65 98 L52 96 M135 98 L148 96" stroke="#1b1b1b" stroke-width="4"/>`);
  if (L.glasses === "round") o.push(`<circle cx="82" cy="101" r="15" fill="rgba(255,255,255,.12)" stroke="#bda7cf" stroke-width="3.5"/><circle cx="118" cy="101" r="15" fill="rgba(255,255,255,.12)" stroke="#bda7cf" stroke-width="3.5"/><path d="M97 100 Q100 96 103 100" stroke="#bda7cf" stroke-width="3" fill="none"/><path d="M67 99 L52 96 M133 99 L148 96" stroke="#bda7cf" stroke-width="3"/>`);
  if (L.glasses === "thin") o.push(`<rect x="67" y="91" width="30" height="21" rx="7" fill="rgba(255,255,255,.1)" stroke="#5a5a5a" stroke-width="2.6"/><rect x="103" y="91" width="30" height="21" rx="7" fill="rgba(255,255,255,.1)" stroke="#5a5a5a" stroke-width="2.6"/><path d="M97 99 Q100 96 103 99 M67 98 L52 96 M133 98 L148 96" stroke="#5a5a5a" stroke-width="2.6" fill="none"/>`);
  // hair on top
  const H = {
    short: "M50 98 Q44 40 100 34 Q156 40 150 98 Q147 70 128 62 Q104 52 80 60 Q58 68 50 98 Z",
    crop: "M52 92 Q52 44 100 40 Q148 44 148 92 Q144 66 124 60 Q100 54 76 60 Q56 66 52 92 Z",
    swept: "M48 98 Q42 36 106 32 Q162 38 152 98 Q150 66 128 56 Q100 46 74 58 Q56 68 48 98 Z",
    curly: "M48 100 Q46 38 100 34 Q154 38 152 100 Q140 62 104 58 Q70 60 48 100 Z",
    bun: "M50 96 Q50 42 100 40 Q150 42 150 96 Q146 64 100 58 Q54 64 50 96 Z",
  };
  if (H[L.hair]) o.push(`<path d="${H[L.hair]}" fill="${hc}"/>`);
  if (L.hair === "swept") o.push(`<path d="M68 52 Q98 16 144 44 Q112 36 68 52 Z" fill="${hc}"/>`);
  if (L.hair === "curly") [[56,64],[74,46],[100,40],[126,46],[144,64]].forEach(([x, y]) => o.push(`<circle cx="${x}" cy="${y}" r="12" fill="${hc}"/>`));
  if (L.hair === "bun") o.push(`<path d="M100 42 L100 58" stroke="${dark}" stroke-width="2.5"/>`);
  if (L.hair === "bald") o.push(`<path d="M72 60 Q90 46 114 50" stroke="#fff" stroke-width="5" opacity=".45" fill="none" stroke-linecap="round"/>`);
  if (L.hair === "capback") {
    const cc = L.capColor || "#666";
    o.push(`<path d="M50 98 L50 78 L60 76 L60 98 Z M150 98 L150 78 L140 76 L140 98 Z" fill="${hc}"/>`);
    o.push(`<path d="M47 84 Q46 28 100 28 Q154 28 153 84 Z" fill="${cc}"/><path d="M47 80 Q100 68 153 80 L153 88 Q100 76 47 88 Z" fill="rgba(0,0,0,.25)"/>`);
    o.push(`<path d="M86 86 Q100 66 114 86 Z" fill="${hc}"/><path d="M100 28 L100 44" stroke="rgba(0,0,0,.2)" stroke-width="3"/>`);
  }
  // headset / headphones
  if (L.extra === "headset") o.push(`<path d="M44 102 Q42 26 100 24 Q158 26 156 102" stroke="#2b2b2b" stroke-width="7" fill="none"/><rect x="36" y="90" width="18" height="30" rx="7" fill="#2b2b2b"/><rect x="146" y="90" width="18" height="30" rx="7" fill="#2b2b2b"/><path d="M46 118 Q54 146 82 142" stroke="#2b2b2b" stroke-width="4" fill="none"/><circle cx="84" cy="141" r="5" fill="#2b2b2b"/>`);
  if (L.extra === "headphones") o.push(`<path d="M42 100 Q40 22 100 20 Q160 22 158 100" stroke="#1d1d1d" stroke-width="10" fill="none"/><ellipse cx="42" cy="106" rx="14" ry="22" fill="#1d1d1d"/><ellipse cx="158" cy="106" rx="14" ry="22" fill="#1d1d1d"/><ellipse cx="42" cy="106" rx="6" ry="12" fill="#444"/><ellipse cx="158" cy="106" rx="6" ry="12" fill="#444"/>`);
  if (hat) o.push(`<path d="M50 66 Q70 4 132 12 Q164 18 168 58 L156 62 Q154 36 134 30 Q150 50 150 66 Z" fill="#d62828"/><path d="M44 62 Q100 46 156 62 L156 76 Q100 60 44 76 Z" fill="#fff"/><circle cx="164" cy="60" r="11" fill="#fff"/>`);
  return `<svg class="mii mood-${mood}" viewBox="0 0 200 252" xmlns="http://www.w3.org/2000/svg">${o.join("")}</svg>`;
}

/* ---------------- 7. TEAM STREAK ----------------
   Answer multiple-choice trivia to move a teammate through their scenario.
   Strict: STREAK_GOAL correct answers in a row within the session time. The first wrong answer
   (or running out of time on a question) ends the run. One 50:50 lifeline and one skip per game.
   The animated world comes from scenes/ (Scenes.create); this code only tells it what happened. */
const STREAK_GOAL = { 3: 5, 5: 8 };    // minutes -> correct answers in a row needed
const STREAK_Q_SECS = 20;              // seconds to answer each question
/* Run mode: the same scenes, but a wrong answer (or a time-out) only sets the team back one step.
   Questions mix trivia, Emoji Decoder, Famous Features eyes and Zoom Out close-ups. Emoji and eyes questions are
   open (no options, which would give them away): the team calls it out, the host shows the answer and marks it. */
const RUN_GOAL = { 3: 6, 5: 10 };      // minutes -> steps needed in Run mode
const RUN_KINDS = ["trivia", "emoji", "face", "zoom"];
const RUN_WORD = { movie: "movie", tv: "TV show", song: "song", phrase: "saying", aussie: "Aussie thing", xmas: "Christmas thing" };
const streakGoal = (mode, mins) => (mode === "run" ? RUN_GOAL : STREAK_GOAL)[mins] || (mode === "run" ? 6 : 5);
// Three wrong options from a pool, never the right answer and never duplicates.
const runOthers = (pool, right, key, prefer) => {
  const names = new Set([right]); const out = [];
  for (const src of [prefer ? pool.filter(prefer) : [], pool]) for (const y of shuffle(src.slice())) {
    const v = key(y); if (out.length < 3 && !names.has(v)) { names.add(v); out.push(v); }
  }
  return out;
};
const pad = (b, k) => { const [x, y, w, h] = b, dx = w * k, dy = h * k; const nx = Math.max(0, x - dx), ny = Math.max(0, y - dy); return [nx, ny, Math.min(1 - nx, w + dx * 2), Math.min(1 - ny, h + dy * 2)]; };
// Builds one Run question: {c, q, a:[right, wrong x3], f, emoji?, img?, box?, focus?}
const runQuestion = (kind) => {
  if (kind === "emoji") {
    const pool = xmasPick(EMOJI_PUZZLES, XMAS_EMOJI_PUZZLES), x = App.deck("run-emoji", pool, y => y.a).next();
    return { c: `🧩 Emoji decoder · ${catLabel(x)}`, q: `Which ${RUN_WORD[x.c] || "one"} is this?`, emoji: x.e, open: true, a: [x.a, ...runOthers(pool, x.a, y => y.a, y => y.c === x.c)], f: `${x.e} = ${x.a}` };
  }
  if (kind === "face") {
    const pool = celebPool(); if (pool.length < 4) return null;
    const x = App.deck("run-face", pool, y => y.n).next();
    return { c: "🕵️ Famous features", q: "Whose eyes are these?", open: true, img: celebImg(x.photo), box: pad(x.eyes, .18), a: [x.n, ...runOthers(pool, x.n, y => y.n)], f: `${x.n}: ${x.m}`, credit: x.credit };
  }
  if (kind === "zoom") {
    const pool = zoomPhotoPool(); if (pool.length < 4) return null;
    const x = App.deck("run-zoom", pool, y => y.a).next();
    return { c: "🔍 Zoom in", q: "What's this close-up?", open: true, img: zoomImg(x.photo), focus: rand(x.focus), a: [x.a, ...runOthers(pool, x.a, y => y.a)], f: `It's ${/^[aeiou]/i.test(x.a) ? "an" : "a"} ${x.a.toLowerCase()}!`, credit: x.credit };
  }
  const pool = S.xmas ? TRIVIA.concat(XMAS_TRIVIA) : TRIVIA;
  return App.deck("trivia", pool, x => x.q).next();
};
// The teammate as a picture: the new rigged character when there is one, else the old flat avatar.
const MOODS = { cheer: "happy", idle: "idle", sad: "sad", think: "focused" };
const drawTeammate = (t, mood = "idle", hat = false, bust = false) =>
  typeof Rig !== "undefined" && typeof PEOPLE !== "undefined" && PEOPLE[t.id] ? Rig.figure(PEOPLE[t.id], MOODS[mood] || mood, { hat, bust }) : drawMii(t.look, mood, hat);
const pickTeammate = (fixedId) => {
  if (fixedId) return TEAM.find(t => t.id === fixedId) || TEAM[0];
  const pool = TEAM.filter(t => t.id !== S.lastStreakPerson);
  const p = rand(pool.length ? pool : TEAM); S.lastStreakPerson = p.id; saveSettings(); return p;
};
const streakStations = (p, goal) => stationIndexes(p.stations.length, goal).map(i => p.stations[i]); // spread out, always ending on the goal
// step = stations reached. lost = the station just given back in Run mode (flashes orange).
const streakTrack = (p, goal, step, justDone, lost = -1) => {
  const st = streakStations(p, goal), cols = goal > 6 ? 5 : 3;
  return `<div class="tsTrack" style="grid-template-columns:repeat(${cols},1fr)">${st.map((s, i) => {
    const cls = i < step ? "done" : i === step ? "next" : "todo";
    return `<div class="tsNode ${cls} ${i === justDone ? "pop" : ""} ${i === lost ? "lost" : ""}"><span class="emoji">${s.e}</span><small>${esc(s.l)}</small>${i < step ? `<b class="tick">✓</b>` : ""}</div>`;
  }).join("")}</div>`;
};
GAME_DEFS.streak = {
  id: "streak", name: "Team Streak", icon: "🏆", color: "#f2b705",
  desc: "Answer trivia as a team to help a teammate reach their goal.",
  rules: ["Answer trivia together. Every correct answer moves your teammate one step closer to their goal.",
          "Streak: the first wrong answer ends it. Run: a wrong answer sets you back one step."],
  keys: [["1–4", "Answer"], ["Space", "Next / show answer"], ["Y / N", "Mark emoji, eyes & close-up answers (Run)"], ["H", "50:50"]],
  intro(s) {
    const p = s.streakCfg.person, goal = s.streakCfg.goal, t = s.cfg.total, run = s.streakCfg.mode === "run";
    const within = t % 60 === 0 ? `${t / 60} minutes` : `the ${fmtTime(t)} left`;
    return `<div class="tsIntro">
      <div class="tsIntroMii">${drawTeammate(p, "cheer", S.xmas)}</div>
      <div class="tsIntroText"><div class="tsKicker">🏆 Team Streak</div>
        <h1>Help ${esc(p.name)} ${esc(p.goal)}!</h1>
        <div class="rules">${run
          ? `<div>🏃 <b>Run:</b> climb <b>${goal} steps</b> within <b>${within}</b>.</div><div>Right answer: up one. Wrong answer: back one. Pass as often as you like. One 50:50.</div>`
          : `<div>Get <b>${goal} in a row</b> within <b>${within}</b>.</div><div>One wrong answer and it's over. One 50:50 and one skip.</div>`}</div>
        <div class="tsIntroTrack" style="background:linear-gradient(140deg,${p.scene},${p.sceneTo})">${streakTrack(p, goal, 0, -1)}</div>
        <button class="btn primary big" id="startbtn">Let's go ▶ <kbd>Space</kbd></button></div></div>`;
  },
  create() {
    let p, goal, step = 0, best = 0, q, opts = [], correct = 0, phase = "ask", remain = 0, nextIn = 0,
      lifeline = true, skipLeft = 1, removed = [], asked = 0, right = 0, lastTick = 99, qNo = 0, sc = null, hurried = false,
      run = false, cur = 0, kinds = [];
    const meter = (justDone = -1, lost = -1) => {
      $("#tsTrackWrap").innerHTML = streakTrack(p, goal, step, justDone, lost);
      // Progress is shown once: a badge on the scene plus the station track under it.
      const bd = $("#tsBadge"); bd.innerHTML = `<span class="emoji">⭐</span> ${step} / ${goal}`;
      if (justDone >= 0) { bd.classList.remove("bump"); void bd.offsetWidth; bd.classList.add("bump"); }
    };
    // Fallback (no scene engine): the old flat avatar with a speech bubble.
    const flat = (mood, bubble) => {
      const m = $("#tsMii"); if (!m) return;
      m.innerHTML = drawMii(p.look, mood, S.xmas);
      if (bubble != null) { const b = $("#tsBubble"); b.textContent = bubble; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); }
    };
    const controls = () => {
      const C = $("#tsActs"); if (!C) return;
      if (phase === "ask" && q.open) C.innerHTML = `<button class="btn good" data-s="yes">✅ Got it <kbd>Y</kbd></button><button class="btn primary big" data-s="show">👀 Show answer <kbd>Space</kbd></button><button class="btn small ghost" data-s="skip">⏭ Pass <kbd>→</kbd></button>`;
      else if (phase === "check") C.innerHTML = `<button class="btn good big" data-s="yes">✅ They got it <kbd>Y</kbd></button><button class="btn bad big" data-s="no">❌ Missed it <kbd>N</kbd></button>`;
      else if (phase === "ask") C.innerHTML = `${lifeline ? `<button class="btn small ghost" data-s="5050">🎲 50:50 <kbd>H</kbd></button>` : ""}${run ? `<button class="btn small ghost" data-s="skip">⏭ Pass <kbd>→</kbd></button>` : skipLeft ? `<button class="btn small ghost" data-s="skip">⏭ Skip (1 left) <kbd>→</kbd></button>` : ""}`;
      else if (phase === "answered") C.innerHTML = `<button class="btn primary big" data-s="next">Next question ➜ <kbd>Space</kbd></button>`;
      else C.innerHTML = "";
      $$("[data-s]", C).forEach(b => b.onclick = () => act(b.dataset.s));
    };
    const bar = () => {
      const b = $("#tsTimer"); if (!b) return;
      b.style.visibility = phase === "ask" ? "visible" : "hidden";
      b.querySelector("i").style.width = clamp(remain / STREAK_Q_SECS, 0, 1) * 100 + "%"; b.classList.toggle("low", remain <= 5);
      $("#tsSecs").textContent = phase === "ask" ? Math.ceil(remain) + "s" : phase === "answered" ? `Next in ${Math.max(0, Math.ceil(nextIn))}s` : "";
    };
    // Open questions: show the answer (on Space or when time runs out), then the host marks it.
    const show = (timedOut) => {
      if (phase !== "ask" || !q.open) return;
      phase = "check"; Sound.chime();
      $("#tsOpts").innerHTML = `<div class="tsAns shown">${timedOut ? `<small>⏰ Time's up! Did they get it?</small>` : ""}<b>${esc(q.a[0])}</b></div>`;
      fit(); controls(); bar();
    };
    const mark = (ok) => {
      if (phase === "ask" && q.open && ok) show(false);
      if (phase !== "check") return;
      phase = "ask"; settle(ok, false);
    };
    const answer = (i) => {
      if (phase !== "ask" || removed.includes(i) || q.open) return;
      const ok = i === correct;
      $$(".tsOpt").forEach((b, j) => { b.classList.toggle("right", j === correct); b.classList.toggle("wrong", j === i && !ok); b.classList.toggle("dim", j !== correct && j !== i); });
      settle(ok, i < 0);
    };
    const settle = (ok, timedOut) => {
      asked++;
      App.result(ok, 1);
      cur = ok ? cur + 1 : 0; best = Math.max(best, cur);
      const credit = q.credit ? ` <span class="tsCredit">📷 ${esc(q.credit)}</span>` : "";
      if (run) {
        // Run mode: never ends on a wrong answer. Wrong = the teammate goes back one station (never below the start)
        // and has to redo it; right = forward one, exactly as in a normal run.
        const slip = !ok && step > 0;
        const msg = ok ? "✅ Correct!" : `${timedOut ? "⏰ Time's up!" : "❌ Not quite."} ${slip ? "Back one step." : "No ground to lose yet."}`;
        $("#tsFact").innerHTML = `<div class="msg ${ok ? "good" : "bad"}">${msg}</div><div class="tsFactText">💡 ${esc(q.f)}${credit}</div>`;
        fit(true);
        if (!ok) {
          Sound.bad();
          if (slip) { step--; meter(-1, step); if (sc) sc.retreat(step); else flat("sad", "Oops! Back one"); }
          else { const line = rand(["Shake it off!", "Next one!"]); if (sc) sc.say(line); else flat("sad", line); }
          phase = "answered"; nextIn = slip && sc ? 6 : 5; controls(); bar(); return;
        }
      } else {
        $("#tsFact").innerHTML = `<div class="msg ${ok ? "good" : "bad"}">${ok ? "✅ Correct!" : timedOut ? "⏰ Time's up! That ends the run." : "❌ Not quite. That ends the run."}</div><div class="tsFactText">💡 ${esc(q.f)}${credit}</div>`;
        fit(true);
      }
      if (ok) {
        right++; step++; Sound.good(); meter(step - 1);
        const won = step >= goal;
        phase = won ? "won" : "answered"; nextIn = sc ? 7 : 5; controls(); bar();
        const done = sc ? sc.advance(step) : (flat("cheer", won ? "We did it!!" : `${streakStations(p, goal)[step - 1].l} ✓`), Promise.resolve());
        if (won) Promise.all([done, new Promise(r => setTimeout(r, 2400))]).then(() => setTimeout(() => { if (App.game === this_) App.streakEnd(true); }, sc ? 900 : 0));
      } else {
        // Strict streak: the first wrong answer (or a time-out) ends the run.
        phase = "lost"; Sound.bad(); controls(); bar();
        const done = sc ? sc.fail(timedOut) : (flat("sad", timedOut ? "Too slow!" : "Noooo!"), Promise.resolve());
        Promise.all([done, new Promise(r => setTimeout(r, 2600))]).then(() => setTimeout(() => { if (App.game === this_) App.streakEnd(false); }, 1200));
      }
    };
    const fifty = () => {
      if (phase !== "ask" || !lifeline || q.open) return;
      lifeline = false; removed = shuffle([0, 1, 2, 3].filter(j => j !== correct)).slice(0, 2);
      removed.forEach(j => $$(".tsOpt")[j].classList.add("gone")); Sound.whoosh(); App.toast("🎲 50:50: two wrong answers gone"); controls();
      if (sc) sc.say("50:50, nice!");
    };
    // shrink long questions to fit: --fit scales the question and options, --fitf the fact line.
    // Overflow is measured on the question column (desktop) or the scrolling stage (phones).
    const overflows = () => {
      const box = $(".tsQ"), st = $("#stage"); if (!box) return false;
      const kids = [...box.children].filter(k => k.offsetHeight);
      const last = kids[kids.length - 1], used = kids.length ? last.offsetTop + last.offsetHeight - kids[0].offsetTop : 0; // layout size, unaffected by the pop-in animation
      return used > box.clientHeight + 1 || (st && st.scrollHeight > st.clientHeight + 1);
    };
    const fit = (factOnly) => {
      const box = $(".tsQ"); if (!box) return;
      const v = factOnly ? "--fitf" : "--fit";
      let f = factOnly ? 1 : q.q.length > 110 ? .84 : q.q.length > 80 ? .92 : 1;
      if (!factOnly) box.style.setProperty("--fitf", 1);
      box.style.setProperty(v, f);
      while (f > (factOnly ? .72 : .6) && overflows()) { f = Math.round((f - .05) * 100) / 100; box.style.setProperty(v, f); }
    };
    // Run-mode pictures: the emoji clue, or a crop of a photo (celebrity eyes / a zoomed-in close-up).
    const media = () => {
      const m = $("#tsMedia"); if (!m) return;
      if (!q.emoji && !q.img) { m.innerHTML = ""; m.style.display = "none"; return; }
      m.style.display = "";
      if (q.emoji) { m.innerHTML = `<div class="tsEmo emoji">${q.emoji}</div>`; return; }
      m.innerHTML = `<canvas class="tsPic"></canvas>`;
      const cv = m.firstChild, im = new Image(), want = q;
      im.onload = () => {
        if (!cv.isConnected || q !== want) return;
        const W = im.naturalWidth, H = im.naturalHeight; let sx, sy, sw, sh;
        if (q.box) { const [x, y, w, h] = q.box; sx = x * W; sy = y * H; sw = w * W; sh = h * H; }
        else { const sz = .4 * Math.min(W, H); sx = clamp(q.focus[0] * W - sz / 2, 0, W - sz); sy = clamp(q.focus[1] * H - sz / 2, 0, H - sz); sw = sh = sz; }
        cv.width = 480; cv.height = Math.round(480 * sh / sw);
        cv.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height); fit();
      };
      im.src = q.img;
    };
    const act = (a) => {
      if (a === "5050") fifty();
      else if (a === "show") show(false);
      else if (a === "yes") mark(true);
      else if (a === "no") mark(false);
      else if (a === "skip" && phase === "ask" && run) { App.toast("⏭ Passed"); App.nextRound(true); }
      else if (a === "skip" && phase === "ask" && skipLeft > 0) { skipLeft--; App.toast("⏭ Question skipped. No skips left"); App.nextRound(true); }
      else if (a === "next" && phase === "answered") App.nextRound();
    };
    const this_ = {
      mount(stage) {
        const s = App.session; p = s.streakCfg.person; goal = s.streakCfg.goal; run = s.streakCfg.mode === "run";
        stage.innerHTML = `<div class="tsWrap ${run ? "run" : ""}">
          <div class="tsQ"><div class="tsCat" id="tsCat"></div><div class="tsQRow"><div class="tsQText" id="tsQText"></div><div class="tsMedia" id="tsMedia"></div></div>
            <div class="tsOpts" id="tsOpts"></div>
            <div class="tsTimeRow"><div class="roundbar" id="tsTimer" style="width:100%"><i></i></div><b id="tsSecs"></b></div>
            <div class="tsActs" id="tsActs"></div>
            <div id="tsFact" class="tsFact"></div></div>
          <div class="tsScene" style="background:linear-gradient(160deg,${p.scene},${p.sceneTo})" aria-label="Help ${esc(p.name)} ${esc(p.goal)}">
            <div class="tsWorld" id="tsWorld"></div><div class="tsBadge" id="tsBadge"></div>
            <div id="tsTrackWrap" class="tsTrackMini"></div></div></div>`;
        const world = $("#tsWorld");
        SceneKit.pace = run ? 1.5 : 1;   // Run mode moves quicker, so the scene keeps up with the questions
        try { sc = Scenes.create(world, p, goal, streakStations(p, goal)); } catch (e) { console.error(e); sc = null; }
        if (sc) sc.intro();
        else { world.innerHTML = `<div class="tsHead"><div class="tsMii" id="tsMii"></div><div class="tsBubble" id="tsBubble"></div></div>`; flat("idle", rand(["Let's go team!", "You've got this!", "No pressure… 😅", "Help me out here!"])); }
        meter();
      },
      round(skipped) {
        if (run) {
          // a shuffled bag of question kinds, never the same kind twice in a row
          if (!kinds.length) { const last = this_.lastKind; kinds = shuffle(RUN_KINDS.concat(["trivia", "emoji"])); if (kinds[0] === last) kinds.push(kinds.shift()); }
          const kind = kinds.shift(); this_.lastKind = kind;
          q = runQuestion(kind) || runQuestion("trivia");
        } else q = runQuestion("trivia");
        const order = shuffle([0, 1, 2, 3]); opts = order.map(i => q.a[i]); correct = order.indexOf(0);
        phase = "ask"; remain = STREAK_Q_SECS; removed = []; lastTick = 99; qNo++; hurried = false;
        $("#tsCat").textContent = `${q.c} · Question ${qNo}`;
        $("#tsQText").textContent = q.q;
        $("#tsOpts").innerHTML = q.open ? `<div class="tsAns">🗣️ Call it out!</div>` : opts.map((t, i) => `<button class="tsOpt" data-i="${i}"><span class="k">${i + 1}</span><span>${esc(t)}</span></button>`).join("");
        $$(".tsOpt").forEach(b => b.onclick = () => answer(+b.dataset.i));
        $("#tsFact").innerHTML = ""; media(); fit();
        const qt = $("#tsQText"); qt.style.animation = "none"; void qt.offsetWidth; qt.style.animation = "";
        if (sc) { sc.think(); if (skipped) sc.say("Skip it!"); }
        else flat("think", skipped ? "Skip it!" : null);
        Host.set({ game: "Team Streak", answer: q.open ? q.a[0] : `${correct + 1}. ${q.a[0]}`, detail: q.emoji ? `${q.q} ${q.emoji}` : q.q });
        bar(); controls();
      },
      frame(dt) {
        if (phase === "ask") {
          remain -= dt / 1000; const s = Math.ceil(remain);
          if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
          if (remain <= 5 && !hurried) { hurried = true; if (sc) sc.hurry(); }
          if (remain <= 0) { remain = 0; if (q.open) show(true); else answer(-1); }
          bar();
        } else if (phase === "answered") {
          nextIn -= dt / 1000; bar();
          if (nextIn <= 0) App.nextRound();
        }
      },
      onSpace() { act(phase === "ask" && q.open ? "show" : "next"); },
      onSkip() { act("skip"); },
      onHint() { fifty(); },
      onKey(k) {
        if (q && q.open && (phase === "ask" || phase === "check")) {
          if (k === "y") { mark(true); return true; }
          if (k === "n" && phase === "check") { mark(false); return true; }
          if (k === "enter") { act(phase === "ask" ? "show" : "yes"); return true; }
        }
        if (/^[1-4]$/.test(k) && phase === "ask") { answer(+k - 1); return true; } return false;
      },
      pickingNumbers: () => phase === "ask" && !q.open,
      stats: () => ({ step, goal, asked, right, best, person: p, run }),
      destroy() { phase = "done"; if (sc) { sc.destroy(); sc = null; } },
    };
    return this_;
  },
};

// Home-screen order (also the 1–9 number keys). New games go first; their code lives in src/games/.
const GAME_ORDER = ["spot", "five", "year", "zoom", "decoder", "hl", "odd", "draw", "celeb"];

/* =====================================================================
   APP SHELL: screens, session timer, scoreboard, keyboard
   ===================================================================== */
const App = {
  screen: "home", session: null, game: null, gameDef: null, paused: false, modal: null,
  stageEl: null, controlsEl: null, lastTs: 0,

  applyTheme() {
    document.documentElement.dataset.theme = S.dark ? "dark" : "light";
    document.documentElement.dataset.xmas = S.xmas ? "1" : "0";
    Snow.update();
  },
  toggleXmas() { S.xmas = !S.xmas; saveSettings(); this.applyTheme(); if (S.xmas) Sound.jingle(); this.home();
    this.toast(S.xmas ? "🎄 Christmas mode on. Ho ho ho!" : "Christmas mode off"); },
  init() {
    this.applyTheme();
    this.renderUtil(); this.home();
    document.addEventListener("keydown", e => this.onKey(e));
    ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => Sound.init(), { passive: true }));
    document.addEventListener("fullscreenchange", () => this.renderUtil());
    document.addEventListener("pointerdown", e => { if (this._menu && !e.target.closest("#utilbar")) this.closeMenu(); });
    setInterval(() => this.tickTimer(), 200);
    const loop = (ts) => { const dt = this.lastTs ? Math.min(100, ts - this.lastTs) : 16; this.lastTs = ts;
      if (this.screen === "game" && this.game && !this.paused) { try { this.game.frame(dt); } catch (e) { console.error(e); } }
      requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  },

  /* ---------- utility bar ---------- */
  renderUtil() {
    const fs = !!document.fullscreenElement, el = $("#utilbar");
    if (this.screen === "home") {
      this._menu = false;
      el.innerHTML = `
      <button class="btn icon" title="Fullscreen (F)" data-u="fs"><span class="emoji">${fs ? "🗗" : "⛶"}</span></button>
      <button class="btn icon" title="Mute (M)" data-u="mute"><span class="emoji">${S.mute ? "🔇" : "🔊"}</span></button>
      <button class="btn icon" title="Dark mode" data-u="dark"><span class="emoji">${S.dark ? "☀️" : "🌙"}</span></button>
      <button class="btn icon ${S.legendPin ? "on" : ""}" title="Keyboard keys (K)" data-u="keys"><span class="emoji">⌨️</span></button>
      <button class="btn icon" title="Host answers: private pop-up (A)" data-u="host"><span class="emoji">🔑</span></button>
      <button class="btn icon" title="Settings" data-u="settings"><span class="emoji">⚙️</span></button>`;
    } else {
      // In a game everything the host rarely needs lives behind one button, so the play area stays clear.
      const s = this.session, timed = this.screen === "game" && s && !s.untimed;
      const item = (u, ic, label, key, on) => `<button class="umi ${on ? "on" : ""}" data-u="${u}" role="menuitem"><span class="emoji">${ic}</span><span>${label}</span>${key ? `<kbd>${key}</kbd>` : ""}</button>`;
      el.innerHTML = `<button class="btn icon umore ${this._menu ? "open" : ""}" data-u="menu" title="Host menu" aria-haspopup="menu" aria-expanded="${!!this._menu}">⋯</button>
        <div class="umenu" role="menu" ${this._menu ? "" : "hidden"}>
          ${timed ? `<div class="umrow">${item("minus", "⏪", "−30s")}${item("plus", "⏩", "+30s")}</div>` : ""}
          ${item("fs", fs ? "🗗" : "⛶", fs ? "Exit fullscreen" : "Fullscreen", "F")}
          ${item("mute", S.mute ? "🔇" : "🔊", S.mute ? "Sound off" : "Sound on", "M")}
          ${item("dark", S.dark ? "☀️" : "🌙", S.dark ? "Light mode" : "Dark mode")}
          ${item("keys", "⌨️", "Always show keys", "K", S.legendPin)}
          ${item("host", "🔑", "Host answers", "A")}
          <hr>${item("exit", "🏠", "Back to menu", "Esc")}
        </div>`;
    }
    $$("[data-u]", el).forEach(b => b.onclick = (e) => { e.stopPropagation(); this.util(b.dataset.u); });
  },
  closeMenu() { if (this._menu) { this._menu = false; this.renderUtil(); } },
  util(u) {
    if (u === "menu") { this._menu = !this._menu; this.renderUtil(); return; }
    if (u === "minus" || u === "plus") { this.adjust(u === "plus" ? 30 : -30); return; } // menu stays open for repeat taps
    if (u === "exit") { this._menu = false; this.home(); return; }
    if (u === "fs") this.fullscreen();
    if (u === "mute") { S.mute = !S.mute; saveSettings(); this.toast(S.mute ? "🔇 Sound off" : "🔊 Sound on"); }
    if (u === "dark") { S.dark = !S.dark; saveSettings(); document.documentElement.dataset.theme = S.dark ? "dark" : "light"; }
    if (u === "keys") { S.legendPin = !S.legendPin; saveSettings(); this.renderLegend(true); this.toast(S.legendPin ? "⌨️ Keys always shown" : "⌨️ Keys hidden (they show briefly on each screen)"); }
    if (u === "settings") this.settings();
    if (u === "host") Host.open();
    this._menu = false; this.renderUtil();
  },
  fullscreen() {
    try { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => this.toast("Fullscreen isn't available here. Try F11"));
      else document.exitFullscreen(); } catch (e) { this.toast("Fullscreen isn't available here. Try F11"); }
  },
  toast(msg) {
    let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t);
      t.style.cssText = "position:fixed;left:50%;top:7.4rem;transform:translateX(-50%);z-index:90;background:var(--ink);color:var(--panel);font-weight:800;font-size:1.7rem;padding:.6rem 1.4rem;border-radius:1rem;pointer-events:none;transition:opacity .3s"; }
    t.textContent = msg; t.style.opacity = 1; clearTimeout(this._tt); this._tt = setTimeout(() => t.style.opacity = 0, 1800);
  },

  /* ---------- legend ---------- */
  renderLegend(keep) {
    let el = $("#legend"); if (el) el.remove(); clearTimeout(this._legendT);
    if (!S.legendPin && keep === true) return; // just unpinned: hide now
    el = document.createElement("div"); el.id = "legend";
    let rows;
    if (this.screen === "game" && this.gameDef) {
      rows = [...this.gameDef.keys, ["→", "Skip"], ["P", "Pause"]];
      if (this.session && this.session.teams) rows.push(["1–" + this.session.teams.length, this.gameDef.id === "odd" ? "Pick / points" : "Points"]);
      rows.push(["A", "Answers"], ["Esc", "Menu"], ["K", "Keys"]);
    } else if (this.screen === "home") rows = [["1–" + GAME_ORDER.length, "Choose game"], ["S", "Surprise me"], ["X", "Mix mode"], ["C", "Christmas"], ["T", "Team Streak"], ["A", "Answers"], ["F", "Fullscreen"], ["M", "Mute"], ["K", "Hide keys"]];
    else if (this.screen === "rules") rows = [["Space", "Start"], ["Esc", "Menu"], ["F", "Fullscreen"], ["M", "Mute"], ["K", "Hide keys"]];
    else if (this.screen === "wrap") rows = [["Space", "Play again"], ["Esc", "Menu"]];
    else rows = [["Esc", "Menu"]];
    el.innerHTML = `<div class="lrow">${rows.map(r => `<span><kbd>${r[0]}</kbd> ${r[1]}</span>`).join("")}</div>`;
    document.body.appendChild(el);
    if (!S.legendPin) this._legendT = setTimeout(() => el.classList.add("fade"), this.screen === "home" ? 8000 : 6000);
  },

  /* ---------- screens ---------- */
  setScreen(name, html) {
    this.screen = name; this.paused = false; $("#pauseov") && $("#pauseov").remove();
    if (typeof gsap !== "undefined") gsap.globalTimeline.resume();
    document.body.classList.toggle("ingame", name !== "home");
    $("#app").innerHTML = html; $("#app").className = name; this._menu = false; this.renderUtil(); this.renderLegend(); Snow.update();
  },
  home() {
    if (this.game) { try { this.game.destroy(); } catch (e) {} this.game = null; }
    this.session = null; this.closeModal();
    Host.set({ game: "", answer: "Pick a game. Each answer will appear here." });
    const cards = GAME_ORDER.map((id, i) => { const g = GAME_DEFS[id];
      return `<div class="card" data-g="${id}" tabindex="0" title="${g.desc}" style="--c:${g.color}"><kbd>${i + 1}</kbd>${g.isNew ? `<span class="newtag">New</span>` : ""}<div class="ic"><span class="emoji">${g.icon}</span></div><h3>${g.name}</h3><p>${g.tag || g.desc}</p></div>`; }).join("");
    const heads = TEAM.map(t => `<div class="tsHeadMini" title="${esc(t.name)}">${drawTeammate(t, "idle", S.xmas)}<small>${esc(t.name)}</small></div>`).join("");
    this.setScreen("home", `<div class="screen">
      <header class="hero"><h1 class="title"><span class="emoji">${S.xmas ? "🎄" : "🎉"}</span> <span class="t1">Team</span> <span class="t2">Connect</span> <span class="t3">Games</span></h1>
      <div class="subtitle">${S.xmas ? "🎅 Christmas Edition: festive games to kick off the meeting!" : "Quick games to kick off the meeting. Pick one and go!"}</div></header>
      <section class="streakbanner">
        <div class="sbText"><div class="sbKicker">★ Team game</div><h2><span class="emoji">🏆</span> Team Streak</h2><p>Trivia together to help a teammate reach their goal. Streak: one wrong ends it. Run: wrong sets you back one.</p>
          <div class="sbBtns"><button class="btn primary big" data-ts="3"><span class="emoji">⏱️</span> 3 min <kbd>T</kbd></button><button class="btn primary big" data-ts="5"><span class="emoji">⏱️</span> 5 min</button></div></div>
        <div class="sbStage"><div class="sbHeads">${heads}</div></div>
      </section>
      <div class="sectionhead"><h2><span class="emoji">⚡</span> Mini games</h2><div class="minibtns">
        <button class="btn" data-h="surprise"><span class="emoji">🎲</span> Surprise me <kbd>S</kbd></button>
        <button class="btn" data-h="mix"><span class="emoji">🔀</span> Mix it up <kbd>X</kbd></button>
        <button class="btn ${S.xmas ? "on" : ""}" data-h="xmas"><span class="emoji">🎄</span> Christmas ${S.xmas ? "on" : "off"} <kbd>C</kbd></button></div></div>
      <div class="cards">${cards}</div></div>`);
    $$("[data-ts]").forEach(b => b.onclick = () => this.streakSetup(+b.dataset.ts));
    $$(".card").forEach(c => c.onclick = () => this.setup({ mode: "single", game: c.dataset.g }));
    $$("[data-h]").forEach(b => b.onclick = () => b.dataset.h === "surprise" ? this.surprise() : b.dataset.h === "xmas" ? this.toggleXmas() : this.setup({ mode: "mix" }));
  },
  surprise() {
    const cards = $$(".card"); if (!cards.length) return;
    const target = Math.floor(Math.random() * cards.length); let i = 0, steps = 12 + target;
    const spin = () => {
      cards.forEach(c => c.style.outline = ""); const c = cards[i % cards.length];
      c.style.outline = ".5rem solid var(--sun)"; Sound.tick();
      if (i < steps) { i++; setTimeout(spin, 60 + i * 9); }
      else { Sound.chime(); setTimeout(() => { c.style.outline = ""; this.setup({ mode: "single", game: c.dataset.g }); }, 450); }
    };
    spin();
  },

  /* ---------- modal helpers ---------- */
  openModal(html, onKey) {
    this.closeModal();
    const w = document.createElement("div"); w.className = "modalwrap"; w.innerHTML = `<div class="modal">${html}</div>`;
    w.addEventListener("pointerdown", e => { if (e.target === w) this.closeModal(); });
    document.body.appendChild(w); this.modal = { el: w, onKey };
    return w;
  },
  closeModal() { if (this.modal) { this.modal.el.remove(); this.modal = null; } },

  /* ---------- session setup ---------- */
  setup(opts) {
    const st = { mode: opts.mode || "single", game: opts.game || GAME_ORDER[0], mix: (S.mix || []).filter(g => GAME_DEFS[g]).slice(0, 3),
      minutes: S.minutes, custom: S.customMin, scoring: S.scoring, teams: S.teams, challenge: S.celebChallenge != null ? S.celebChallenge : 10 };
    if (st.mode === "mix" && st.mix.length < 2) st.mix = ["zoom", "decoder"];
    const draw = () => {
      const gchips = GAME_ORDER.map(id => { const g = GAME_DEFS[id];
        const on = st.mode === "single" ? st.game === id : st.mix.includes(id);
        const dis = st.mode === "mix" && !on && st.mix.length >= 3;
        const ord = st.mode === "mix" && on ? ` <b>#${st.mix.indexOf(id) + 1}</b>` : "";
        return `<button class="chip ${on ? "on" : ""} ${dis ? "dis" : ""}" data-sg="${id}"><span class="emoji">${g.icon}</span> ${g.name}${ord}</button>`; }).join("");
      const lens = [2, 3, 4, 5].map(m => `<button class="chip ${st.minutes === m ? "on" : ""}" data-sm="${m}">${m} min</button>`).join("");
      const per = st.mode === "mix" && st.minutes !== 0 && st.mix.length ? ` · about ${fmtTime(this.totalSecs(st) / st.mix.length)} per game` : "";
      w.querySelector(".modal").innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap"><h2 style="margin:0">${st.mode === "mix" ? "🔀 Mix it up" : `<span class="emoji">${GAME_DEFS[st.game].icon}</span> ${GAME_DEFS[st.game].name}`}</h2>
        <div class="row" style="margin:0"><button class="chip ${st.mode === "single" ? "on" : ""}" data-mode="single">🎯 One game</button><button class="chip ${st.mode === "mix" ? "on" : ""}" data-mode="mix">🔀 Mix 2–3 games</button></div></div>
        <div class="lbl">${st.mode === "mix" ? "Tick 2 or 3 games (played in this order)" : "Game"}</div>
        <div class="row">${gchips}</div>
        ${st.mode === "single" && st.game === "celeb" ? `<div class="lbl">Challenge</div><div class="row">
          <button class="chip ${st.challenge === 10 ? "on" : ""}" data-ch="10">🔟 10 faces</button>
          <button class="chip ${st.challenge === 15 ? "on" : ""}" data-ch="15">⭐ 15 faces</button>
          <button class="chip ${!st.challenge ? "on" : ""}" data-ch="0">🎲 Free play (choose a length)</button></div>
          ${st.challenge ? `<div class="note">Up to ${3 * (S.celebFeatSecs || 20)}s per face. A stopwatch runs, and the wrap-up shows your score and average guess time.</div>` : ""}` : ""}
        <div class="${this.isChallenge(st) ? "hidden" : ""}">
        <div class="lbl">Session length <span class="note" style="text-transform:none;letter-spacing:0">${st.minutes === 0 ? "· play until you press Esc" : `· total ${fmtTime(this.totalSecs(st))}${per}`}</span></div>
        <div class="row">${lens}
          <button class="chip ${st.minutes === -1 ? "on" : ""}" data-sm="-1">Custom</button>
          <input class="txt num" id="custmin" type="number" min="1" max="60" step="0.5" value="${st.custom}" ${st.minutes === -1 ? "" : "disabled"}> <span class="note">min</span>
          <button class="chip ${st.minutes === 0 ? "on" : ""}" data-sm="0">∞ No timer</button></div></div>
        <div class="lbl">Scoring</div>
        <div class="row"><button class="chip ${st.scoring === "group" ? "on" : ""}" data-sc="group">🔥 Group mode (team streak)</button><button class="chip ${st.scoring === "teams" ? "on" : ""}" data-sc="teams">🏆 Teams mode</button></div>
        ${st.scoring === "teams" ? `<input class="txt" style="width:100%" id="teamnames" placeholder="2–6 names, separated by commas" value="${esc(st.teams.split(/[\n,]+/).map(x => x.trim()).filter(Boolean).join(", "))}"><div class="note" style="margin-top:.3rem">2–6 names or teams, separated by commas. Award points by clicking a name or pressing its number key.</div>` : ""}
        <div class="foot"><button class="btn" data-x="cancel">Cancel <kbd>Esc</kbd></button><span id="seterr" class="note" style="color:var(--bad)"></span><button class="btn primary big" data-x="go">Let's play ▶ <kbd>Enter</kbd></button></div>`;
      const m = w.querySelector(".modal");
      $$("[data-mode]", m).forEach(b => b.onclick = () => { st.mode = b.dataset.mode; if (st.mode === "mix" && st.mix.length < 2) st.mix = [st.game, GAME_ORDER.find(g => g !== st.game)]; draw(); });
      $$("[data-sg]", m).forEach(b => b.onclick = () => { const id = b.dataset.sg;
        if (st.mode === "single") st.game = id;
        else if (st.mix.includes(id)) st.mix = st.mix.filter(x => x !== id); else if (st.mix.length < 3) st.mix.push(id);
        draw(); });
      $$("[data-ch]", m).forEach(b => b.onclick = () => { st.challenge = +b.dataset.ch; draw(); });
      $$("[data-sm]", m).forEach(b => b.onclick = () => { st.minutes = +b.dataset.sm; draw(); if (st.minutes === -1) $("#custmin").focus(); });
      $$("[data-sc]", m).forEach(b => b.onclick = () => { if (st.scoring === "teams") st.teams = $("#teamnames").value; st.scoring = b.dataset.sc; draw(); if (st.scoring === "teams") $("#teamnames").focus(); });
      const cm = $("#custmin", m); cm.oninput = () => { st.custom = parseFloat(cm.value) || 1; };
      const tn = $("#teamnames", m); if (tn) tn.oninput = () => st.teams = tn.value;
      $("[data-x=cancel]", m).onclick = () => this.closeModal();
      $("[data-x=go]", m).onclick = go;
    };
    const go = () => {
      const tn = $("#teamnames"); if (tn) st.teams = tn.value;
      const err = $("#seterr");
      if (st.mode === "mix" && st.mix.length < 2) { err.textContent = "Tick at least 2 games"; return; }
      let teams = null;
      if (st.scoring === "teams") {
        const names = st.teams.split(/[\n,]+/).map(s => s.trim()).filter(Boolean).slice(0, 6);
        if (names.length < 2) { err.textContent = "Enter at least 2 team names"; return; }
        teams = names.map(n => ({ name: n.slice(0, 24), score: 0 }));
      }
      Object.assign(S, { mode: st.mode, minutes: st.minutes, customMin: st.custom, scoring: st.scoring, teams: st.teams });
      if (st.mode === "mix") S.mix = st.mix; saveSettings();
      this.closeModal();
      if (st.mode === "single" && st.game === "celeb") S.celebChallenge = st.challenge; saveSettings();
      this.startSession({ games: st.mode === "mix" ? st.mix.slice() : [st.game], total: this.totalSecs(st), teams, roundLimit: this.isChallenge(st) ? st.challenge : 0 });
    };
    const w = this.openModal("", (k, e) => {
      if (k === "escape") { this.closeModal(); return true; }
      if (k === "enter") { go(); return true; }
      return false;
    });
    draw();
  },
  streakSetup(mins) {
    const st = { mins: mins || S.streakMins || 3, who: "", mode: S.streakMode || "streak" };
    const w = this.openModal("", (k) => { if (k === "escape") { this.closeModal(); return true; } if (k === "enter") { go(); return true; } return false; });
    const go = () => { S.streakMins = st.mins; S.streakMode = st.mode; saveSettings(); this.closeModal(); this.startStreak(st.mins, st.who, 0, st.mode); };
    const draw = () => {
      w.querySelector(".modal").innerHTML = `<h2>🏆 Team Streak</h2>
        <div class="lbl">Which mode?</div><div class="row"><button class="chip ${st.mode === "streak" ? "on" : ""}" data-md="streak">🔥 Streak: one wrong ends it</button><button class="chip ${st.mode === "run" ? "on" : ""}" data-md="run">🏃 Run: wrong = back one step</button></div>
        <div class="note" style="margin:-.2rem 0 .4rem">${st.mode === "run" ? "Run mixes trivia, emoji puzzles, famous eyes and close-up photos. The run never dies: keep climbing until the clock runs out." : "Classic trivia. The first wrong answer ends the run."}</div>
        <div class="lbl">How long?</div><div class="row">${[3, 5].map(m => `<button class="chip ${st.mins === m ? "on" : ""}" data-m="${m}">⏱️ ${m} minutes · ${streakGoal(st.mode, m)} ${st.mode === "run" ? "steps" : "in a row"}</button>`).join("")}</div>
        <div class="lbl">Who are we helping?</div>
        <div class="tsPick"><button class="tsPickOne ${st.who === "" ? "on" : ""}" data-w=""><div class="tsPickIc emoji">🎲</div><small>Random</small></button>
          ${TEAM.map(t => `<button class="tsPickOne ${st.who === t.id ? "on" : ""}" data-w="${t.id}">${drawTeammate(t, "idle", S.xmas, true)}<small>${esc(t.name)}</small></button>`).join("")}</div>
        <div class="note" style="margin-top:.6rem">${st.who ? `Help ${esc(TEAM.find(t => t.id === st.who).name)} ${esc(TEAM.find(t => t.id === st.who).goal)}.` : "A random teammate (not the same as last time)."} Each question has ${STREAK_Q_SECS} seconds.</div>
        <div class="foot"><button class="btn" data-x="cancel">Cancel <kbd>Esc</kbd></button><button class="btn primary big" data-x="go">Let's play ▶ <kbd>Enter</kbd></button></div>`;
      const m = w.querySelector(".modal");
      $$("[data-m]", m).forEach(b => b.onclick = () => { st.mins = +b.dataset.m; draw(); });
      $$("[data-md]", m).forEach(b => b.onclick = () => { st.mode = b.dataset.md; draw(); });
      $$("[data-w]", m).forEach(b => b.onclick = () => { st.who = b.dataset.w; draw(); });
      $("[data-x=cancel]", m).onclick = () => this.closeModal(); $("[data-x=go]", m).onclick = go;
    };
    draw();
  },
  startStreak(mins, who, secsLeft, mode = "streak") {
    const person = pickTeammate(who);
    this.startSession({ games: ["streak"], total: secsLeft || mins * 60, teams: null, streak: { person, goal: streakGoal(mode, mins), mins, who, mode } });
  },
  streakEnd(win) {
    const s = this.session; if (!s || this.screen === "wrap") return;
    const st = this.game && this.game.stats ? this.game.stats() : { step: 0, goal: s.streakCfg.goal, asked: s.rounds, right: s.correct, best: s.best, person: s.streakCfg.person };
    s.running = false; this._wrapAt = performance.now();
    try { this.game.destroy(); } catch (e) {} this.game = null;
    const p = st.person, used = Math.max(0, s.cfg.total - this.remaining());
    // Time left on the session clock: "Play again" carries on with it (once it hits zero, the next run gets a fresh clock).
    s.leftover = s.timeUp ? 0 : Math.ceil(this.remaining());
    const againLbl = s.leftover >= 5 ? `🔁 Play again <small class="againt">${fmtTime(s.leftover)} left</small>` : `🔁 Play again <small class="againt">new ${s.streakCfg.mins}:00</small>`;
    const tt = $("#toast"); if (tt) tt.style.opacity = 0;
    if (win) Sound.good(); else Sound.chime();
    const reached = st.step ? streakStations(p, st.goal)[st.step - 1].l : "the starting line";
    this.setScreen("wrap", `<div class="screen"><div class="tsEnd">
      <div class="tsEndMii">${drawTeammate(p, win ? "cheer" : "sad", S.xmas)}</div>
      <div class="tsEndText"><div class="tsKicker">🏆 Team Streak</div>
        <h1>${win ? esc(p.win) : `So close! ${esc(p.name)} made it to ${esc(reached)}.`}</h1>
        <div class="tsIntroTrack" style="background:linear-gradient(140deg,${p.scene},${p.sceneTo})">${streakTrack(p, st.goal, st.step, -1)}</div>
        <div class="stats"><div class="stat"><b>${st.right} / ${st.asked}</b>answered correctly</div><div class="stat"><b>🔥 ${st.best}</b>best streak</div><div class="stat"><b>⏱️ ${fmtTime(used)}</b>${win ? "to win" : "played"}</div></div>
        <div class="homebtns"><button class="btn primary big" id="again">${againLbl} <kbd>Space</kbd></button><button class="btn big" id="tohome">🏠 Home <kbd>Esc</kbd></button></div></div></div></div>`);
    $("#again").onclick = () => this.again(); $("#tohome").onclick = () => this.home();
    if (win) for (let i = 0; i < 45; i++) { const c = document.createElement("div"); c.className = "confetti emoji";
      c.textContent = rand([p.finish, "🎉", "⭐", "✨", "🎊", ...p.stations.slice(0, 4).map(x => x.e)]); c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * .8 + "s";
      document.body.appendChild(c); setTimeout(() => c.remove(), 6000); }
  },
  isChallenge(st) { return st.mode === "single" && st.game === "celeb" && st.challenge > 0; },
  totalSecs(st) { if (this.isChallenge(st)) return 0; return st.minutes === 0 ? 0 : st.minutes === -1 ? Math.round(clamp(st.custom || 1, .5, 60) * 60) : st.minutes * 60; },

  /* ---------- settings ---------- */
  settings() {
    const w = this.openModal("", (k) => { if (k === "escape") { this.closeModal(); return true; } return false; });
    const draw = () => {
      const opt = (key, vals, lab) => vals.map((v, i) => `<button class="chip ${S[key] === v ? "on" : ""}" data-k="${key}" data-v="${v}">${lab[i]}</button>`).join("");
      w.querySelector(".modal").innerHTML = `<h2>⚙️ Settings</h2>
        <div class="lbl">Emoji Decoder: per-round countdown</div><div class="row">${opt("decoderTimer", [0, 15, 20, 30, 45, 60], ["Off", "15s", "20s", "30s", "45s", "60s"])}</div>
        <div class="lbl">Zoom Out: pictures</div><div class="row">${opt("zoomPics", ["photos", "mix", "emoji"], ["📷 Real photos", "🔀 Photos + emoji", "😀 Emoji"])}</div>
        <div class="lbl">Zoom Out & Draw It Back: moving to the next step</div><div class="row">${opt("stepAuto", [0, 8, 12, 15], ["✋ Manual (Space)", "Auto every 8s", "12s", "15s"])}</div>
        <div class="lbl">Famous Features: seconds per feature (forehead, smile, eyes)</div><div class="row">${opt("celebFeatSecs", [15, 20, 25, 30], ["15s", "20s", "25s", "30s"])}<button class="btn small" data-r="credits">📷 Photo credits</button></div>
        <div class="lbl">Draw It Back: line-drawing speed</div><div class="row">${opt("drawSpeed", ["slow", "normal", "fast"], ["🐢 Slow", "🚶 Normal", "🐇 Fast"])}</div>
        <div class="lbl">🎄 Christmas</div><div class="row">
          <button class="chip ${S.xmas ? "on" : ""}" data-t="xmas">🎄 Christmas mode</button>
          <button class="chip ${S.xmasMix ? "" : "on"}" data-xm="0">Christmas items only</button>
          <button class="chip ${S.xmasMix ? "on" : ""}" data-xm="1">Christmas + regular items</button>
          <button class="chip ${S.snow !== false ? "on" : ""}" data-t="snow">❄️ Snow on menus</button></div>
        <div class="lbl">Display & sound</div><div class="row">
          <button class="chip ${S.dark ? "on" : ""}" data-t="dark">🌙 Dark mode</button>
          <button class="chip ${S.mute ? "on" : ""}" data-t="mute">🔇 Mute</button>
          <button class="chip ${S.legendPin ? "on" : ""}" data-t="legendPin">⌨️ Always show keys</button>
          <button class="chip ${S.calmMotion ? "on" : ""}" data-t="calmMotion" title="Team Streak characters jump straight to each result instead of animating">🐢 Calm animations</button></div>
        <div class="lbl">No-repeat history</div>
        <div class="note" style="margin:.2rem 0 .4rem">Seen in this browser so far: ${this.historyStats()}</div>
        <div class="row"><button class="btn bad small" data-r="hist">🗑️ Reset history</button><span class="note" id="histnote">The app avoids items you've seen in recent sessions${this.storageOK() ? "." : " (browser storage is unavailable, so history only lasts this session)."}</span></div>
        <div class="foot"><span class="note">Content counts: ${SPOT_SCENES.length} spot-the-difference scenes (new every time) · ${TOP_FIVE.length} Top Five lists · ${GUESS_YEAR.length} Guess the Year sets · ${ZOOM_PHOTOS.length} zoom photos + ${ZOOM_ITEMS.length} emoji · ${EMOJI_PUZZLES.length} emoji puzzles · ${HIGHER_LOWER_DECKS.reduce((a, d) => a + d.items.length, 0)} higher/lower items · ${ODD_ONE_OUT.length} odd-one-outs · ${DRAWINGS.length} drawings · ${CELEBRITIES.length} famous faces</span><button class="btn primary" data-x="close">Done</button></div>`;
      const m = w.querySelector(".modal");
      $$("[data-k]", m).forEach(b => b.onclick = () => { const v = b.dataset.v; S[b.dataset.k] = isNaN(+v) ? v : +v; saveSettings(); draw(); });
      $$("[data-t]", m).forEach(b => b.onclick = () => { const k = b.dataset.t; S[k] = k === "snow" ? S.snow === false : !S[k]; saveSettings(); REDUCED_MOTION = !!S.calmMotion;
        this.applyTheme(); if (k === "xmas" && S.xmas) Sound.jingle(); this.renderUtil(); this.renderLegend(true); draw(); });
      $$("[data-xm]", m).forEach(b => b.onclick = () => { S.xmasMix = b.dataset.xm === "1"; saveSettings(); draw(); });
      $("[data-r=credits]", m).onclick = () => this.credits();
      $("[data-r=hist]", m).onclick = () => { History.reset(); $("#histnote").textContent = "✅ History cleared. Everything is fresh again."; setTimeout(() => this.settings(), 900); Sound.chime(); };
      $("[data-x]", m).onclick = () => { this.closeModal(); if (this.screen === "home") this.home(); };
    };
    draw();
  },
  credits() {
    this.openModal(`<h2>📷 Photo credits</h2><div class="note" style="margin-bottom:.8rem">Famous Features and Zoom Out photos come from Wikimedia Commons under the licences shown. They're cropped and resized for the game.</div>
      <div class="creditlist">${CELEBRITIES.concat(typeof XMAS_CELEBRITIES !== "undefined" ? XMAS_CELEBRITIES : []).map(x => [x.n, x]).concat(ZOOM_PHOTOS.concat(typeof XMAS_ZOOM_PHOTOS !== "undefined" ? XMAS_ZOOM_PHOTOS : []).map(x => ["Zoom Out: " + x.a, x])).map(([n, x]) => `<div><b>${esc(n)}</b>: ${esc(x.credit)}<br><span class="src">${esc(x.src)}</span></div>`).join("")}</div>
      <div class="foot"><span></span><button class="btn primary" id="credok">Done <kbd>Esc</kbd></button></div>`, (k) => { if (k === "escape" || k === "enter") { this.settings(); return true; } return false; });
    $("#credok").onclick = () => this.settings();
  },
  historyStats() {
    const zoomKeys = zoomPhotoPool().map(x => "p:" + x.photo), decks = xmasPick(HIGHER_LOWER_DECKS, XMAS_HIGHER_LOWER_DECKS);
    const hlKeys = decks.reduce((a, d) => a + History.seen("hl-" + d.id, d.items.map(x => x.n)), 0);
    const hlAll = decks.reduce((a, d) => a + d.items.length, 0);
    const em = xmasPick(EMOJI_PUZZLES, XMAS_EMOJI_PUZZLES), od = xmasPick(ODD_ONE_OUT, XMAS_ODD_ONE_OUT), dr = xmasPick(DRAWINGS, XMAS_DRAWINGS), ce = celebPool();
    const nf = TOP_FIVE, gy = xmasPick(GUESS_YEAR, XMAS_GUESS_YEAR);
    return (S.xmas ? "🎄 " : "") + [["🔍", History.seen("zoom", zoomKeys), zoomKeys.length], ["🎬", History.seen("decoder", em.map(x => x.a)), em.length],
      ["⬆️", hlKeys, hlAll], ["🤔", History.seen("odd", od.map(x => x.t.join())), od.length],
      ["✏️", History.seen("draw", dr.map(x => x.a)), dr.length], ["🕵️", History.seen("celeb", ce.map(x => x.n)), ce.length],
      ["✋", History.seen("five", nf.map(x => x.c)), nf.length], ["📅", History.seen("year", gy.map(x => x.y + x.c[0])), gy.length]]
      .map(([i, a, b]) => `<span class="emoji">${i}</span> ${a}/${b}`).join(" · ");
  },
  storageOK() { try { localStorage.setItem("tcg._t", "1"); localStorage.removeItem("tcg._t"); return true; } catch (e) { return false; } },

  /* ---------- session ---------- */
  startSession({ games, total, teams, roundLimit = 0, streak = null }) {
    const n = games.length, untimed = !total;
    const base = Math.floor(total / n), segs = games.map((_, i) => untimed ? 0 : base + (i < total - base * n ? 1 : 0));
    this.session = { games, segs, segIdx: 0, untimed, timeUp: false, segUp: false, running: false, rounds: 0, correct: 0,
      streak: 0, best: 0, teams, pending: 0, decks: {}, lastTick: 99, roundLimit, streakCfg: streak, cfg: { games: games.slice(), total, roundLimit, teams: teams ? teams.map(t => t.name) : null, streak } };
    this.rules(games[0]);
  },
  deck(gid, items, keyFn) { const d = this.session.decks; return d[gid] || (d[gid] = new Deck(gid, items, keyFn)); },
  remaining() { const s = this.session; return s.segs.slice(s.segIdx).reduce((a, b) => a + b, 0); },
  rules(gid) {
    const g = GAME_DEFS[gid], s = this.session;
    this.gameDef = g;
    if (g.intro) { this.setScreen("rules", `<div class="screen">${g.intro(s)}</div>`); $("#startbtn").onclick = () => this.beginGame(gid); return; }
    const info = [s.untimed ? (s.roundLimit ? `🕵️ ${s.roundLimit} faces · ⏱️ stopwatch` : "∞ No timer") : `⏱️ ${fmtTime(this.remaining())}${s.games.length > 1 ? ` · ${s.games.length} games` : ""}`,
      s.teams ? `🏆 ${s.teams.map(t => esc(t.name)).join(" vs ")}` : "🔥 Group mode"].join(" &nbsp;·&nbsp; ");
    this.setScreen("rules", `<div class="screen"><div class="splash">
      <div class="bigic emoji">${g.icon}</div><h1>${g.name}</h1>
      <div class="rules">${g.rules.map(r => `<div>${r}</div>`).join("")}</div>
      <button class="btn primary big" id="startbtn">Start ▶ <kbd>Space</kbd></button>
      <div class="note" style="margin-top:1.2rem;font-size:1.5rem">${info}</div>
      <div class="note" style="margin-top:.5rem;font-size:1.3rem">🔑 Not sure of the answers? Press <kbd>A</kbd> for a private host-answers window, and share only this window.</div></div></div>`);
    $("#startbtn").onclick = () => this.beginGame(gid);
  },
  beginGame(gid) {
    const g = GAME_DEFS[gid], s = this.session;
    this.gameDef = g;
    this.setScreen("game", `<div id="hud">
        <div id="hudgame"><span class="emoji">${g.icon}</span> <span class="hgname">${g.name}</span>${s.games.length > 1 ? ` <span class="note" style="font-size:1.2rem">(${s.segIdx + 1}/${s.games.length})</span>` : ""}</div>
        <div id="hudmid"><span id="status"></span><span id="lastpill"></span></div>
        <div id="timerbox">
          <div><div id="timer">${s.untimed ? "∞" : fmtTime(this.remaining())}</div><div id="timersub"></div></div>
          <button class="tbtn" data-t="pause" title="Pause (P)" aria-label="Pause"><span class="emoji" id="pauseic">⏸️</span></button>
        </div></div>
      <div id="stage"></div><div id="controls"></div><div id="scoreboard"></div>`);
    $$("[data-t]").forEach(b => b.onclick = () => { const t = b.dataset.t; if (t === "pause") this.togglePause(); else this.adjust(t === "plus" ? 30 : -30); });
    this.stageEl = $("#stage"); this.controlsEl = $("#controls");
    $("#app").classList.toggle("streakmode", gid === "streak");
    if (this.game) { try { this.game.destroy(); } catch (e) {} }
    this.game = g.create(); this.game.mount(this.stageEl, this.controlsEl);
    s.running = true; s.lastTick = 99;
    this.renderScore(); this.renderTimer();
    this.game.round();
  },
  setStatus(html) { const el = $("#status"); if (el) el.innerHTML = html; },

  /* called by games when the host moves on to the next round */
  nextRound(skipped) {
    const s = this.session; if (!s) return;
    s.pending = 0; this.renderScore();
    if (s.roundLimit && s.rounds >= s.roundLimit) { this.wrap(); return; }
    if (s.timeUp) { this.wrap(); return; }
    if (s.segUp) { this.nextGame(); return; }
    if (skipped) Sound.whoosh();
    this.game.round(skipped);
  },
  nextGame() {
    const s = this.session; s.running = false; s.segUp = false; s.segIdx++;
    try { this.game.destroy(); } catch (e) {} this.game = null;
    const g = GAME_DEFS[s.games[s.segIdx]]; this.gameDef = g;
    this.setScreen("transition", `<div class="screen"><div class="splash">
      <div style="font-size:2.6rem;font-weight:900;color:var(--ink2)">Next up…</div>
      <div class="bigic emoji">${g.icon}</div><h1>${g.name}</h1>
      <div class="rules">${g.rules.map(r => `<div>${r}</div>`).join("")}</div>
      <div class="count" id="cnt">3</div></div></div>`);
    Sound.whoosh();
    let c = 3; const step = () => {
      if (this.screen !== "transition") return;
      if (this.paused) { setTimeout(step, 200); return; }
      c--; if (c > 0) { const el = $("#cnt"); el.textContent = c; el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; Sound.tick(); setTimeout(step, 1000); }
      else this.beginGame(g.id);
    };
    Sound.tick(); setTimeout(step, 1000);
  },
  result(correct, pts, secs) {
    const s = this.session; if (!s) return;
    s.rounds++;
    if (correct && secs != null) (s.guessTimes || (s.guessTimes = [])).push(secs);
    if (correct) { s.correct++; s.streak++; s.best = Math.max(s.best, s.streak); if (s.teams) s.pending = pts || 1; }
    else s.streak = 0;
    this.renderScore(correct);
  },
  award(i, delta) {
    const s = this.session; if (!s || !s.teams || !s.teams[i]) return;
    const v = delta != null ? delta : (s.pending || 1);
    s.teams[i].score = Math.max(0, s.teams[i].score + v);
    if (delta == null) s.pending = 0;
    v > 0 ? Sound.good() : Sound.click();
    this.renderScore(); const row = $$(".sbteam")[i]; if (row) { row.classList.remove("bump"); void row.offsetWidth; row.classList.add("bump"); }
    this.toast(`${v > 0 ? "+" : ""}${v} to ${s.teams[i].name}`);
  },
  renderScore(bump) {
    const el = $("#scoreboard"), s = this.session; if (!el || !s) return;
    if (s.teams) {
      el.innerHTML = `<div class="sb">${s.pending ? `<div class="sbaward">Who got it? Press 1–${s.teams.length} for +${s.pending}</div>` : ""}
        ${s.teams.map((t, i) => `<div class="sbteam" data-i="${i}" title="Click: award points · Right-click: −1"><span class="k">${i + 1}</span><span class="nm">${esc(t.name)}</span><span class="sc">${t.score}</span></div>`).join("")}</div>`;
      $$(".sbteam", el).forEach(r => { r.onclick = () => this.award(+r.dataset.i); r.oncontextmenu = e => { e.preventDefault(); this.award(+r.dataset.i, -1); }; });
    } else {
      el.innerHTML = `<div class="sb"><div class="streak"><span class="emoji">🔥</span> Streak: ${s.streak}</div><div class="note">Best ${s.best} · ${s.correct}/${s.rounds} correct</div></div>`;
      if (bump) { const st = $(".streak", el); st.style.animation = "pop .5s"; }
    }
  },

  /* ---------- timer ---------- */
  tickTimer() {
    const now = performance.now(), dt = this._lt ? (now - this._lt) / 1000 : 0; this._lt = now;
    const s = this.session;
    if (s && s.untimed && s.running && !this.paused && this.screen === "game") s.elapsed = (s.elapsed || 0) + dt;
    if (!s || !s.running || this.paused || s.untimed || this.screen !== "game") { this.renderTimer(); return; }
    const i = s.segIdx;
    if (s.segs[i] > 0) {
      s.segs[i] = Math.max(0, s.segs[i] - dt);
      const rem = Math.ceil(this.remaining());
      if (rem <= 5 && rem > 0 && rem < s.lastTick) { s.lastTick = rem; Sound.tick(); }
      if (s.segs[i] <= 0) {
        if (i >= s.games.length - 1) { s.timeUp = true; Sound.buzzer(); this.toast("⏰ That's time! Finish this round"); }
        else { s.segUp = true; Sound.chime(); this.toast(`⏭️ Last round of ${GAME_DEFS[s.games[i]].name}!`); }
      }
    }
    this.renderTimer();
  },
  renderTimer() {
    const s = this.session, el = $("#timer"); if (!el || !s) return;
    if (s.untimed) { el.textContent = s.roundLimit ? fmtTime(Math.floor(s.elapsed || 0)) : "∞"; el.classList.toggle("paused", this.paused); return; }
    const rem = this.remaining();
    el.textContent = fmtTime(rem);
    el.classList.toggle("amber", rem <= 60 && rem > 30); el.classList.toggle("red", rem <= 30);
    el.classList.toggle("paused", this.paused);
    const sub = $("#timersub");
    if (sub) sub.textContent = this.paused ? "PAUSED" : s.games.length > 1 && s.segIdx < s.games.length - 1 ? `this game ${fmtTime(s.segs[s.segIdx])}` : "";
    const lp = $("#lastpill");
    if (lp) lp.innerHTML = s.timeUp ? `<span class="pill last">⏰ Last round!</span>` : s.segUp ? `<span class="pill last">⏭️ Last round of this game</span>` : "";
  },
  adjust(d) {
    const s = this.session; if (!s || s.untimed) return;
    const i = s.segIdx; s.segs[i] = Math.max(0, s.segs[i] + d);
    if (s.segs[i] > 0) { s.timeUp = false; s.segUp = false; s.lastTick = 99; }
    else if (i >= s.games.length - 1) s.timeUp = true; else s.segUp = true;
    Sound.click(); this.toast(d > 0 ? "⏱️ +30 seconds" : "⏱️ −30 seconds"); this.renderTimer();
  },
  togglePause() {
    if (!this.session || !["game", "transition"].includes(this.screen)) return;
    this.paused = !this.paused; Sound.click();
    if (typeof gsap !== "undefined") { if (this.paused) gsap.globalTimeline.pause(); else gsap.globalTimeline.resume(); }
    const ic = $("#pauseic"); if (ic) ic.textContent = this.paused ? "▶️" : "⏸️";
    if (this.paused) {
      const o = document.createElement("div"); o.id = "pauseov"; o.className = "paused-ov";
      o.innerHTML = `<div class="emoji">⏸️</div><div>Paused</div><small>Press P or click to resume</small>`;
      o.onclick = () => this.togglePause(); document.body.appendChild(o);
    } else { const o = $("#pauseov"); if (o) o.remove(); }
    this.renderTimer();
  },

  /* ---------- wrap-up ---------- */
  wrap() {
    if (this.session && this.session.streakCfg) { this.streakEnd(false); return; }
    const s = this.session; s.running = false; this._wrapAt = performance.now();
    try { this.game.destroy(); } catch (e) {} this.game = null;
    const tt = $("#toast"); if (tt) tt.style.opacity = 0;
    Sound.good();
    let body;
    const gt = s.guessTimes || [], avg = gt.length ? Math.round(gt.reduce((a, b) => a + b, 0) / gt.length) : null;
    const timeStat = avg != null ? `<div class="stat"><b>⏱️ ${avg}s</b>average guess</div>` : "";
    const timeLine = avg != null ? `<div class="note" style="font-size:1.5rem;margin-bottom:.8rem">⏱️ Average guess time: <b>${avg}s</b> · fastest ${Math.round(Math.min(...gt))}s${s.elapsed ? ` · total ${fmtTime(Math.floor(s.elapsed))}` : ""}</div>` : "";
    if (s.teams) {
      const sorted = s.teams.slice().sort((a, b) => b.score - a.score), top = sorted[0].score;
      const winners = sorted.filter(t => t.score === top);
      body = `<div style="font-size:2.4rem;font-weight:900">${top === 0 ? "Everyone's still warming up! 😄" : winners.length > 1 ? "🤝 It's a tie!" : `👑 ${esc(winners[0].name)} wins!`}</div>
        <div class="final ${sorted.length > 3 ? "two" : ""}">${sorted.map((t, i) => `<div class="frow ${t.score === top && top > 0 ? "win" : ""}" style="animation-delay:${i * .12}s"><span class="emoji">${t.score === top && top > 0 ? "🏆" : ["🥈", "🥉", "🎖️", "🎖️", "🎖️"][Math.min(i - 1, 4)] || "🎖️"}</span><span class="nm">${esc(t.name)}</span><span class="sc">${t.score}</span></div>`).join("")}</div>${timeLine}`;
    } else {
      body = s.roundLimit
        ? `<div class="stats"><div class="stat"><b>${s.correct} / ${s.roundLimit}</b>faces guessed</div>${timeStat}<div class="stat"><b>🔥 ${s.best}</b>best streak</div></div>${s.elapsed ? `<div class="note" style="font-size:1.5rem;margin:-1rem 0 1rem">Total time ${fmtTime(Math.floor(s.elapsed))}</div>` : ""}`
        : `<div class="stats"><div class="stat"><b>${s.correct}</b>correct</div><div class="stat"><b>${s.rounds}</b>rounds played</div>${timeStat}<div class="stat"><b>🔥 ${s.best}</b>best streak</div></div>`;
    }
    this.setScreen("wrap", `<div class="screen"><div class="splash compact">
      <div class="bigic emoji">${s.roundLimit && s.rounds >= s.roundLimit ? "🏁" : "⏰"}</div><h1>${s.roundLimit && s.rounds >= s.roundLimit ? "That's the lot!" : "That's time!"}</h1>${body}
      <div class="homebtns"><button class="btn primary big" id="again">🔁 Play again <kbd>Space</kbd></button><button class="btn big" id="tohome">🏠 Home <kbd>Esc</kbd></button></div></div></div>`);
    $("#again").onclick = () => this.again(); $("#tohome").onclick = () => this.home();
    for (let i = 0; i < 40; i++) { const c = document.createElement("div"); c.className = "confetti emoji";
      c.textContent = rand(S.xmas ? ["🎄", "⭐", "❄️", "🎁", "🔔", "🦌", "🎅"] : ["🎉", "✨", "⭐", "🎊", "💜", "💛", "🦘"]); c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * .8 + "s";
      document.body.appendChild(c); setTimeout(() => c.remove(), 6000); }
  },
  again() {
    const c = this.session.cfg;
    if (c.streak) { const left = this.session.leftover || 0; this.startStreak(c.streak.mins, c.streak.who, left >= 5 ? left : 0, c.streak.mode); return; }
    this.startSession({ games: c.games.slice(), total: c.total, roundLimit: c.roundLimit || 0, teams: c.teams ? c.teams.map(n => ({ name: n, score: 0 })) : null });
  },

  /* ---------- keyboard ---------- */
  onKey(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
    const typing = e.target && /INPUT|TEXTAREA/.test(e.target.tagName);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.modal) { if (this.modal.onKey && this.modal.onKey(k, e)) e.preventDefault(); return; }
    if (typing) return;
    if (k === "escape" && this._menu) { this.closeMenu(); e.preventDefault(); return; }
    const handled = () => e.preventDefault();
    if (k === "f") { this.fullscreen(); return handled(); }
    if (k === "m") { this.util("mute"); return handled(); }
    if (k === "k") { this.util("keys"); return handled(); }
    if (k === "a") { Host.open(); return handled(); }
    if (this.screen === "home") {
      if (/^[1-9]$/.test(k) && GAME_ORDER[+k - 1]) { this.setup({ mode: "single", game: GAME_ORDER[+k - 1] }); return handled(); }
      if (k === "s" || k === " ") { this.surprise(); return handled(); }
      if (k === "x") { this.setup({ mode: "mix" }); return handled(); }
      if (k === "c") { this.toggleXmas(); return handled(); }
      if (k === "t") { this.streakSetup(3); return handled(); }
      return;
    }
    if (k === "escape") { this.home(); return handled(); }
    if (this.screen === "rules") { if (k === " " || k === "enter") { this.beginGame(this.gameDef.id); return handled(); } return; }
    if (this.screen === "wrap") { if ((k === " " || k === "enter") && performance.now() - this._wrapAt > 1500) { this.again(); return handled(); } if (k === " ") handled(); return; }
    if (k === "p") { this.togglePause(); return handled(); }
    if (this.screen !== "game" || !this.game) return;
    if (this.paused) { if (k === " ") { this.togglePause(); handled(); } return; }
    // games with a dial (Guess the Year) can take the arrow keys, held down or not; otherwise → skips
    if ((k === "arrowright" || k === "arrowleft") && this.game.onArrow && this.game.onArrow(k === "arrowright" ? 1 : -1, e.shiftKey)) return handled();
    if (e.repeat) return handled();
    if (/^[1-9]$/.test(k)) {
      if (this.game.pickingNumbers() && this.game.onKey(k)) return handled();
      if (this.session.teams && +k <= this.session.teams.length) { this.award(+k - 1, e.shiftKey ? -1 : undefined); return handled(); }
      if (this.game.onKey(k)) return handled();
      return;
    }
    if (k === "!" || k === "@" || k === "#" || k === "$" || k === "%" || k === "^") { // shift+number on US/AU keyboards
      const i = "!@#$%^".indexOf(k); if (this.session.teams && i < this.session.teams.length) { this.award(i, -1); return handled(); }
    }
    if (k === " ") { this.game.onSpace(); return handled(); }
    if (k === "arrowright") { this.game.onSkip(); return handled(); }
    if (k === "h") { this.game.onHint(); return handled(); }
    if (this.game.onKey(k)) return handled();
  },
};

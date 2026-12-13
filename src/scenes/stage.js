
/* =====================================================================
   SCENES: the animated world behind Team Streak.
   Every scene has the same interface, so the game logic never needs to know which one is playing:
     const sc = Scenes.create(hostEl, teammate, goal, stations)
     sc.intro()          establishing shot, character takes their mark      (game start)
     sc.think()          question on screen: focused, pre-shot routine       (each question)
     sc.hurry()          5 seconds left: worried, sweating                   (timer low)
     sc.advance(step)    a correct answer: play station `step-1`, move on    (correct)
                         when step === goal this plays the winning finale
     sc.fail(timeout)    the wrong answer that ends the run                  (wrong / time out)
     sc.retreat(step)    Run mode: a wrong answer sends them back. Undo station `step` (untick it, put
                         back what it gave them) and return to it, so advance(step+1) can replay it
     sc.destroy()
   Scenes are registered in SCENE_BUILDERS by teammate id. Anyone without a bespoke world gets
   the stepping-stone path scene below (until their own scene is built).
   ===================================================================== */
const SCENE_BUILDERS = {};
// Which of a teammate's n stations a game of `goal` steps uses: spread evenly across the list,
// always starting with the first and ending on the last (the goal). 10 stations: 5 → 0,2,5,7,9 · 8 → 0,1,3,4,5,6,8,9
const stationIndexes = (n, goal) => goal >= n ? [...Array(n).keys()] : Array.from({ length: goal }, (_, i) => Math.round(i * (n - 1) / (goal - 1)));
const SVGNS = "http://www.w3.org/2000/svg";

const SceneKit = {
  W: 640, H: 400, GROUND: 336, K: .5,       // view size, ground line, character scale
  pace: 1,                                  // playback speed of scene actions (Run mode plays them faster)
  el(tag, attrs = {}, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; },
  html(parent, markup) { parent.insertAdjacentHTML("beforeend", markup); return parent.lastElementChild; },

  // Base: svg + camera + parallax layers + actor + bubble + effects + a single "director" timeline.
  base(host, person) {
    const K = SceneKit, root = K.el("svg", { viewBox: `0 0 ${K.W} ${K.H}`, preserveAspectRatio: "xMidYMax slice", class: "scn" });
    host.appendChild(root);
    const defs = K.el("defs", {}, root);
    const sky = K.el("g", { class: "scn-sky" }, root);
    const zoomG = K.el("g", {}, root);
    const layers = [];
    const layer = (f, cls = "") => { const g = K.el("g", { class: cls }, zoomG); layers.push({ g, f }); return g; };
    const cam = { x: 0, y: 0, zoom: 1, shake: 0, minX: 0, maxX: 1e9 };
    const actors = [], tickers = [];
    let dead = false, busy = null, worldW = K.W, vw = K.W, frames = 0;

    const S = {
      root, defs, sky, layer, cam, K,
      set worldWidth(w) { worldW = w; cam.maxX = Math.max(0, w - K.W); }, get worldWidth() { return worldW; },
      fx: null, ui: null,
      addTicker(fn) { tickers.push(fn); },
      // A teammate on stage. pos.x/y are world coords of their feet; GSAP moves pos.
      actor(P, opts = {}) {
        const g = K.el("g", { class: "scn-actor" });
        g.innerHTML = Rig.makeRig(P, "toy", "a" + Math.random().toString(36).slice(2, 7), { ...opts, size: 'width="240" height="334"' });
        const svg = g.querySelector("svg"); Rig.setExpression(svg, P, "idle");
        const a = { g, svg, pup: Puppet(svg, P), pos: { x: 0, y: K.GROUND }, k: opts.scale || K.K, flip: 1 };
        actors.push(a); return a;
      },
      // Speech bubble that follows an actor's head.
      say(a, text, secs = 2.4) {
        S.ui.querySelectorAll(".scn-bubble").forEach(b => b.remove());
        if (!text) return;
        const outer = K.el("g", { class: "scn-bubble" }, S.ui), g = K.el("g", {}, outer);  // outer follows the actor, inner animates
        const t = K.el("text", { x: 0, y: 0, "text-anchor": "middle", "dominant-baseline": "central" }, g); t.textContent = text;
        const w = Math.max(60, t.getComputedTextLength() + 28);
        g.insertBefore(K.el("path", { d: `M${-w / 2 + 8} -18 h${w - 16} a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h${-w / 2 + 22} l-16 12 l2 -12 h${-w / 2 + 6} a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8z` }), t);
        outer._follow = a; render();
        gsap.fromTo(g, { scale: .4, opacity: 0, svgOrigin: "-4 30" }, { scale: 1, opacity: 1, duration: .35, ease: "back.out(2.4)" });
        gsap.to(g, { opacity: 0, duration: .3, delay: secs, onComplete: () => outer.remove() });
      },
      // Effects: confetti, dust/sand puffs, splashes, sparkles. All in world space.
      confetti(x, y, n = 44) {
        const cols = ["#ffd23f", "#ff5d8f", "#3bceac", "#5e60ce", "#ff8c42", "#ffffff"];
        for (let i = 0; i < n; i++) {
          const r = K.el("rect", { x: -3, y: -5, width: 6, height: 10, rx: 1.5, fill: cols[i % cols.length] }, S.fx);
          const ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 150 + Math.random() * 190;
          gsap.set(r, { x, y, rotation: Math.random() * 360 });
          gsap.timeline({ onComplete: () => r.remove() })
            .to(r, { x: x + Math.cos(ang) * sp, duration: 1.8 + Math.random(), ease: "power1.out" })
            .to(r, { y: y + Math.sin(ang) * sp * .9, duration: .55, ease: "power2.out" }, 0)
            .to(r, { y: y + 160 + Math.random() * 80, duration: 1.4, ease: "sine.in" }, .55)
            .to(r, { rotation: "+=" + (360 + Math.random() * 540), scaleX: .3, duration: 2, ease: "none", yoyo: true, repeat: 1 }, 0)
            .to(r, { opacity: 0, duration: .4 }, 2.1);
        }
      },
      puff(x, y, color = "#e9d7a8", n = 12, spread = 60) {
        for (let i = 0; i < n; i++) {
          const c = K.el("circle", { r: 4 + Math.random() * 6, fill: color, opacity: .9 }, S.fx);
          gsap.set(c, { x, y });
          const a = -Math.PI * Math.random();
          gsap.to(c, { x: x + Math.cos(a) * spread * (.4 + Math.random()), y: y + Math.sin(a) * spread * .7 * (.4 + Math.random()), scale: 1.8, opacity: 0, duration: .7 + Math.random() * .5, ease: "power2.out", onComplete: () => c.remove() });
        }
      },
      sparkle(x, y, n = 8) {
        for (let i = 0; i < n; i++) {
          const s = K.el("path", { d: "M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z", fill: "#fff6a8" }, S.fx);
          const a = i / n * Math.PI * 2;
          gsap.fromTo(s, { x, y, scale: .2 }, { x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 34, scale: 1.2, rotation: 90, duration: .6, ease: "power2.out" });
          gsap.to(s, { opacity: 0, duration: .3, delay: .45, onComplete: () => s.remove() });
        }
      },
      // Camera helpers
      camTo(x, duration = 1, ease = "power2.inOut") { return gsap.to(cam, { x: Math.max(cam.minX, Math.min(cam.maxX, x)), duration, ease }); },
      frame(x) { return x - K.W * .32; },  // where the camera sits to keep the hero a third in from the left
      shake(amount = 6) { return gsap.fromTo(cam, { shake: amount }, { shake: 0, duration: .5, ease: "power2.out" }); },
      // One action at a time: a new action fast-forwards the one still playing.
      run(tl) {
        if (busy && busy.progress() < 1) busy.progress(1);
        busy = tl; tl.timeScale(SceneKit.pace);
        S.idle = new Promise(res => { tl.eventCallback("onComplete", res); if (REDUCED_MOTION) tl.progress(1); if (tl.progress() === 1) res(); });
        return S.idle;
      },
      idle: Promise.resolve(),
      // Quick answers: if the last action is still playing, run it to the end fast (about a third of a second)
      // and resolve when it's done, so the next action is built from where the teammate really ended up.
      catchUp() {
        if (dead || !busy || busy.progress() >= 1) return null;
        const left = busy.duration() - busy.time();
        if (REDUCED_MOTION || left <= .08) { busy.progress(1); return null; }
        const tl = busy;
        return new Promise(res => {
          tl.timeScale(Math.max(3, left / .35));
          const done = () => { if (tl.progress() < 1) tl.progress(1); res(); };
          tl.eventCallback("onComplete", (() => { const prev = tl.eventCallback("onComplete"); return () => { if (prev) prev(); done(); }; })());
          setTimeout(done, 700); // safety net: never wait longer than this
        });
      },
      get dead() { return dead; },
      // Swing helper: adds a puppet swing at the end of tl and returns the moment of impact.
      // Run mode: a wrong answer sends the teammate back a station. Shared pieces for each scene's retreat().
      untick(t) { if (t) { gsap.killTweensOf(t); gsap.to(t, { opacity: 0, duration: .35 }); } },
      // knocked back: a startled hop backwards with a puff of dust, a quick slump, then ready to go
      knock(a, line) {
        return gsap.timeline().add(() => { a.pup.face("surprised"); S.say(a, line, 2.6); S.puff(a.pos.x + 24, K.GROUND - 4, "#ffffff", 10, 46); })
          .to(a.pos, { x: "-=56", duration: .5, ease: "power2.out" }).add(a.pup.jump(22), 0)
          .to(a.pup.st, { lean: -8, duration: .2, yoyo: true, repeat: 1 }, 0)
          .add(() => a.pup.face("sad")).add(a.pup.slump(), "-=.05").add(a.pup.unslump(), "+=.15");
      },
      // a big "+1" / "−1" that floats up off the hero's head
      pop(text, good) {
        const a = actors[0]; if (!a || !S.ui) return;
        const x = a.pos.x, y = a.pos.y - 190 * a.k / K.K;
        const t = K.el("text", { x, y, "text-anchor": "middle", "font-size": 40, "font-weight": 900, "font-family": "inherit", fill: good ? "#2fbf71" : "#ff5a36", stroke: "#fff", "stroke-width": 6, "paint-order": "stroke" }, S.ui);
        t.textContent = text;
        gsap.timeline({ onComplete: () => t.remove() })
          .fromTo(t, { scale: .3, opacity: 0, svgOrigin: `${x} ${y}` }, { scale: 1.15, opacity: 1, duration: .3, ease: "back.out(3)" })
          .to(t, { y: -40, opacity: 0, duration: .9, ease: "power1.in" }, "+=.5");
      },
      // walk back facing the way they're going, then turn round again
      turned(a, tl) { return gsap.timeline().add(() => { a.flip = -1; }).add(tl).add(() => { a.flip = 1; }); },
      swingInto(tl, pup, putt) { const t0 = tl.duration(), sw = pup.swing(() => {}, putt); tl.add(sw, t0); return t0 + sw.labels.impact; },
      destroy() { dead = true; gsap.ticker.remove(render); if (busy) busy.kill(); actors.forEach(a => a.pup.destroy()); gsap.killTweensOf(cam); root.remove(); },
    };

    function render() {
      if (dead || !S.ui) return;   // the scene finishes building its layers before the first frame
      tickers.forEach(fn => fn());
      // keep the hero comfortably in shot (the panel can be narrower than the view box, and walks lag the camera)
      const a0 = actors[0];
      if (a0 && !dead) {
        if (!(frames++ % 20)) { const r = root.getBoundingClientRect(); if (r.width && r.height) vw = Math.min(K.W, K.H * r.width / r.height); }
        const z = cam.zoom || 1, sxp = K.W / 2 + (a0.pos.x - cam.x - K.W / 2) * z, L = K.W / 2 - vw / 2;
        const lo = L + vw * .16, hi = L + vw * .8;
        if (sxp < lo) cam.x = Math.max(cam.minX, cam.x - (lo - sxp) / z * .25);
        else if (sxp > hi) cam.x = Math.min(cam.maxX, cam.x + (sxp - hi) / z * .25);
      }
      const sx = cam.shake ? (Math.random() - .5) * cam.shake : 0, sy = cam.shake ? (Math.random() - .5) * cam.shake : 0;
      zoomG.setAttribute("transform", `translate(${K.W / 2} ${K.H * .72}) scale(${cam.zoom}) translate(${-K.W / 2 + sx} ${-K.H * .72 + sy})`);
      layers.forEach(L => L.g.setAttribute("transform", `translate(${(-cam.x * L.f).toFixed(2)} ${(-cam.y * L.f).toFixed(2)})`));
      actors.forEach(a => a.g.setAttribute("transform", `translate(${(a.pos.x - 120 * a.k * a.flip).toFixed(2)} ${(a.pos.y - 326 * a.k).toFixed(2)}) scale(${a.k * a.flip} ${a.k})`));
      S.ui.querySelectorAll(".scn-bubble").forEach(b => { const a = b._follow; if (a) b.setAttribute("transform", `translate(${(a.pos.x + 10).toFixed(1)} ${(a.pos.y - 172 * a.k / K.K).toFixed(1)})`); });
    }
    gsap.ticker.add(render);
    SceneKit.last = S;
    return S;
  },
};

/* ---------------------------------------------------------------------
   Default scene: a stepping-stone path through the teammate's colours, one stone per station.
   Used for anyone whose bespoke world hasn't been built yet.
   --------------------------------------------------------------------- */
function pathScene(host, person, goal, stations) {
  const S = SceneKit.base(host, person), K = SceneKit, GAP = 220, X0 = 150;
  const P = PEOPLE[person.id];
  S.defs.innerHTML = `<linearGradient id="ps-sky" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${person.scene}"/><stop offset="1" stop-color="${person.sceneTo}"/></linearGradient>`;
  K.el("rect", { width: K.W, height: K.H, fill: "url(#ps-sky)" }, S.sky);
  const far = S.layer(.35), world = S.layer(1);
  S.worldWidth = X0 + GAP * (stations.length - 1) + 260;
  for (let i = 0; i < 14; i++) K.el("circle", { cx: i * 120 + 40, cy: K.GROUND + 40, r: 70 + (i % 3) * 24, fill: "#fff", opacity: .08 }, far);
  K.el("rect", { x: -400, y: K.GROUND, width: S.worldWidth + 800, height: 200, fill: "rgba(0,0,0,.22)" }, world);
  const xs = stations.map((_, i) => X0 + i * GAP), stones = [];
  stations.forEach((st, i) => {
    const sg = K.el("g", { class: "ps-stone" }, world);
    sg.innerHTML = `<ellipse cx="${xs[i]}" cy="${K.GROUND + 4}" rx="46" ry="13" fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="7 6"/>
      <text x="${xs[i]}" y="${K.GROUND - 120}" font-size="38" text-anchor="middle">${st.e}</text>
      <text class="ps-lbl" x="${xs[i]}" y="${K.GROUND + 44}" text-anchor="middle">${st.l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
    stones.push(sg);
  });
  S.fx = K.el("g", {}, world);
  const hero = S.actor(P); world.insertBefore(hero.g, S.fx);
  S.ui = K.el("g", {}, world);
  hero.pos.x = -60; S.cam.x = 0;
  const mark = (i) => { const e = stones[i] && stones[i].querySelector("ellipse"); if (e) { e.setAttribute("fill", "rgba(255,255,255,.9)"); e.removeAttribute("stroke-dasharray"); } };
  const hop = (to) => gsap.timeline().add(hero.pup.walking(true)).to(hero.pos, { x: to, duration: Math.min(1.4, Math.abs(to - hero.pos.x) / 260), ease: "sine.inOut" }, 0)
    .add(S.camTo(S.frame(to), Math.min(1.4, Math.abs(to - hero.pos.x) / 260)), 0).add(hero.pup.walking(false));
  return {
    intro() { return S.run(gsap.timeline().add(hop(xs[0])).add(() => S.say(hero, "Let's go team!"))); },
    think() { hero.pup.face("focused"); hero.pup.pose("rest"); hero.pup.sweat(false); },
    hurry() { hero.pup.face("worried"); },
    advance(step) {
      const i = step - 1, win = step >= stations.length;
      const tl = gsap.timeline().add(() => { hero.pup.face("happy"); mark(i); S.sparkle(xs[i], K.GROUND - 10); });
      if (win) tl.add(hero.pup.cheer(3)).add(() => S.confetti(xs[i], K.GROUND - 120), "<.2").add(() => S.say(hero, "We did it!!", 4), "<");
      else tl.add(hero.pup.jump(30)).add(hop(xs[i + 1]), "-=.2").add(() => S.say(hero, stations[i].l + " ✓"), "-=.4");
      return S.run(tl);
    },
    retreat(step) {
      const e = stones[step] && stones[step].querySelector("ellipse");
      if (e) { e.setAttribute("fill", "rgba(255,255,255,.22)"); e.setAttribute("stroke-dasharray", "7 6"); }
      return S.run(gsap.timeline().add(S.knock(hero, "Back we go!")).add(S.turned(hero, hop(xs[step]))));
    },
    fail(timeout) { return S.run(gsap.timeline().add(hero.pup.slump()).add(() => S.say(hero, timeout ? "Too slow!" : "Noooo!", 3), 0)); },
    say(t) { S.say(hero, t); },
    destroy() { S.destroy(); },
  };
}

const Scenes = {
  has: (id) => !!SCENE_BUILDERS[id],
  create(host, person, goal, stations) {
    if (typeof gsap === "undefined" || typeof Rig === "undefined") return null;
    const sc = (SCENE_BUILDERS[person.id] || pathScene)(host, person, goal, stations), S = SceneKit.last;
    // Every scene builds its next action from the teammate's current spot. When answers come quickly the previous
    // action may still be playing, so finish it first; otherwise the camera aims at the old station and whips forward.
    if (sc && S) ["advance", "fail", "retreat"].forEach(k => {
      const f = sc[k]; if (!f) return;
      const go = (a) => { if (k === "advance") S.pop("+1", true); if (k === "retreat") S.pop("−1", false); return f.apply(sc, a); };
      sc[k] = function (...a) { const w = S.catchUp(); return w ? w.then(() => S.dead ? undefined : go(a)) : go(a); };
    });
    return sc;
  },
};

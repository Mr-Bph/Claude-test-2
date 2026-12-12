
/* =====================================================================
   SCENE · Nino: "Fill his trolley with Telstra merch"  (a pop-up merch store, side-on)
   ---------------------------------------------------------------------
   Setting     A bright merch store: gradient banners in navy and bright blue with coral accents, shelves of
               boxes on the back wall, tiled floor, one display stand per station.
               The brand is only a nod: the team-supplied colours plus a plain white "T". It is
               not the real logo and copies no real logo shape.
   Characters  Nino (short dark crop) pushing a shopping trolley that fills up as he goes.
   Stations    Cap · Tee · Mug · Hoodie · Socks · Backpack · Plush toy · Umbrella · Drink bottle ·
               Checkout. A correct answer: he grabs the item off its stand and tosses it into the
               trolley (the cap goes on his head and stays there), then pushes on.
   Win         Checkout: the register rings, a very long receipt rolls out, confetti, trolley overflowing.
   Fail        The toss misses: the item bounces off the trolley and rolls away (at the checkout,
               the card is declined). Nino slumps.
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.nino = function merchScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.nino, GAP = 380, X0 = 170;
  const KIT = ["cap", "tee", "mug", "hoodie", "socks", "backpack", "plush", "umbrella", "bottle", "checkout"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP);
  S.worldWidth = xs[xs.length - 1] + 420;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // Telstra-style palette (hex values supplied by the team): bright blue, navy, deep navy, coral, orange.
  // MAG is the warm accent (coral); PUR is navy. The logo nod is a plain white "T" only.
  const MAG = "#f96449", BLU = "#0d54ff", PUR = "#1a2e61", ORG = "#f44e1a";

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="mc-brand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PUR}"/><stop offset=".6" stop-color="${BLU}"/><stop offset="1" stop-color="${BLU}"/></linearGradient>
    <linearGradient id="mc-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef5fc"/><stop offset="1" stop-color="#d3e4f5"/></linearGradient>
    <linearGradient id="mc-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6edf5"/><stop offset="1" stop-color="#c3d2e3"/></linearGradient>
    <linearGradient id="mc-wire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ccd6"/><stop offset="1" stop-color="#8d93a3"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#mc-wall)" }, S.sky);
  const lights = S.layer(.15), shelves = S.layer(.5), world = S.layer(1);
  for (let x = -40; x < W * .15 + 800; x += 120) lights.insertAdjacentHTML("beforeend", `<rect x="${x}" y="0" width="70" height="10" rx="3" fill="#fff"/><rect x="${x + 6}" y="10" width="58" height="16" rx="6" fill="#fffbe6" opacity=".9"/>`);
  // banner strip and back-wall shelves full of boxes
  shelves.insertAdjacentHTML("beforeend", `<rect x="-200" y="40" width="${W * .5 + 1200}" height="36" fill="url(#mc-brand)"/>`);
  for (let x = -100; x < W * .5 + 900; x += 260) shelves.insertAdjacentHTML("beforeend", `<g transform="translate(${x + 130} 58)">${badge(0, 0, 12)}</g><text class="mc-banner" x="${x + 160}" y="58" dominant-baseline="central">MERCH STORE</text>`);
  const boxCols = ["#cfe4f7", "#b9d6f2", "#dbe9f7", "#fff", "#a9cdee"];
  for (let x = -100, i = 0; x < W * .5 + 900; x += 200) {
    shelves.insertAdjacentHTML("beforeend", `<rect x="${x}" y="100" width="170" height="160" fill="#f1f7fd" stroke="#bcd3ea" stroke-width="3"/>`);
    [140, 196, 252].forEach(y => {
      shelves.insertAdjacentHTML("beforeend", `<rect x="${x}" y="${y}" width="170" height="6" fill="#8fb3d9"/>`);
      for (let b = 0; b < 5; b++, i++) { const h = 22 + (i * 7) % 14; shelves.insertAdjacentHTML("beforeend", `<rect x="${x + 6 + b * 33}" y="${y - h}" width="28" height="${h}" rx="3" fill="${boxCols[i % 5]}" stroke="#8fb3d9" stroke-width="1.5"/>`); }
    });
  }
  // floor tiles
  el("rect", { x: -400, y: G - 60, width: W + 800, height: 220, fill: "url(#mc-floor)" }, world);
  for (let x = -400; x < W + 400; x += 60) el("path", { d: `M${x} ${G - 60} l-30 220`, stroke: "#fff", "stroke-width": 2, opacity: .5 }, world);
  el("path", { d: `M-400 ${G - 20} H${W + 400}`, stroke: "#fff", "stroke-width": 2, opacity: .5 }, world);

  // merch artwork, drawn around (0,0), about 40px across
  function badge(x, y, r) { return `<path d="M${x - r * .7} ${y - r * .55} H${x + r * .7} M${x} ${y - r * .55} V${y + r * .8}" stroke="#fff" stroke-width="${r * .42}" stroke-linecap="round"/>`; }
  const ITEM = {
    cap: `<path d="M-18 4 Q-18 -18 2 -18 Q20 -18 20 4 Z" fill="${BLU}"/><path d="M14 2 Q30 2 32 8 L12 8 Z" fill="#131a35"/><circle cx="2" cy="-18" r="2.5" fill="#131a35"/>${badge(0, -6, 6)}`,
    tee: `<path d="M-20 -14 L-8 -20 Q0 -14 8 -20 L20 -14 L26 -2 L16 2 L16 20 L-16 20 L-16 2 L-26 -2 Z" fill="${MAG}"/>${badge(0, 2, 7)}`,
    mug: `<rect x="-14" y="-16" width="26" height="32" rx="4" fill="#fff" stroke="#ccc"/><path d="M12 -8 q12 0 12 8 q0 8 -12 8" fill="none" stroke="#fff" stroke-width="5"/><path d="M12 -8 q12 0 12 8 q0 8 -12 8" fill="none" stroke="#ccc" stroke-width="1"/><rect x="-14" y="-4" width="26" height="8" fill="url(#mc-brand)"/>`,
    hoodie: `<path d="M-22 -10 Q-10 -24 0 -24 Q10 -24 22 -10 L28 6 L18 8 L18 24 L-18 24 L-18 8 L-28 6 Z" fill="${PUR}"/><path d="M-8 -22 Q0 -8 8 -22" fill="none" stroke="#4f8fd6" stroke-width="3"/><path d="M-10 12 H10" stroke="#4f8fd6" stroke-width="3"/>${badge(0, 0, 6)}`,
    socks: `<path d="M-14 -20 h10 v22 q0 6 6 8 l6 2 q4 6 -2 8 l-16 -4 q-6 -2 -4 -10 Z" fill="${MAG}"/><path d="M4 -20 h10 v22 q0 6 6 8 l6 2 q4 6 -2 8 l-16 -4 q-6 -2 -4 -10 Z" fill="${BLU}"/><path d="M-14 -14 h10 M4 -14 h10" stroke="#fff" stroke-width="3"/>`,
    backpack: `<rect x="-17" y="-20" width="34" height="40" rx="10" fill="${BLU}"/><rect x="-11" y="2" width="22" height="14" rx="4" fill="#131a35"/><path d="M-8 -20 q8 -10 16 0" fill="none" stroke="#131a35" stroke-width="4"/>${badge(0, -7, 6)}`,
    plush: `<circle cx="-12" cy="-18" r="7" fill="${MAG}"/><circle cx="12" cy="-18" r="7" fill="${MAG}"/><ellipse cx="0" cy="2" rx="20" ry="19" fill="${MAG}"/><ellipse cx="0" cy="8" rx="11" ry="9" fill="#d6ebfb"/><circle cx="-7" cy="-4" r="3" fill="#2a1d24"/><circle cx="7" cy="-4" r="3" fill="#2a1d24"/><path d="M-4 6 q4 4 8 0" stroke="#2a1d24" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    umbrella: `<path d="M-26 0 Q-26 -24 0 -24 Q26 -24 26 0 Q20 -4 13 0 Q6 -4 0 0 Q-6 -4 -13 0 Q-20 -4 -26 0 Z" fill="url(#mc-brand)"/><path d="M0 0 V20 q0 6 -6 6" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    bottle: `<rect x="-9" y="-24" width="18" height="8" rx="3" fill="#333"/><rect x="-11" y="-16" width="22" height="40" rx="7" fill="${BLU}"/><rect x="-11" y="-2" width="22" height="12" fill="${MAG}"/>${badge(0, 4, 5)}`,
  };

  // stands and aisle signs
  const stand = {}, home = {}, inCart = [];
  sel.forEach((k, j) => {
    const x = xs[j], g = el("g", {}, world), lab = `${stations[j].l}`, w = Math.max(84, lab.length * 8 + 30);
    g.insertAdjacentHTML("beforeend", `<path d="M${x - 40} -10 V${G - 226} M${x + 40} -10 V${G - 226}" stroke="#8aa2bf" stroke-width="2"/>
      <rect x="${x - w / 2}" y="${G - 228}" width="${w}" height="28" rx="14" fill="url(#mc-brand)" stroke="#fff" stroke-width="3"/>
      <text class="mc-sign" x="${x}" y="${G - 214}" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="mc-tick" opacity="0"><circle cx="${x + w / 2}" cy="${G - 228}" r="11" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x - 5 + w / 2} ${G - 228} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    if (k === "checkout") {
      g.insertAdjacentHTML("beforeend", `<rect x="${x + 150}" y="${G - 78}" width="150" height="80" rx="8" fill="#fff" stroke="#bcd3ea" stroke-width="3"/><rect x="${x + 150}" y="${G - 78}" width="150" height="14" rx="6" fill="url(#mc-brand)"/>
        <g class="mc-reg"><rect x="${x + 196}" y="${G - 122}" width="64" height="44" rx="6" fill="#2a2840"/><rect class="mc-screen" x="${x + 204}" y="${G - 116}" width="48" height="18" rx="3" fill="#3bceac"/><text class="mc-screen-t" x="${x + 228}" y="${G - 107}" text-anchor="middle" dominant-baseline="central">$0.00</text></g>
        <rect class="mc-receipt" x="${x + 216}" y="${G - 80}" width="26" height="0" fill="#fffdf2" stroke="#6f86a3" stroke-width="1.5"/>`);
    } else {
      const sx = x - 104;   // the stand sits just behind Nino's left shoulder
      g.insertAdjacentHTML("beforeend", `<rect x="${sx + 6}" y="${G - 74}" width="52" height="16" rx="4" fill="#fff" stroke="#bcd3ea" stroke-width="2.5"/><rect x="${sx + 20}" y="${G - 58}" width="24" height="44" fill="#dceaf7" stroke="#bcd3ea" stroke-width="2.5"/><rect x="${sx + 4}" y="${G - 18}" width="56" height="8" rx="3" fill="#bcd3ea"/>
        <g class="mc-tag"><rect x="${sx + 44}" y="${G - 72}" width="26" height="14" rx="3" fill="${ORG}" transform="rotate(12 ${sx + 44} ${G - 72})"/></g>`);
      const it = el("g", { class: "mc-item" }, g); it.innerHTML = ITEM[k];
      gsap.set(it, { x: sx + 32, y: G - 98 }); home[j] = { x: sx + 32, y: G - 98 };
      stand[j] = it;
    }
  });

  // the trolley: a wire basket on wheels that follows Nino; contents stack inside it
  const trolley = el("g", {});
  trolley.innerHTML = `<g class="mc-load"></g>
    <path d="M0 -92 L18 -92 L28 -30 L112 -30 L122 -82 L22 -82" fill="none" stroke="url(#mc-wire)" stroke-width="5" stroke-linejoin="round"/>
    <path d="M24 -70 L118 -70 M26 -58 L116 -58 M27 -44 L114 -44 ${[40, 58, 76, 94].map(x => `M${x} -82 L${x + 2} -30`).join(" ")}" stroke="#a9afbd" stroke-width="2"/>
    <path d="M28 -30 L34 -10 L108 -10 L112 -30" fill="none" stroke="url(#mc-wire)" stroke-width="4"/>
    <rect x="-8" y="-96" width="22" height="9" rx="4" fill="${MAG}"/>
    <g class="mc-w1"><circle cx="40" cy="-4" r="7" fill="#2a2840"/><path d="M36 -4 h8" stroke="#888" stroke-width="2"/></g>
    <g class="mc-w2"><circle cx="102" cy="-4" r="7" fill="#2a2840"/><path d="M98 -4 h8" stroke="#888" stroke-width="2"/></g>`;
  const load = trolley.querySelector(".mc-load"), wheels = [trolley.querySelector(".mc-w1"), trolley.querySelector(".mc-w2")];
  const hero = S.actor(P); world.appendChild(hero.g); world.appendChild(trolley);
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);

  const cart = { x: 0, wob: 0, spin: 0 }, st = hero.pup.st, CS = .64;   // trolley scale: handle at Nino's hand height
  let follow = null, routine = null, drop = null, sweatT = null, at = 0, lastX = 0, loaded = 0;
  S.addTicker(() => {
    cart.x = hero.pos.x + 30;
    cart.spin += (cart.x - lastX) * 4; lastX = cart.x;
    trolley.setAttribute("transform", `translate(${cart.x.toFixed(1)} ${G}) scale(${CS}) rotate(${cart.wob.toFixed(2)} 70 -4)`);
    wheels.forEach((w, i) => w.setAttribute("transform", `rotate(${cart.spin.toFixed(1)} ${i ? 102 : 40} -4)`));
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .04; }
  });
  hero.pos.x = xs[0] - 260; S.cam.x = 0; S.cam.zoom = 1.08;
  const T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });
  const PUSH = { armL: -66, armR: -76, lean: 5 };

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  const pushTo = (x) => {
    const dur = Math.min(1.9, Math.max(.6, Math.abs(x - hero.pos.x) / 250));
    return gsap.timeline().add(() => { follow = () => hero.pos.x + 60; }).add(T(PUSH, .25)).add(hero.pup.walking(true), 0)
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0).to(cart, { wob: 1.5, duration: .12, yoyo: true, repeat: Math.round(dur / .24) }, 0)
      .add(hero.pup.walking(false), dur - .15).add(() => { follow = null; }).add(S.camTo(S.frame(x + 60), .45, "sine.out"));
  };
  const tick = (j) => { const t = world.querySelectorAll(".mc-tick")[j]; if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j]} ${G - 214}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  // where the next item sits in the trolley (stacking up and over the rim)
  const slot = (n) => ({ x: 46 + (n % 3) * 30, y: -50 - Math.floor(n / 3) * 24 });
  const putCapOn = () => {
    const head = hero.svg.querySelector(".ch-head");
    if (!head || head.querySelector(".mc-cap")) return;
    head.insertAdjacentHTML("beforeend", `<g class="mc-cap"><path d="M52 92 Q50 34 120 30 Q190 34 188 92 Q160 80 120 80 Q80 80 52 92 Z" fill="${BLU}" stroke="#131a35" stroke-width="3"/><path d="M150 84 Q196 80 214 94 Q190 100 150 96 Z" fill="#131a35"/><g transform="translate(120 58)">${badge(0, 0, 15)}</g></g>`);
  };
  // grab an item off the stand and toss it into the trolley (or miss)
  const grabToss = (j, miss) => {
    const it = stand[j], k = sel[j], x = xs[j], tl = gsap.timeline().add(() => hero.pup.face("determined"));
    tl.add(T({ armL: 130, armR: 0, lean: -5, look: -6, headTilt: 6 }, .3, "back.out(2)"))
      .to(it, { x: x - 52, y: G - 128, scale: 1.1, duration: .25, ease: "power2.out" });
    if (k === "cap" && !miss) return tl.to(it, { x: () => hero.pos.x, y: G - 152, scale: 1.4, duration: .35, ease: "power2.inOut" }).add(() => { it.setAttribute("opacity", 0); putCapOn(); hero.pup.face("happy"); })
      .add(T({ armL: 0, lean: 0, look: 0, headTilt: -6 }, .3)).add(hero.pup.jump(16));
    const s = slot(loaded), tx = () => cart.x + s.x * CS, ty = G + s.y * CS;
    tl.add(T({ armL: -60, lean: 6, look: 6, headTilt: 0 }, .16, "power3.in"));
    const p = { t: 0 }; let sx, sy;
    tl.add(() => { const m = gsap.getProperty(it, "x"), n = gsap.getProperty(it, "y"); sx = m; sy = n; })
      .to(p, { t: 1, duration: .55, ease: "none", onUpdate() {
        const ex = miss ? tx() + 70 : tx(), ey = miss ? G - 96 : ty;
        gsap.set(it, { x: sx + (ex - sx) * p.t, y: sy + (ey - sy) * p.t - 70 * 4 * p.t * (1 - p.t), rotation: p.t * (miss ? 300 : 200), scale: 1.1 - .3 * p.t });
      } });
    if (miss) return tl.add(() => { S.puff(tx() + 70, G - 96, "#fff", 6, 24); gsap.to(cart, { wob: 4, duration: .08, yoyo: true, repeat: 3 }); })
      .to(it, { x: "+=120", y: G - 14, rotation: "+=260", duration: .6, ease: "bounce.out" }).to(it, { x: "+=60", rotation: "+=120", duration: .5, ease: "power2.out" });
    return tl.add(() => {   // lands: move it into the trolley so it rides along
      gsap.set(it, { opacity: 0 }); const g = el("g", { transform: `translate(${s.x} ${s.y})` }, load), inner = el("g", {}, g); inner.innerHTML = ITEM[k]; loaded++; inCart.push({ j, g, n: loaded - 1 });
      gsap.fromTo(inner, { y: -14 }, { y: 0, duration: .3, ease: "bounce.out" }); gsap.to(cart, { wob: 3, duration: .08, yoyo: true, repeat: 1 });
      S.sparkle(tx(), ty - 10, 6);
    }).add(T({ armL: 0, lean: 0, look: 0 }, .3));
  };
  const settle = (tl) => tl.add(() => { follow = null; hero.pup.walking(false); hero.pos.x = xs[at]; gsap.set(st, { lean: 0, jumpY: 0, sx: 1, sy: 1 }); }).add(S.camTo(S.frame(xs[at] + 60), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline().add(pushTo(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); }).add(T({ armL: 0, armR: 0, lean: 0 }, .3)));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1 })     // eyes the merch, rubs his hands
        .to(st, { look: -6, headTilt: 7, duration: .35 }).to(st, { look: 0, headTilt: 0, duration: .35 }, "+=.7")
        .to(st, { armL: -40, armR: 40, duration: .14, yoyo: true, repeat: 3 });
    },
    hurry() {
      hero.pup.face("worried");
      if (REDUCED_MOTION || drop) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweatT = gsap.fromTo(drop, { x: hero.pos.x - 34, y: G - 150, opacity: 1 }, { y: G - 124, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, k = sel[j], last = j === sel.length - 1, x = xs[j];
      const tl = settle(gsap.timeline());
      if (last) {
        // Checkout: roll up to the counter, ka-ching, a very long receipt, confetti.
        const reg = kit(j);
        tl.add(pushTo(x + 70)).add(() => { hero.pup.face("happy"); tick(j); })
          .add(() => { reg.screen.setAttribute("fill", "#ffe14d"); reg.text.textContent = "PAID ✓"; S.sparkle(x + 228, G - 107, 10); S.say(hero, "Ka-ching!! 🛒", 4); })
          .fromTo(reg.reg, { y: 0 }, { y: -6, duration: .1, yoyo: true, repeat: 3 }, "<")
          .to(reg.receipt, { attr: { height: 70 }, duration: 1.4, ease: "steps(14)" }, "<")
          .add(() => S.confetti(x + 150, G - 180, 70), "<.3")
          .add(T({ armL: 0, armR: 0, lean: 0 }, .2), "<").add(hero.pup.cheer(2), "<")
          .to(S.cam, { zoom: 1.2, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(grabToss(j, false)).add(() => { tick(j); hero.pup.face("happy"); S.say(hero, stations[j].l + " ✓"); })
          .add(pushTo(xs[j + 1]), "+=.3").add(T({ armL: 0, armR: 0, lean: 0 }, .3)).add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const it = stand[s], h = home[s], tl = settle(gsap.timeline()).add(S.knock(hero, "Put it back!"));
      tl.add(() => S.untick(world.querySelectorAll(".mc-tick")[s]), "<");
      if (it && h) tl.add(() => {
        let fx, fy;
        if (sel[s] === "cap") { const c = hero.svg.querySelector(".mc-cap"); if (c) c.remove(); fx = hero.pos.x; fy = G - 152; }
        else {
          const e = inCart.length && inCart[inCart.length - 1].j === s ? inCart.pop() : null;
          if (e) { e.g.remove(); loaded--; }
          const p = slot(loaded); fx = cart.x + p.x * CS; fy = G + p.y * CS;
        }
        it.setAttribute("opacity", 1);
        gsap.set(it, { x: fx, y: fy, opacity: 1, rotation: 0, scale: .8 });
        gsap.to(it, { x: h.x, y: h.y, scale: 1, duration: .6, ease: "power2.inOut" });
        gsap.fromTo(it, { rotation: 0 }, { rotation: -360, duration: .6, ease: "power1.inOut" });
      }, "<.3");
      tl.add(pushTo(xs[s]), "+=.5").add(T({ armL: 0, armR: 0, lean: 0 }, .3)).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at], tl = settle(gsap.timeline());
      if (k === "checkout") {
        const reg = kit(at);
        tl.add(pushTo(x + 70)).add(() => { reg.screen.setAttribute("fill", "#e5484d"); reg.text.textContent = "DECLINED"; })
          .fromTo(reg.reg, { x: 0 }, { x: 4, duration: .06, yoyo: true, repeat: 7 }, "<");
      } else tl.add(grabToss(at, true));
      tl.add(S.camTo(S.frame(x + 80), .5))
        .add(() => S.say(hero, timeout ? "Too slow!" : k === "checkout" ? "Card declined?!" : ["Oops!", "Noooo!", "Butterfingers!"][Math.floor(Math.random() * 3)], 3.4), "<")
        .add(T({ armL: 0, armR: 0, lean: 0 }, .2), "<").add(hero.pup.slump(), "<").add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { stopRoutine(); gsap.killTweensOf(cart); S.destroy(); },
  };
  function kit(j) { const g = world.querySelectorAll(".mc-reg")[0]; return { reg: g, screen: g.querySelector(".mc-screen"), text: g.querySelector(".mc-screen-t"), receipt: world.querySelector(".mc-receipt") }; }
};

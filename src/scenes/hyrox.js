
/* =====================================================================
   SCENE · Michelle: "Finish her HYROX race"  (an indoor race hall, side-on)
   ---------------------------------------------------------------------
   Setting     A big race hall at night: stadium lights, a crowd behind the barriers, LED boards,
               a dark floor with a yellow lane line. Each station has its own mat, kit and a
               hanging board. Lights, crowd and boards scroll at different speeds (parallax).
               All branding is generic ("RACE DAY"); no real event logos.
   Characters  Michelle (long curls, glasses). A spotlight follows her. The crowd bobs and goes
               wild at the finish.
   Stations    Run · SkiErg · Sled push · Sled pull · Burpee broad jumps · Rowing · Farmers carry ·
               Sandbag lunges · Wall balls · Final sprint (shorter games use a spread of them). A correct answer plays a short burst of that exercise,
               then she runs to the next station.
   Win         Sprint through the finish arch, the tape snaps, confetti, a medal, the crowd erupts.
   Fail        Mid-exercise she runs out of gas: hands on knees, sweating, slumps.
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.michelle = function hyroxScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.michelle, GAP = 380, X0 = 170;
  const KIT = ["run", "ski", "push", "pull", "burpee", "row", "carry", "lunge", "wallball", "sprint"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP), FIN = xs[xs.length - 1] + 300;
  S.worldWidth = FIN + 320;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="hx-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0c1d"/><stop offset=".7" stop-color="#23204a"/><stop offset="1" stop-color="#352f63"/></linearGradient>
    <radialGradient id="hx-lamp"><stop offset="0" stop-color="#fffbe8"/><stop offset=".25" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="hx-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d4a5c"/><stop offset="1" stop-color="#2b2a35"/></linearGradient>
    <radialGradient id="hx-spot"><stop offset="0" stop-color="#fff6c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
    <linearGradient id="hx-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".22"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>
    <linearGradient id="hx-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b5d68"/><stop offset=".5" stop-color="#9599a6"/><stop offset="1" stop-color="#4a4c56"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#hx-wall)" }, S.sky);
  const lamps = S.layer(.2), boards = S.layer(.45), crowd = S.layer(.7), world = S.layer(1);
  for (let x = -60; x < W * .2 + 800; x += 150) {
    el("circle", { cx: x, cy: 34, r: 46, fill: "url(#hx-lamp)" }, lamps);
    el("rect", { x: x - 16, y: 24, width: 32, height: 14, rx: 4, fill: "#e9e9f2" }, lamps);
  }
  // LED boards with scrolling chevrons
  const led = el("g", {}, boards);
  for (let x = -100; x < W * .45 + 900; x += 300) {
    led.insertAdjacentHTML("beforeend", `<rect x="${x}" y="150" width="280" height="34" rx="4" fill="#111" stroke="#2c2c34" stroke-width="3"/>
      <text class="hx-led" x="${x + 140}" y="168" text-anchor="middle" dominant-baseline="central">RACE DAY ▸▸▸</text>`);
  }
  // crowd: rows of heads behind a barrier; they bob, and go wild at the finish
  const fans = [];
  const shirt = ["#f5c400", "#ff5d8f", "#3bceac", "#5e60ce", "#ff8c42", "#e9e9f2", "#4aa3df"];
  for (let row = 0; row < 2; row++) for (let x = -80 + row * 18; x < W * .7 + 900; x += 36) {
    const f = el("g", {}, crowd), y = 226 + row * 22, c = shirt[(x * 7 + row) % shirt.length | 0];
    f.innerHTML = `<rect x="${x - 13}" y="${y}" width="26" height="40" rx="10" fill="${row ? "#2a2650" : "#1d1a3a"}"/><circle cx="${x}" cy="${y - 8}" r="11" fill="${row ? "#3a3566" : "#2b2752"}"/><rect x="${x - 13}" y="${y + 6}" width="26" height="6" fill="${c}" opacity=".5"/>`;
    fans.push({ g: f, ph: Math.random() * 6, amp: 1 });
  }
  el("rect", { x: -200, y: 262, width: W * .7 + 1200, height: 30, fill: "#121119" }, crowd);
  el("rect", { x: -200, y: 262, width: W * .7 + 1200, height: 5, fill: "#f5c400" }, crowd);

  // floor, lane line, station mats, kit and boards
  el("rect", { x: -400, y: G - 40, width: W + 800, height: 200, fill: "url(#hx-floor)" }, world);
  el("path", { d: `M-400 ${G + 18} H${W + 400}`, stroke: "#f5c400", "stroke-width": 3, "stroke-dasharray": "22 16", opacity: .8 }, world);
  const spot = el("ellipse", { cx: 0, cy: G + 2, rx: 90, ry: 18, fill: "url(#hx-spot)" }, world);
  const cone = el("path", { fill: "url(#hx-cone)" }, world);
  const kit = {};
  sel.forEach((k, j) => {
    const x = xs[j], g = el("g", {}, world);
    if (k !== "run" && k !== "sprint") g.insertAdjacentHTML("beforeend", `<rect x="${x - 80}" y="${G - 8}" width="220" height="20" rx="6" fill="#17161c"/>`);
    // hanging station board
    const lab = `${j + 1} · ${stations[j].l.toUpperCase()}`, w = Math.max(120, lab.length * 8.6 + 30);
    g.insertAdjacentHTML("beforeend", `<path d="M${x + 30 - w / 3} -10 L${x + 30 - w / 3} 74 M${x + 30 + w / 3} -10 L${x + 30 + w / 3} 74" stroke="#55535f" stroke-width="2"/>
      <rect x="${x + 30 - w / 2}" y="74" width="${w}" height="32" rx="6" fill="#f5c400" stroke="#111" stroke-width="3"/>
      <text class="hx-board" x="${x + 30}" y="90" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="hx-tick" opacity="0"><circle cx="${x + 30 + w / 2}" cy="76" r="11" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x + 25 + w / 2} 76 l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    const m = el("g", {}, g); kit[j] = m;
    if (k === "run" && j === 0) m.innerHTML = `<rect x="${x - 70}" y="${G - 150}" width="12" height="166" fill="#111"/><rect x="${x + 58}" y="${G - 150}" width="12" height="166" fill="#111"/><rect x="${x - 76}" y="${G - 172}" width="152" height="30" rx="5" fill="#111"/><text class="hx-arch" x="${x}" y="${G - 157}" text-anchor="middle" dominant-baseline="central">START</text>`;
    if (k === "ski") m.innerHTML = `<rect x="${x + 44}" y="${G - 186}" width="22" height="200" rx="6" fill="#26252d"/><rect x="${x + 40}" y="${G - 196}" width="30" height="26" rx="6" fill="#3b3a46"/><rect x="${x + 30}" y="${G + 4}" width="50" height="10" rx="4" fill="#26252d"/>
      <path class="hx-cords" d="M${x + 48} ${G - 176} L${x + 12} ${G - 130} M${x + 62} ${G - 176} L${x + 20} ${G - 128}" stroke="#aaa" stroke-width="2"/>`;
    if (k === "push") m.innerHTML = `<g class="hx-sled"><path d="M${x + 36} ${G + 10} h70 l8 -10 M${x + 44} ${G + 4} v-58 M${x + 98} ${G + 4} v-58" stroke="url(#hx-metal)" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${x + 52}" y="${G - 34}" width="38" height="34" rx="4" fill="#2a2a30"/><circle cx="${x + 71}" cy="${G - 17}" r="13" fill="#3d3d46" stroke="#f5c400" stroke-width="2"/></g>`;
    if (k === "pull") m.innerHTML = `<g class="hx-sled"><path d="M${x + 150} ${G + 10} h70 l8 -10" stroke="url(#hx-metal)" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${x + 164}" y="${G - 30}" width="40" height="32" rx="4" fill="#2a2a30"/><circle cx="${x + 184}" cy="${G - 14}" r="12" fill="#3d3d46" stroke="#f5c400" stroke-width="2"/></g><path class="hx-rope" d="" stroke="#c9a36b" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (k === "row") m.innerHTML = `<rect x="${x - 60}" y="${G - 4}" width="170" height="10" rx="5" fill="url(#hx-metal)"/><circle class="hx-fly" cx="${x + 104}" cy="${G - 24}" r="26" fill="#26252d" stroke="#3b3a46" stroke-width="6"/><path class="hx-spoke" d="M${x + 104} ${G - 44} V${G - 4} M${x + 84} ${G - 24} H${x + 124}" stroke="#55535f" stroke-width="4"/><rect x="${x - 22}" y="${G - 16}" width="44" height="12" rx="4" fill="#3b3a46"/>`;
    if (k === "carry") m.innerHTML = `<g class="hx-kb">${Rig.HELD.kettlebell(x - 30, G - 36)}${Rig.HELD.kettlebell(x + 30, G - 36)}</g>`;
    if (k === "lunge") m.innerHTML = `<g class="hx-bag"><rect x="${x - 44}" y="${G - 22}" width="88" height="26" rx="13" fill="#3b4a30"/><path d="M${x - 30} ${G - 9} h60" stroke="#2a3522" stroke-width="3"/></g>`;
    if (k === "wallball") m.innerHTML = `<rect x="${x + 70}" y="${G - 300}" width="70" height="316" fill="#2b2a36" stroke="#3b3a46" stroke-width="4"/><circle cx="${x + 70}" cy="${G - 236}" r="18" fill="none" stroke="#f5c400" stroke-width="6"/><circle cx="${x + 70}" cy="${G - 236}" r="6" fill="#f5c400"/>`;
  });
  // finish arch with tape
  const fin = el("g", {}, world);
  fin.innerHTML = `<rect x="${FIN - 90}" y="${G - 190}" width="16" height="206" fill="#111"/><rect x="${FIN + 74}" y="${G - 190}" width="16" height="206" fill="#111"/><rect x="${FIN - 98}" y="${G - 220}" width="196" height="40" rx="6" fill="#f5c400" stroke="#111" stroke-width="4"/><text class="hx-finish" x="${FIN}" y="${G - 200}" text-anchor="middle" dominant-baseline="central">FINISH</text>`;
  const tapeL = el("path", { d: `M${FIN - 74} ${G - 90} L${FIN} ${G - 86}`, stroke: "#ff5d8f", "stroke-width": 5, "stroke-linecap": "round" }, fin);
  const tapeR = el("path", { d: `M${FIN} ${G - 86} L${FIN + 74} ${G - 90}`, stroke: "#ff5d8f", "stroke-width": 5, "stroke-linecap": "round" }, fin);

  const hero = S.actor(P); world.appendChild(hero.g);
  const wb = el("g", { opacity: 0 }, world); wb.innerHTML = Rig.HELD.ball(0, 0);    // the wall ball in flight
  const bag = el("g", { opacity: 0 }); world.insertBefore(bag, hero.g);       // sandbag sits behind her head, on the shoulders bag.innerHTML = `<rect x="-44" y="-13" width="88" height="26" rx="13" fill="#3b4a30"/><path d="M-30 0 h60" stroke="#2a3522" stroke-width="3"/>`;
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);

  let follow = null, routine = null, drop = null, sweatT = null, at = 0, hype = 0;
  const st = hero.pup.st, rope = { on: 0, x2: 0 }, ropeEl = () => world.querySelector(".hx-rope");
  S.addTicker(() => {
    const x = hero.pos.x, t = performance.now() / 1000;
    spot.setAttribute("cx", x.toFixed(1));
    cone.setAttribute("d", `M${(x - 26).toFixed(1)} -20 L${(x + 26).toFixed(1)} -20 L${(x + 95).toFixed(1)} ${G + 2} L${(x - 95).toFixed(1)} ${G + 2} Z`);
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .045; }
    if (!REDUCED_MOTION) fans.forEach(f => f.g.setAttribute("transform", `translate(0 ${(-Math.abs(Math.sin(t * (2 + hype * 5) + f.ph)) * (1.5 + hype * 9)).toFixed(1)})`));
    if (bag._on) bag.setAttribute("transform", `translate(${x.toFixed(1)} ${(G - 152 * st.sy * hero.k + st.jumpY * hero.k).toFixed(1)})`);
    const r = ropeEl(); if (r) r.setAttribute("d", rope.on ? `M${(x + 8).toFixed(1)} ${G - 64} Q${((x + rope.x2) / 2).toFixed(1)} ${G - 20} ${rope.x2.toFixed(1)} ${G - 14}` : "");
  });
  hero.pos.x = xs[0] - 200; S.cam.x = 0; S.cam.zoom = 1.08;

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  const runTo = (x, sprint) => {
    const d = Math.abs(x - hero.pos.x), dur = Math.min(sprint ? 1.6 : 1.9, Math.max(.5, d / (sprint ? 330 : 260)));
    return gsap.timeline().add(() => { follow = () => hero.pos.x; hero.pup.pose("rest", .2); hero.pup.face("determined"); })
      .add(hero.pup.running(true)).to(st, { lean: 6, duration: .25 }, 0)
      .to(hero.pos, { x, duration: dur, ease: "power1.inOut" }, 0)
      .add(hero.pup.running(false), dur - .2).to(st, { lean: 0, duration: .3 }, dur - .2)
      .add(() => { follow = null; }).add(S.camTo(S.frame(x), .45, "sine.out"));
  };
  const reps = (n, one) => { const tl = gsap.timeline(); for (let i = 0; i < n; i++) tl.add(one(i)); return tl; };
  const T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });
  const tick = (j) => { const t = world.querySelectorAll(".hx-tick")[j]; if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] + 30} 90` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  const handsOnKnees = () => gsap.timeline().add(() => { hero.pup.face("sad"); hero.pup.hold("l", null).hold("r", null); bag._on = false; gsap.to(bag, { opacity: 0, duration: .2 }); })
    .add(T({ armL: -38, armR: 38, sy: .88, sx: 1.05, headY: 7, lean: 0, jumpY: 0, legL: 6, legR: -6, idle: .3 }, .5, "power2.out"))
    .to(st, { sy: .9, duration: .5, yoyo: true, repeat: 3, ease: "sine.inOut" });                 // heavy breathing

  // One short burst of each exercise. `tired` = the fail version (a slow rep, then out of gas).
  const EX = {
    ski: (x, tired) => reps(tired ? 1 : 3, () => gsap.timeline()
      .add(T({ armL: 150, armR: -150, sy: 1.04, sx: .98 }, tired ? .6 : .32, "power2.out"))
      .add(T({ armL: 10, armR: -10, sy: .82, sx: 1.08, headY: 4 }, tired ? .7 : .24, "power3.in"))
      .add(T({ sy: 1, sx: 1, headY: 0 }, .2))),
    push: (x, tired) => {
      const sled = kit[at].querySelector(".hx-sled"), dist = tired ? 30 : 150, dur = tired ? 1.4 : 1.5;
      return gsap.timeline().add(T({ armL: -70, armR: -80, lean: 12, sy: .92 }, .3))
        .add(hero.pup.walking(true)).to(hero.pos, { x: x + dist, duration: dur, ease: "power1.inOut" }, "<")
        .to(sled, { x: dist, duration: dur, ease: "power1.inOut" }, "<").add(hero.pup.walking(false))
        .add(T({ lean: 0, sy: 1 }, .3)).add(() => { if (!tired) S.puff(x + dist + 110, G + 4, "#55535f", 6, 30); });
    },
    pull: (x, tired) => {
      const sled = kit[at].querySelector(".hx-sled");
      const tl = gsap.timeline().add(() => { rope.on = 1; rope.x2 = x + 150; }).add(T({ armL: -40, armR: -60, lean: -6 }, .3));
      for (let i = 0; i < (tired ? 1 : 4); i++) {
        tl.add(T({ armL: 40, armR: -100, sy: .95 }, tired ? .5 : .22)).add(T({ armL: -60, armR: 10, sy: 1 }, tired ? .5 : .22))
          .to(sled, { x: `-=${tired ? 12 : 30}`, duration: .3, ease: "power2.out" }, "<").to(rope, { x2: `-=${tired ? 12 : 30}`, duration: .3, ease: "power2.out" }, "<");
      }
      return tl.add(T({ lean: 0 }, .2)).add(() => { if (!tired) rope.on = 0; });
    },
    burpee: (x, tired) => reps(tired ? 1 : 3, () => gsap.timeline()
      .add(T({ sy: .55, sx: 1.2, armL: -20, armR: 20, headY: 10 }, tired ? .6 : .22, "power2.in"))             // down
      .add(T({ sy: .9, sx: 1.05, armL: 60, armR: -60, headY: 0 }, .16))
      .add(T({ sy: 1.08, sx: .95, armL: 150, armR: -150 }, .14, "power2.out"))                               // jump forward, arms up
      .to(hero.pos, { x: `+=${tired ? 10 : 44}`, duration: .42, ease: "sine.inOut" }, "<")
      .to(st, { jumpY: tired ? -8 : -40, duration: .21, ease: "power2.out", yoyo: true, repeat: 1 }, "<")
      .add(T({ sy: .86, sx: 1.1 }, .07)).add(T({ sy: 1, sx: 1 }, .25, "back.out(3)"))),
    row: (x, tired) => {
      const fly = kit[at].querySelector(".hx-spoke");
      const tl = gsap.timeline().add(T({ jumpY: 52, legL: 70, legR: -70, sy: .96, idle: 0 }, .4, "power2.inOut"));
      for (let i = 0; i < (tired ? 1 : 4); i++) tl.add(T({ armL: 60, armR: -60, lean: -7 }, tired ? .6 : .3, "power2.out"))
        .to(fly, { rotation: `+=${tired ? 40 : 160}`, svgOrigin: `${xs[at] + 104} ${G - 24}`, duration: .5, ease: "power2.out" }, "<")
        .add(T({ armL: -40, armR: 40, lean: 6 }, tired ? .7 : .35));
      return tired ? tl : tl.add(T({ jumpY: 0, legL: 0, legR: 0, sy: 1, lean: 0, armL: 0, armR: 0, idle: 1 }, .35, "back.out(2)"));
    },
    carry: (x, tired) => {
      const kb = kit[at].querySelector(".hx-kb"), dist = tired ? 40 : 170;
      return gsap.timeline().add(T({ sy: .8, sx: 1.1, headY: 6 }, .3)).add(() => { kb.setAttribute("opacity", 0); hero.pup.hold("l", "kettlebell").hold("r", "kettlebell"); })
        .add(T({ sy: 1, sx: 1, headY: 0, armL: -4, armR: 4, idle: 0 }, .3, "back.out(2)"))
        .add(hero.pup.walking(true)).to(hero.pos, { x: x + dist, duration: tired ? 1.2 : 1.6, ease: "power1.inOut" }, "<").add(hero.pup.walking(false))
        .add(() => { if (!tired) { hero.pup.hold("l", null).hold("r", null); S.puff(hero.pos.x, G + 4, "#55535f", 5, 26); } }).add(T({ idle: 1 }, .2));
    },
    lunge: (x, tired) => {
      const tl = gsap.timeline().add(T({ sy: .85, headY: 4 }, .25)).add(() => { kit[at].querySelector(".hx-bag").setAttribute("opacity", 0); bag._on = true; gsap.set(bag, { opacity: 1 }); })
        .add(T({ sy: 1, headY: 0, armL: 120, armR: -120 }, .3, "back.out(2)"));
      for (let i = 0; i < (tired ? 1 : 3); i++) {
        const s = i % 2 ? 1 : -1;
        tl.add(T({ legL: 22 * s, legR: 22 * s, sy: .8, sx: 1.06 }, tired ? .6 : .3)).to(hero.pos, { x: `+=${tired ? 8 : 44}`, duration: tired ? .6 : .3, ease: "sine.inOut" }, "<")
          .add(T({ legL: 0, legR: 0, sy: 1, sx: 1 }, tired ? .5 : .25));
      }
      return tired ? tl : tl.add(() => { bag._on = false; gsap.to(bag, { y: "+=40", opacity: 0, duration: .3 }); }).add(T({ armL: 0, armR: 0 }, .3));
    },
    wallball: (x, tired) => {
      const tl = gsap.timeline().add(() => hero.pup.hold("r", "ball")).add(T({ armL: -46, armR: 46 }, .3));
      for (let i = 0; i < (tired ? 1 : 3); i++) {
        tl.add(T({ sy: .76, sx: 1.12, headY: 6 }, tired ? .6 : .28, "power2.in"))                           // squat
          .add(T({ sy: 1.06, sx: .96, headY: 0, armL: 130, armR: -130 }, .2, "power2.out"))                  // drive up, throw
          .add(() => { hero.pup.hold("r", null); gsap.set(wb, { opacity: 1, x: hero.pos.x, y: G - 150 }); })
          .to(wb, { x: tired ? x + 30 : x + 70, y: tired ? G - 190 : G - 236, duration: .35, ease: "power2.out" })
          .add(() => { if (!tired) S.sparkle(x + 70, G - 236, 6); })
          .to(wb, { x: tired ? x + 60 : hero.pos.x, y: tired ? G - 10 : G - 150, duration: .35, ease: "power2.in" });
        if (tired) tl.to(wb, { x: x + 120, duration: .6, ease: "power2.out" });
        else tl.add(() => { gsap.set(wb, { opacity: 0 }); hero.pup.hold("r", "ball"); }).add(T({ sy: 1, sx: 1, armL: -46, armR: 46 }, .15));
      }
      return tired ? tl : tl.add(() => { hero.pup.hold("r", null); }).add(T({ armL: 0, armR: 0 }, .3));
    },
  };

  const settle = (tl) => tl.add(() => { follow = null; rope.on = 0; hero.pup.running(false); hero.pos.x = xs[at]; gsap.set(st, { jumpY: 0, legL: 0, legR: 0, lean: 0, sx: 1, sy: 1, headY: 0, idle: 1 }); })
    .add(S.camTo(S.frame(xs[at]), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline()
        .add(runTo(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); })
        .add(hero.pup.jump(26)).add(hero.pup.pose("rest", .3)));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.2, delay: 1.2 })            // shake out the arms, bounce on the toes
        .to(st, { armL: 24, armR: -24, duration: .12, yoyo: true, repeat: 3, ease: "sine.inOut" })
        .to(st, { jumpY: -6, duration: .15, yoyo: true, repeat: 3, ease: "sine.inOut" }, "+=.4");
    },
    hurry() {
      hero.pup.face("worried");
      if (REDUCED_MOTION || drop) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweatT = gsap.fromTo(drop, { x: hero.pos.x + 34, y: G - 150, opacity: 1 }, { y: G - 124, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, k = sel[j], last = j === sel.length - 1;
      const tl = settle(gsap.timeline()).add(() => hero.pup.face("determined"));
      if (EX[k]) tl.add(EX[k](xs[j], false));
      tl.add(() => { tick(j); S.sparkle(xs[j] + 30, 90); });
      if (last) {
        // Finale: sprint through the tape, confetti, medal, crowd goes wild.
        tl.add(() => { hype = 1; S.say(hero, "Final sprint!!"); }).add(runTo(FIN + 60, true))
          .add(() => { S.confetti(FIN, G - 200, 70); S.shake(4); }, "-=1.05")
          .to(tapeL, { rotation: 70, svgOrigin: `${FIN - 74} ${G - 90}`, duration: .5, ease: "power2.out" }, "-=1.05")
          .to(tapeR, { rotation: -70, svgOrigin: `${FIN + 74} ${G - 90}`, duration: .5, ease: "power2.out" }, "<")
          .add(() => {
            hero.svg.querySelector(".ch-torso").insertAdjacentHTML("beforeend", `<g class="hx-medal"><path d="M104 190 L120 222 L136 190" stroke="#e5484d" stroke-width="7" fill="none"/><circle cx="120" cy="232" r="14" fill="#f5c400" stroke="#b88a00" stroke-width="3"/><path d="M114 232 l4 4 l8 -9" stroke="#fff" stroke-width="3" fill="none"/></g>`);
            S.sparkle(hero.pos.x, G - 100, 10); S.say(hero, "Finished!! 🏅", 4);
          })
          .add(hero.pup.cheer(2)).to(S.cam, { zoom: 1.2, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(() => { hero.pup.face("happy"); S.say(hero, stations[j].l + " ✓"); }).add(T({ armL: 0, armR: 0, idle: 1 }, .2))
          .add(runTo(xs[j + 1]), "+=.15").add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const tl = settle(gsap.timeline()).add(S.knock(hero, "Penalty! Back a station"))
        .add(() => S.untick(world.querySelectorAll(".hx-tick")[s]), "<")
        .add(S.turned(hero, runTo(xs[s]))).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at];
      const tl = settle(gsap.timeline()).add(() => hero.pup.face(timeout ? "worried" : "determined"));
      if (EX[k]) tl.add(EX[k](x, true));
      else tl.add(hero.pup.running(true)).to(hero.pos, { x: x + 90, duration: 1.4, ease: "power2.out" }, "<").add(hero.pup.running(false), "-=.4");  // runs out of gas
      tl.add(S.camTo(S.frame(x + 40), .5)).add(() => S.say(hero, timeout ? "Too slow!" : ["Out of gas!", "Noooo!", "My legs!"][Math.floor(Math.random() * 3)], 3.4), "<")
        .add(handsOnKnees(), "<");
      return S.run(tl);
    },
    destroy() { stopRoutine(); gsap.killTweensOf([rope, wb, bag, tapeL, tapeR]); S.destroy(); },
  };
};


/* =====================================================================
   SCENE · Adam: "Sink a birdie"  (one long par 5, side-on, early-morning light)
   ---------------------------------------------------------------------
   Setting     A parkland hole: tee box → tree line → fairway → bunker → pond → green with the flag.
               Sky, far hills and a mid tree line scroll at different speeds (parallax).
   Characters  Adam (backwards cap, moustache) with his club. A cheeky bird lives in the cup.
   Stations    Each station is a spot on the hole with a wooden sign. A correct answer plays that
               station's shot (drive, lofted shot over the trees, iron, sand blast, carry over the
               water, chip, putts) and Adam walks after the ball. The camera follows the ball.
   Win         The last putt drops, the flag pops, a birdie flies out of the cup, confetti, Adam cheers.
   Fail        The shot goes wrong for that spot: into the trees, a splash in the pond, stuck in the
               sand, a duff, or a lip-out on the green. Adam slumps.
   Triggers    intro → game start · think → new question (pre-shot routine) · hurry → 5 s left
               advance → correct answer · fail → wrong answer / time out (ends the run)
   ===================================================================== */
SCENE_BUILDERS.adam = function golfScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.adam;
  // The full hole, one entry per station in TEAM (same order). feat = what's drawn at the spot,
  // shot = how a correct answer plays it, dist = how far the ball travels, h = apex height.
  const HOLE = [
    { feat: "tee",      shot: "drive", dist: 470, h: 210 },
    { feat: "trees",    shot: "loft",  dist: 440, h: 260 },
    { feat: "fairway",  shot: "iron",  dist: 420, h: 160 },
    { feat: "bunker",   shot: "sand",  dist: 400, h: 150 },
    { feat: "water",    shot: "carry", dist: 450, h: 200 },
    { feat: "approach", shot: "iron",  dist: 400, h: 170 },
    { feat: "fringe",   shot: "chip",  dist: 230, h: 70 },
    { feat: "green",    shot: "putt",  dist: 140 },
    { feat: "green",    shot: "putt",  dist: 120 },
    { feat: "cup",      shot: "holeout", dist: 140 },
  ];
  // Same selection rule as the game (stationIndexes in stage.js).
  const sel = stationIndexes(HOLE.length, goal).map(i => ({ ...HOLE[i], i }));
  const X0 = 170, xs = [X0];
  sel.forEach((s, j) => { if (j < sel.length - 1) xs.push(xs[j] + s.dist); });
  const CUP = xs[xs.length - 1] + sel[sel.length - 1].dist;
  S.worldWidth = CUP + 300;
  const W = S.worldWidth;

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="gf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cbcf0"/><stop offset=".62" stop-color="#bfe6fb"/><stop offset="1" stop-color="#fff0cf"/></linearGradient>
    <radialGradient id="gf-sun"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#fff2b0"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="gf-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc25a"/><stop offset="1" stop-color="#4f9a3e"/></linearGradient>
    <linearGradient id="gf-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6df7c"/><stop offset="1" stop-color="#7cc95a"/></linearGradient>
    <linearGradient id="gf-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc3e8"/><stop offset="1" stop-color="#2f86c4"/></linearGradient>
    <radialGradient id="gf-sand" cy=".3"><stop offset="0" stop-color="#fbe8b6"/><stop offset="1" stop-color="#e4c47e"/></radialGradient>
    <radialGradient id="gf-tree" cx=".35" cy=".3"><stop offset="0" stop-color="#6fbf4f"/><stop offset=".6" stop-color="#3f8f3a"/><stop offset="1" stop-color="#2c6b2c"/></radialGradient>
    <radialGradient id="gf-ball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd6de"/></radialGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#gf-sky)" }, S.sky);
  el("circle", { cx: 500, cy: 92, r: 90, fill: "url(#gf-sun)" }, S.sky);
  el("circle", { cx: 500, cy: 92, r: 30, fill: "#fff8d8" }, S.sky);

  const clouds = S.layer(.08), hills = S.layer(.25), treeline = S.layer(.5), world = S.layer(1);
  for (let i = 0; i < 7; i++) {
    const c = el("g", { opacity: .92 }, clouds), x = i * 260 + 40, y = 40 + (i % 3) * 34, s = .7 + (i % 2) * .4;
    c.innerHTML = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="10" rx="56" ry="18" fill="#fff"/><circle cx="-22" cy="2" r="20" fill="#fff"/><circle cx="8" cy="-6" r="26" fill="#fff"/><circle cx="34" cy="4" r="17" fill="#fff"/></g>`;
    gsap.to(c, { x: 60, duration: 30 + i * 6, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }
  const wave = (w, base, amp, step, fill, parent) => { let d = `M-200 ${K.H} L-200 ${base}`; for (let x = -200; x <= w; x += step) d += ` Q${x + step / 2} ${base - amp * (1 + Math.sin(x * .013))} ${x + step} ${base}`; el("path", { d: d + ` L${w + step} ${K.H} Z`, fill }, parent); };
  wave(W * .25 + 900, G - 70, 46, 260, "#9fcf8a", hills);
  wave(W * .25 + 900, G - 40, 30, 180, "#86c070", hills);
  for (let x = -100; x < W * .5 + 900; x += 46 + (x % 3) * 8) {
    const h = 34 + ((x * 7) % 26);
    el("ellipse", { cx: x, cy: G - 22 - h / 2, rx: 24 + (x % 9), ry: h / 2 + 8, fill: x % 2 ? "#4f9a46" : "#5aa64c" }, treeline);
  }

  // ground: rough, mown fairway stripes, tee box, green, hazards
  el("rect", { x: -400, y: G - 10, width: W + 800, height: 200, fill: "url(#gf-ground)" }, world);
  for (let x = X0 + 40; x < CUP - 140; x += 64) el("path", { d: `M${x} ${G - 10} l40 0 l-16 90 l-40 0 Z`, fill: "#fff", opacity: .07 }, world);
  el("path", { d: `M${X0 - 70} ${G - 8} h140 l10 18 h-160 Z`, fill: "#9ad673" }, world);               // tee box
  [X0 - 54, X0 + 54].forEach(x => el("circle", { cx: x, cy: G - 4, r: 6, fill: "#e5484d", stroke: "#a72a2f", "stroke-width": 2 }, world));
  const greenFrom = Math.min(...sel.map((s, j) => (s.feat === "green" || s.feat === "cup") ? xs[j] : 1e9)) - 90;
  el("ellipse", { cx: (greenFrom + CUP + 120) / 2, cy: G + 4, rx: (CUP + 120 - greenFrom) / 2, ry: 18, fill: "url(#gf-green)" }, world);
  const trees = [], ponds = [];
  sel.forEach((s, j) => {
    const x = xs[j], nx = xs[j + 1] || CUP;
    if (s.feat === "trees") {
      const mid = (x + nx) / 2;
      [[-60, 150, 1], [0, 190, 1.15], [62, 140, .95]].forEach(([dx, h, sc]) => {
        const t = el("g", {}, world);
        t.innerHTML = `<rect x="${mid + dx - 8}" y="${G - h * .45}" width="16" height="${h * .45}" rx="5" fill="#7a5233"/>
          <ellipse cx="${mid + dx}" cy="${G - h * .62}" rx="${46 * sc}" ry="${h * .36}" fill="url(#gf-tree)"/>
          <ellipse cx="${mid + dx - 14 * sc}" cy="${G - h * .74}" rx="${18 * sc}" ry="${12 * sc}" fill="#fff" opacity=".12"/>`;
        trees.push({ g: t, x: mid + dx, top: G - h, hit: false });
      });
    }
    if (s.feat === "bunker") el("ellipse", { cx: x, cy: G + 4, rx: 74, ry: 15, fill: "url(#gf-sand)", stroke: "#cfa85f", "stroke-width": 2 }, world);
    if (s.feat === "water") {
      const mid = (x + nx) / 2, pond = el("g", {}, world);
      pond.innerHTML = `<ellipse cx="${mid}" cy="${G + 6}" rx="150" ry="20" fill="url(#gf-water)"/><path d="M${mid - 90} ${G + 2} q20 -5 40 0 M${mid + 20} ${G + 10} q20 -5 40 0" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        ${[-150, -140, 146, 156].map(dx => `<path d="M${mid + dx} ${G + 6} q-4 -26 2 -40" stroke="#3d7a2f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="${mid + dx + 2}" cy="${G - 34}" rx="3" ry="9" fill="#7a4e2b"/>`).join("")}`;
      ponds.push({ x: mid });
    }
  });
  // the cup and flag
  el("ellipse", { cx: CUP, cy: G + 4, rx: 12, ry: 4, fill: "#1d2a1b" }, world);
  const flag = el("g", {}, world);
  flag.innerHTML = `<rect x="${CUP - 2}" y="${G - 120}" width="4" height="124" rx="2" fill="#f4f4f4" stroke="#999" stroke-width=".8"/>`;
  const cloth = el("path", { fill: "#e5484d" }, flag);
  // wooden signs at each spot, ticked off as you go
  const signs = sel.map((s, j) => {
    const g = el("g", {}, world), x = xs[j] - 104, lab = stations[j].l;
    const w = Math.max(76, lab.length * 7.4 + 24);
    g.innerHTML = `<rect x="${x - 3}" y="${G - 70}" width="6" height="66" rx="2" fill="#8a5a35"/>
      <rect x="${x - w / 2}" y="${G - 92}" width="${w}" height="30" rx="7" fill="#b9814f" stroke="#7a4e2b" stroke-width="2.5"/>
      <text class="gf-sign" x="${x}" y="${G - 76}" text-anchor="middle" dominant-baseline="central">${lab.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>
      <g class="gf-tick" opacity="0"><circle cx="${x + w / 2 - 2}" cy="${G - 92}" r="10" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x + w / 2 - 7} ${G - 92} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return g;
  });

  // ball, its shadow and trail; effects and speech go on top
  const trail = el("polyline", { fill: "none", stroke: "#fff", "stroke-width": 2.5, "stroke-dasharray": "2 7", "stroke-linecap": "round", opacity: .8 }, world);
  const ballShadow = el("ellipse", { rx: 5, ry: 1.8, fill: "rgba(0,0,0,.3)" }, world);
  const hero = S.actor(P, { prop: "club" }); world.appendChild(hero.g);
  const ballG = el("circle", { r: 4.6, fill: "url(#gf-ball)", stroke: "#9aa3ad", "stroke-width": .8 }, world);
  const bird = el("g", { opacity: 0 }, world);
  bird.innerHTML = `<g class="gf-bird"><ellipse cx="0" cy="0" rx="13" ry="10" fill="#4aa3df"/><circle cx="9" cy="-7" r="7.5" fill="#4aa3df"/><circle cx="11" cy="-9" r="2" fill="#1d1d22"/><path d="M16 -7 l7 2 l-7 2 Z" fill="#ffb020"/>
    <path class="gf-wing" d="M-4 -2 q-14 -18 -20 -2 q10 6 20 2 Z" fill="#2f86c4"/><path d="M-12 3 l-9 3 l9 2" fill="#2f86c4"/></g>`;
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);

  const ball = { x: xs[0] + 6, h: 0, s: 1 }, cupDepth = { v: 0 };
  let follow = null, routine = null, sweat = null, drop = null;
  S.addTicker(() => {
    ballG.setAttribute("cx", ball.x.toFixed(1)); ballG.setAttribute("cy", (G - 4.6 - ball.h + cupDepth.v).toFixed(1)); ballG.setAttribute("r", (4.6 * ball.s).toFixed(2));
    ballShadow.setAttribute("cx", ball.x.toFixed(1)); ballShadow.setAttribute("cy", G + 1); ballShadow.setAttribute("rx", (5 * Math.max(.3, 1 - ball.h / 300) * ball.s).toFixed(2));
    const t = performance.now() / 1000, wv = REDUCED_MOTION ? 0 : 1;
    cloth.setAttribute("d", `M${CUP + 2} ${G - 120} Q${CUP + 18} ${G - 116 + Math.sin(t * 5) * 4 * wv} ${CUP + 36} ${G - 110 + Math.sin(t * 5 + 1) * 3 * wv} L${CUP + 2} ${G - 96} Z`);
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .1; }
    // trees rustle when the ball flies past
    trees.forEach(tr => { if (!tr.hit && ball.h > 0 && Math.abs(ball.x - tr.x) < 30) { tr.hit = true; gsap.fromTo(tr.g, { rotation: 0, svgOrigin: `${tr.x} ${G}` }, { rotation: 2.5, duration: .12, yoyo: true, repeat: 3, ease: "sine.inOut", onComplete: () => { tr.hit = false; } }); } });
  });

  hero.pos.x = xs[0] - 170; S.cam.x = S.cam.maxX; S.cam.zoom = 1.2;
  let at = 0;   // index of the spot the ball is sitting at

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweat) { sweat.kill(); sweat = null; } if (drop) { drop.remove(); drop = null; } };
  // hold: after a shot the camera stays on the ball and Adam walks up into the shot (no panning back to fetch him)
  const walkTo = (x, hold = false) => {
    const d = Math.abs(x - hero.pos.x), dur = Math.min(1.7, Math.max(.5, d / 300));
    const tl = gsap.timeline().add(() => { follow = hold ? null : () => hero.pos.x; hero.pup.pose("rest", .25); }).add(hero.pup.walking(true))
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0).add(hero.pup.walking(false), dur - .15)
      .add(() => { follow = null; });
    return hold ? tl : tl.add(S.camTo(S.frame(x), .5, "sine.out"));
  };
  // A ball flight: arc to (x), then two bounces and a roll. Trail fades afterwards.
  const flight = (x, apex, dur, { bounces = 2, roll = 26, onLand } = {}) => {
    const pts = [], sx = ball.x, land = x - roll, tl = gsap.timeline();
    const p = { t: 0 };
    tl.add(() => { follow = () => ball.x; trail.setAttribute("opacity", .8); })
      .to(p, { t: 1, duration: dur, ease: "none", onUpdate() { ball.x = sx + (land - sx) * p.t; ball.h = 4 * apex * p.t * (1 - p.t); pts.push(`${ball.x.toFixed(1)},${(G - 4.6 - ball.h).toFixed(1)}`); trail.setAttribute("points", pts.join(" ")); } });
    if (onLand) tl.add(onLand);
    let bx = land, bh = apex * .12;
    for (let b = 0; b < bounces; b++, bh *= .4) {
      const r = roll * (b ? .25 : .45);
      tl.to(ball, { x: bx + r, duration: .32 * (bh / 30 + .5), ease: "none" }).to(ball, { h: bh, duration: .16 * (bh / 30 + .5), ease: "power2.out", yoyo: true, repeat: 1 }, "<");
      bx += r;
    }
    tl.to(ball, { x, duration: .4, ease: "power2.out" }).to(trail, { opacity: 0, duration: .6 }, "<").add(() => { follow = null; });
    return tl;
  };
  const roll = (x, dur = 1.1, ease = "power2.out") => gsap.timeline().add(() => { follow = () => ball.x; }).to(ball, { x, duration: dur, ease }).add(() => { follow = null; });
  const tick = (j) => { const t = signs[j] && signs[j].querySelector(".gf-tick"); if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] - 104} ${G - 92}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  const divot = (x) => S.puff(x, G - 2, sel[at].feat === "bunker" ? "#f0d9a0" : "#5d9e3e", sel[at].feat === "bunker" ? 18 : 7, sel[at].feat === "bunker" ? 70 : 34);

  // Before any shot: Adam at his ball, camera framed on him (in case the last action was cut short).
  const settle = (tl) => tl.add(() => { follow = null; hero.pup.walking(false); hero.pos.x = xs[at] - 6; ball.x = xs[at] + 6; ball.h = 0; ball.s = 1; }).add(S.camTo(S.frame(xs[at]), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      const tl = gsap.timeline()
        .to(S.cam, { x: S.frame(xs[0]), duration: 2.6, ease: "power2.inOut" }, .5)       // establishing pan: flag → tee
        .to(S.cam, { zoom: 1.1, duration: 2.6, ease: "sine.inOut" }, .5)
        .add(walkTo(xs[0] - 6), "-=.6")
        .add(() => S.say(hero, "Let's go team!"))
        .add(hero.pup.pose("address", .4));
      return S.run(tl);
    },
    think() {
      stopRoutine();
      S.idle.then(() => this.ready());
    },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      hero.pup.pose("address", .35);
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 1.5 })     // pre-shot routine: look up the hole, waggle
        .to(hero.pup.st, { look: 8, headTilt: -3, duration: .4, ease: "sine.inOut" }).to(hero.pup.st, { look: 3, headTilt: 4, duration: .4, ease: "sine.inOut" }, "+=.6")
        .to(hero.pup.st, { armL: -40, armR: 40, duration: .15, ease: "sine.inOut", yoyo: true, repeat: 3 });
    },
    hurry() {
      hero.pup.face("worried");
      if (REDUCED_MOTION || sweat) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweat = gsap.fromTo(drop, { x: hero.pos.x + 30, y: G - 128, opacity: 1 }, { y: G - 104, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, s = sel[j], last = j === sel.length - 1, nx = last ? CUP : xs[j + 1];
      const tl = settle(gsap.timeline()).add(() => hero.pup.face("determined"));
      if (s.shot === "putt" || s.shot === "holeout") {
        const imp = S.swingInto(tl, hero.pup, true);
        tl.add(last ? roll(CUP, 1.5, "power1.out") : roll(nx + 6, 1.2), imp);
      } else {
        const imp = S.swingInto(tl, hero.pup), dur = .9 + s.dist / 700;
        tl.add(() => { divot(xs[j] + 6); if (s.shot === "sand") S.shake(4); }, imp);
        tl.add(flight(nx + 6, s.h, dur, { roll: s.shot === "chip" ? 50 : 26, bounces: s.shot === "chip" ? 1 : 2, onLand: () => S.puff(ball.x, G - 2, "#5d9e3e", 5, 24) }), imp);
        tl.add(hero.pup.pose("watch", .4), imp + .8);
      }
      tl.add(() => { tick(j); S.sparkle(xs[j], G - 40); });
      if (last) {
        // Finale: the ball drops, flag pops, a birdie flies out of the cup, confetti and cheering.
        tl.to(cupDepth, { v: 7, duration: .18, ease: "power2.in" }).to(ball, { s: 0, duration: .12 }, "<.08")
          .add(() => { S.sparkle(CUP, G - 6, 12); hero.pup.face("surprised"); })
          .fromTo(flag, { y: 0 }, { y: -26, duration: .25, ease: "power2.out", yoyo: true, repeat: 1 })
          .set(bird, { opacity: 1, x: CUP, y: G - 4, scale: .2, svgOrigin: "0 0" }, "<")
          .to(bird, { scale: 1, y: G - 70, duration: .5, ease: "back.out(2)" }, "<")
          .to(bird.querySelector(".gf-wing"), { scaleY: -1, svgOrigin: "-4 -2", duration: .09, yoyo: true, repeat: 30, ease: "sine.inOut" }, "<")
          .to(bird, { x: CUP - 110, y: G - 150, duration: 1.1, ease: "sine.inOut" })
          .to(bird, { x: CUP + 260, y: G - 260, duration: 1.3, ease: "sine.in" })
          .add(() => { S.say(hero, "Birdie!! 🐦", 4); S.confetti(CUP - 40, G - 150, 60); }, "-=2.3")
          .add(walkTo(CUP - 70, true), "-=2.6")
          .add(hero.pup.cheer(2), "-=1.4")
          .to(S.cam, { zoom: 1.24, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(() => { hero.pup.face("happy"); S.say(hero, stations[j].l + " ✓"); }).add(hero.pup.jump(22))
          .add(walkTo(nx, true), "-=.2").add(hero.pup.pose("address", .4)).add(() => { at = j + 1; });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const tl = settle(gsap.timeline()).add(S.knock(hero, "It rolled back!"))
        .add(() => S.untick(signs[s] && signs[s].querySelector(".gf-tick")), "<")
        .add(roll(xs[s] + 6, 1.3, "power1.inOut"), "<.3")
        .add(S.turned(hero, walkTo(xs[s] - 6)), "-=.6").add(hero.pup.pose("address", .4)).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const s = sel[at], x0 = xs[at] + 6, nx = at === sel.length - 1 ? CUP : xs[at + 1];
      const tl = settle(gsap.timeline()).add(() => hero.pup.face(timeout ? "worried" : "determined"));
      const after = () => { hero.pup.face("sad"); S.say(hero, timeout ? "Too slow!" : ["Noooo!", "Argh!", "So close!"][Math.floor(Math.random() * 3)], 3.4); };
      if (s.shot === "putt" || s.shot === "holeout") {
        // lip-out: rolls to the cup, rattles round the rim and stays out
        const tx = at === sel.length - 1 ? CUP : nx, imp = S.swingInto(tl, hero.pup, true);
        tl.add(roll(tx - 2, 1.1, "power1.out"), imp)
          .to(ball, { h: 4, duration: .1, yoyo: true, repeat: 3 }).to(ball, { x: tx + 14, duration: .5, ease: "power2.out" }, "<.2");
      } else if (s.feat === "trees") {
        // straight into the branches, a shower of leaves, drops at the trunk
        const tr = trees[1] || trees[0], imp = S.swingInto(tl, hero.pup);
        tl.add(flight(tr.x, s.h * .55, 1, { bounces: 0, roll: 0 }), imp)
          .add(() => { S.puff(tr.x, tr.top + 60, "#4f9a3e", 16, 60); gsap.fromTo(tr.g, { rotation: 0, svgOrigin: `${tr.x} ${G}` }, { rotation: 3, duration: .1, yoyo: true, repeat: 5 }); }, "-=.4")
          .to(ball, { x: tr.x - 30, h: 0, duration: .6, ease: "bounce.out" });
      } else if (s.feat === "water") {
        // splash: falls short into the pond
        const pond = ponds[0].x, imp = S.swingInto(tl, hero.pup);
        tl.add(flight(pond, s.h * .6, 1.2, { bounces: 0, roll: 0 }), imp)
          .add(() => { S.puff(pond, G + 2, "#8fd3ff", 22, 80); ball.s = 0; S.shake(3); }, "-=.42");
      } else if (s.feat === "bunker") {
        // the sand wins: pops up and plops straight back in
        const imp = S.swingInto(tl, hero.pup);
        tl.add(() => { S.puff(x0, G - 2, "#f0d9a0", 26, 90); S.shake(5); }, imp)
          .to(ball, { h: 46, x: x0 + 16, duration: .4, ease: "power2.out" }, imp).to(ball, { h: 0, x: x0 + 24, duration: .35, ease: "power2.in" });
      } else {
        // duff: a fat shot that dribbles a few metres
        const imp = S.swingInto(tl, hero.pup);
        tl.add(() => S.puff(x0, G - 2, "#6b4a2b", 14, 46), imp).add(flight(x0 + 70, 18, .5, { bounces: 1, roll: 16 }), imp);
      }
      tl.add(S.camTo(S.frame((hero.pos.x + Math.min(ball.x, hero.pos.x + 260)) / 2 - 60), .7)).add(after, "<").add(hero.pup.slump(), "<").add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { stopRoutine(); gsap.killTweensOf([ball, cupDepth, flag, bird]); S.destroy(); },
  };
};

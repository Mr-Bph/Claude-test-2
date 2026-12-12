
/* =====================================================================
   SCENE · Sunila: "Lead her fluffy pup to Best in Show"  (an outdoor dog show ring, side-on)
   ---------------------------------------------------------------------
   Setting     A sunny show ring: white picket fence, bunting, marquees and hills behind, a course
               of agility kit on the grass, and the judges' podium at the end.
   Characters  Sunila (sleek bun, round lilac frames) and her pup, an original fluffy poodle with
               its own little rig (body, head, legs, tail on separate groups).
   Stations    Sit · Shake paws · Fetch · Hurdle jump · Roll over · Tunnel run · Hoop jump ·
               Weave poles · Grooming · Take a bow. Sunila gives the cue, the pup does the trick,
               then they trot on together.
   Win         The pup bows on the podium, a Best in Show rosette lands on it, trophy, confetti.
   Fail        The pup gets it wrong for that station: knocks the bar, won't go in the tunnel,
               or wanders off after a butterfly. Sunila slumps.
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.sunila = function dogShowScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.sunila, GAP = 400, X0 = 170;
  const KIT = ["sit", "shake", "fetch", "hurdle", "roll", "tunnel", "hoop", "weave", "groom", "bow"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP);
  S.worldWidth = xs[xs.length - 1] + 420;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="ds-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec8f2"/><stop offset=".7" stop-color="#cdeefc"/><stop offset="1" stop-color="#eaf8e0"/></linearGradient>
    <linearGradient id="ds-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd16a"/><stop offset="1" stop-color="#5fae48"/></linearGradient>
    <radialGradient id="ds-fluff" cx=".38" cy=".32"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbf2e4"/><stop offset="1" stop-color="#e6d3b6"/></radialGradient>
    <linearGradient id="ds-tunnel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db7ff"/><stop offset="1" stop-color="#2a74c9"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#ds-sky)" }, S.sky);
  el("circle", { cx: 110, cy: 70, r: 30, fill: "#fff6c8" }, S.sky);
  const clouds = S.layer(.08), hills = S.layer(.25), tents = S.layer(.5), world = S.layer(1);
  for (let i = 0; i < 7; i++) {
    const c = el("g", {}, clouds), x = i * 240 + 120, y = 46 + (i % 3) * 30;
    c.innerHTML = `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="10" rx="50" ry="16" fill="#fff"/><circle cx="-18" cy="2" r="18" fill="#fff"/><circle cx="10" cy="-5" r="23" fill="#fff"/></g>`;
    gsap.to(c, { x: 50, duration: 28 + i * 5, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }
  let d = `M-200 ${K.H} L-200 ${G - 80}`;
  for (let x = -200; x < W * .25 + 900; x += 220) d += ` Q${x + 110} ${G - 140 - (x % 3) * 14} ${x + 220} ${G - 80}`;
  el("path", { d: d + ` L${W * .25 + 1200} ${K.H} Z`, fill: "#a9d98a" }, hills);
  // marquees with flags
  const tentCols = ["#e5484d", "#4aa3df", "#f5a623", "#9b6ad6"];
  for (let x = 60, i = 0; x < W * .5 + 900; x += 230, i++) {
    const c = tentCols[i % 4];
    tents.insertAdjacentHTML("beforeend", `<path d="M${x - 60} ${G - 60} L${x - 60} ${G - 100} L${x} ${G - 140} L${x + 60} ${G - 100} L${x + 60} ${G - 60} Z" fill="#fff"/>
      <path d="M${x - 60} ${G - 100} L${x} ${G - 140} L${x + 60} ${G - 100} Z" fill="${c}"/>${[-45, -15, 15, 45].map(o => `<rect x="${x + o - 7}" y="${G - 100}" width="14" height="40" fill="${c}" opacity=".85"/>`).join("")}
      <path d="M${x} ${G - 140} V${G - 160}" stroke="#666" stroke-width="2"/><path d="M${x} ${G - 160} l14 4 l-14 4 Z" fill="${c}"/>`);
  }
  // ring: grass, picket fence, bunting
  el("rect", { x: -400, y: G - 54, width: W + 800, height: 220, fill: "url(#ds-grass)" }, world);
  let fence = "";
  for (let x = -300; x < W + 300; x += 22) fence += `<path d="M${x} ${G - 46} v-34 l6 -7 l6 7 v34 Z" fill="#fff" stroke="#d9d9d9" stroke-width="1"/>`;
  world.insertAdjacentHTML("beforeend", `${fence}<rect x="-300" y="${G - 72}" width="${W + 600}" height="6" fill="#fff"/><rect x="-300" y="${G - 56}" width="${W + 600}" height="6" fill="#fff"/>`);
  const flagCols = ["#e5484d", "#f5c400", "#4aa3df", "#3bceac", "#9b6ad6"];
  let bunt = `<path d="M-300 ${G - 150}` ;
  for (let x = -300; x < W + 300; x += 160) bunt += ` Q${x + 80} ${G - 120} ${x + 160} ${G - 150}`;
  bunt += `" stroke="#888" stroke-width="1.5" fill="none"/>`;
  for (let x = -300, i = 0; x < W + 300; x += 20, i++) { const t = ((x + 300) % 160) / 160, y = G - 150 + 30 * 4 * t * (1 - t) * .5 + 2; bunt += `<path d="M${x} ${y} l12 0 l-6 14 Z" fill="${flagCols[i % 5]}"/>`; }
  world.insertAdjacentHTML("beforeend", bunt);
  el("ellipse", { cx: W / 2, cy: G + 30, rx: W / 2 + 200, ry: 26, fill: "#fff", opacity: .12 }, world);   // mown ring

  // station kit and signs
  const kit = {};
  sel.forEach((k, j) => {
    const x = xs[j], g = el("g", {}, world); kit[j] = g;
    const lab = stations[j].l, w = Math.max(78, lab.length * 7.4 + 26);
    g.insertAdjacentHTML("beforeend", `<rect x="${x - 98}" y="${G - 60}" width="5" height="62" fill="#8a5a35"/>
      <rect x="${x - 96 - w / 2}" y="${G - 84}" width="${w}" height="28" rx="14" fill="#2a4fa3" stroke="#f5c400" stroke-width="3"/>
      <text class="ds-sign" x="${x - 96}" y="${G - 70}" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="ds-tick" opacity="0"><circle cx="${x - 96 + w / 2}" cy="${G - 84}" r="10" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x - 101 + w / 2} ${G - 84} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    if (k === "hurdle") g.insertAdjacentHTML("beforeend", `<rect x="${x + 120}" y="${G - 52}" width="6" height="54" fill="#fff"/><rect x="${x + 176}" y="${G - 52}" width="6" height="54" fill="#fff"/><rect class="ds-bar" x="${x + 118}" y="${G - 40}" width="66" height="7" rx="3" fill="#e5484d" stroke="#fff" stroke-width="1.5"/>`);
    if (k === "hoop") g.insertAdjacentHTML("beforeend", `<rect x="${x + 167}" y="${G - 20}" width="6" height="22" fill="#888"/><circle class="ds-hoop" cx="${x + 170}" cy="${G - 56}" r="30" fill="none" stroke="#f5a623" stroke-width="7"/><path d="M${x + 150} ${G + 2} h40" stroke="#888" stroke-width="5"/>`);
    if (k === "tunnel") g.insertAdjacentHTML("beforeend", `<path class="ds-tun" d="M${x + 90} ${G + 2} V${G - 40} Q${x + 90} ${G - 56} ${x + 106} ${G - 56} H${x + 234} Q${x + 250} ${G - 56} ${x + 250} ${G - 40} V${G + 2} Z" fill="url(#ds-tunnel)"/>
      ${[110, 140, 170, 200, 230].map(o => `<path d="M${x + o} ${G + 2} V${G - 55}" stroke="#1d5aa6" stroke-width="3" opacity=".6"/>`).join("")}<ellipse cx="${x + 90}" cy="${G - 20}" rx="9" ry="22" fill="#163f73"/>`);
    if (k === "weave") g.insertAdjacentHTML("beforeend", [0, 1, 2, 3, 4, 5].map(i => `<g class="ds-pole"><rect x="${x + 100 + i * 28}" y="${G - 62}" width="5" height="64" rx="2" fill="${i % 2 ? "#e5484d" : "#fff"}" stroke="#ccc" stroke-width=".8"/></g>`).join(""));
    if (k === "groom") g.insertAdjacentHTML("beforeend", `<rect x="${x + 80}" y="${G - 34}" width="100" height="10" rx="3" fill="#9b6ad6"/><path d="M${x + 88} ${G - 24} V${G + 2} M${x + 172} ${G - 24} V${G + 2}" stroke="#777" stroke-width="5"/>`);
    if (k === "bow") g.insertAdjacentHTML("beforeend", `<rect x="${x + 70}" y="${G - 22}" width="120" height="24" rx="4" fill="#f5c400" stroke="#b88a00" stroke-width="2"/><text class="ds-pod" x="${x + 130}" y="${G - 10}" text-anchor="middle" dominant-baseline="central">1</text>
      <g class="ds-trophy" opacity="0"><path d="M${x + 214} ${G - 70} h28 q0 30 -14 34 q-14 -4 -14 -34 Z" fill="#f5c400" stroke="#b88a00" stroke-width="2"/><rect x="${x + 222}" y="${G - 36}" width="12" height="14" fill="#b88a00"/><rect x="${x + 214}" y="${G - 22}" width="28" height="8" rx="2" fill="#6b4a2b"/></g>`);
  });

  /* ---------- the pup: an original poodle with its own mini rig ---------- */
  const OUTL = `stroke="#d8c4a4" stroke-width="1.6"`;
  const dogG = el("g", { class: "ds-dog" });
  dogG.innerHTML = `<ellipse class="dg-shadow" cx="0" cy="2" rx="34" ry="5" fill="rgba(0,0,0,.18)"/>
    <g class="dg-body">
      <g class="dg-tail"><path d="M-30 -42 L-40 -58" stroke="#e8d6b8" stroke-width="5" stroke-linecap="round"/><circle cx="-42" cy="-62" r="10" fill="url(#ds-fluff)" ${OUTL}/></g>
      <g class="dg-legB"><path d="M-22 -32 V-4" stroke="#efe1c8" stroke-width="7" stroke-linecap="round"/><circle cx="-22" cy="-5" r="6.5" fill="url(#ds-fluff)" ${OUTL}/></g>
      <g class="dg-legB2"><path d="M-14 -32 V-4" stroke="#e8d6b8" stroke-width="7" stroke-linecap="round"/><circle cx="-14" cy="-5" r="6.5" fill="url(#ds-fluff)" ${OUTL}/></g>
      <g class="dg-legF2"><path d="M12 -32 V-4" stroke="#e8d6b8" stroke-width="7" stroke-linecap="round"/><circle cx="12" cy="-5" r="6.5" fill="url(#ds-fluff)" ${OUTL}/></g>
      <ellipse cx="-2" cy="-38" rx="26" ry="11" fill="#efe1c8"/>
      <circle cx="-22" cy="-42" r="14" fill="url(#ds-fluff)" ${OUTL}/>
      <circle cx="13" cy="-44" r="18" fill="url(#ds-fluff)" ${OUTL}/>
      <g class="dg-legF"><path d="M20 -32 V-4" stroke="#efe1c8" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="-5" r="6.5" fill="url(#ds-fluff)" ${OUTL}/></g>
      <g class="dg-head">
        <path d="M18 -52 L28 -68" stroke="#efe1c8" stroke-width="12" stroke-linecap="round"/>
        <circle cx="32" cy="-74" r="13" fill="url(#ds-fluff)" ${OUTL}/>
        <circle cx="30" cy="-88" r="11" fill="url(#ds-fluff)" ${OUTL}/>
        <ellipse cx="47" cy="-70" rx="11" ry="6.5" fill="#f6ead6" ${OUTL}/>
        <circle cx="57" cy="-71" r="3.4" fill="#2a1d24"/>
        <g class="dg-eye"><circle cx="38" cy="-77" r="2.6" fill="#2a1d24"/><circle cx="38.8" cy="-77.8" r=".9" fill="#fff"/></g>
        <path class="dg-mouth" d="M47 -65 Q51 -62 55 -66" stroke="#b07a6a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <g class="dg-ear"><ellipse cx="25" cy="-66" rx="7" ry="13" fill="url(#ds-fluff)" ${OUTL}/></g>
        <g class="dg-bowtie"><path d="M20 -58 l-6 -5 v10 Z M20 -58 l6 -5 v10 Z" fill="#e5484d"/><circle cx="20" cy="-58" r="2.4" fill="#b8262b"/></g>
        <g class="dg-rosette" opacity="0"><path d="M10 -46 l-5 18 l6 -4 l3 7 l3 -20 Z M16 -46 l3 20 l3 -7 l6 4 l-5 -18 Z" fill="#2a4fa3"/><circle cx="14" cy="-50" r="10" fill="#4a7de0" stroke="#f5c400" stroke-width="2.5"/><circle cx="14" cy="-50" r="4" fill="#f5c400"/></g>
      </g>
    </g>`;
  const dq = (c) => dogG.querySelector(c);
  const dp = { body: dq(".dg-body"), head: dq(".dg-head"), tail: dq(".dg-tail"), legF: dq(".dg-legF"), legF2: dq(".dg-legF2"), legB: dq(".dg-legB"), legB2: dq(".dg-legB2"), shadow: dq(".dg-shadow"), eye: dq(".dg-eye"), rosette: dq(".dg-rosette") };
  const dog = { x: xs[0] + 70, y: 0, rot: 0, sit: 0, paw: 0, trot: 0, ph: 0, head: 0, wag: 1, flip: 1, sy: 1, bow: 0, blink: 0, s: 1, alpha: 1 };

  const hero = S.actor(P); world.appendChild(hero.g); world.appendChild(dogG);
  const ball = el("circle", { r: 6, fill: "#c6f13a", stroke: "#7fa012", "stroke-width": 1.5, opacity: 0 }, world);
  const fly = el("g", { opacity: 0 }, world);
  fly.innerHTML = `<g class="ds-bfly"><ellipse cx="-6" cy="-3" rx="7" ry="5" fill="#ff8ac2"/><ellipse cx="6" cy="-3" rx="7" ry="5" fill="#ff8ac2"/><ellipse cx="-4" cy="4" rx="5" ry="4" fill="#ffb3d6"/><ellipse cx="4" cy="4" rx="5" ry="4" fill="#ffb3d6"/><rect x="-1" y="-6" width="2" height="12" rx="1" fill="#5a3a4a"/></g>`;
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);

  const rot = (e, a, x, y) => e && e.setAttribute("transform", `rotate(${a.toFixed(2)} ${x} ${y})`);
  let follow = null, routine = null, drop = null, sweatT = null, at = 0;
  S.addTicker(() => {
    const t = performance.now() / 1000, rm = REDUCED_MOTION ? 0 : 1;
    if (dog.trot > .01) dog.ph += .016 * 2 * Math.PI * 3.4;
    const sw = Math.sin(dog.ph) * 26 * dog.trot, bounce = Math.abs(Math.cos(dog.ph)) * 3 * dog.trot;
    dogG.setAttribute("transform", `translate(${dog.x.toFixed(1)} ${(G - dog.y - bounce).toFixed(1)}) scale(${(dog.flip * .9 * dog.s).toFixed(3)} ${(.9 * dog.sy * dog.s).toFixed(3)})`);
    dogG.setAttribute("opacity", dog.alpha);
    // sit: the body tips back around the hind feet; bow: front goes down, rear stays up
    // sit: the body tips back around the front feet (rear drops, front legs stay upright, hind legs fold)
    // bow: tips forward around the hind feet; roll: spins around the middle
    const tip = -26 * dog.sit + 20 * dog.bow;
    dp.body.setAttribute("transform", dog.rot ? `rotate(${dog.rot.toFixed(1)} 0 -40)` : `rotate(${tip.toFixed(2)} ${dog.bow > dog.sit ? -18 : 20} 0)`);
    rot(dp.legF, sw - dog.paw * 100 - tip, 20, -32); rot(dp.legF2, -sw - tip, 12, -32);
    rot(dp.legB, -sw + dog.sit * 100, -22, -32); rot(dp.legB2, sw + dog.sit * 100, -14, -32);
    rot(dp.tail, Math.sin(t * 14) * 16 * dog.wag * rm, -30, -42);
    rot(dp.head, dog.head + 16 * dog.sit - 10 * dog.bow + Math.sin(t * 1.3) * 2 * rm, 18, -52);
    dp.eye.setAttribute("transform", `translate(0 -77) scale(1 ${(1 - dog.blink * .9).toFixed(2)}) translate(0 77)`);
    dp.shadow.setAttribute("transform", `translate(0 ${dog.y + bounce}) scale(${Math.max(.4, 1 - dog.y / 120).toFixed(2)} 1)`);
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .04; }
  });
  let dead = false;
  if (!REDUCED_MOTION) (function blink() { if (dead) return; gsap.timeline().to(dog, { blink: 1, duration: .07 }).to(dog, { blink: 0, duration: .1 }); gsap.delayedCall(2 + Math.random() * 3, blink); })();

  hero.pos.x = xs[0] - 260; dog.x = xs[0] - 190; S.cam.x = 0; S.cam.zoom = 1.1;
  const st = hero.pup.st, D = (vars, dur, ease = "sine.inOut") => gsap.to(dog, { ...vars, duration: dur, ease }), T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  // Sunila and the pup walk on together; the pup trots just ahead.
  const walkOn = (x) => {
    const dist = Math.abs(x - hero.pos.x), dur = Math.min(2, Math.max(.6, dist / 260));
    return gsap.timeline().add(() => { follow = () => hero.pos.x + 30; hero.pup.pose("rest", .2); dog.flip = 1; })
      .add(hero.pup.walking(true)).add(D({ trot: 1, sit: 0, paw: 0, bow: 0, rot: 0 }, .2), 0)
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0).to(dog, { x: x + 70, duration: dur, ease: "sine.inOut" }, .05)
      .add(hero.pup.walking(false), dur - .15).add(D({ trot: 0 }, .2), dur - .1)
      .add(() => { follow = null; }).add(S.camTo(S.frame(x + 30), .45, "sine.out"));
  };
  const cue = () => gsap.timeline().add(() => hero.pup.face("determined")).add(T({ armR: -110, headTilt: -4 }, .25, "back.out(2)")).add(T({ armR: -96 }, .12)).add(T({ armR: 0 }, .35), "+=.25");
  const clap = () => gsap.timeline().add(() => hero.pup.face("happy")).add(T({ armL: -46, armR: 46 }, .14)).add(T({ armL: -30, armR: 30 }, .1)).add(T({ armL: -46, armR: 46 }, .1)).add(T({ armL: 0, armR: 0 }, .3));
  const hop = (dx, h, dur) => gsap.timeline().to(dog, { x: `+=${dx}`, duration: dur, ease: "sine.inOut" }).to(dog, { y: h, duration: dur / 2, ease: "power2.out", yoyo: true, repeat: 1 }, "<").to(dog, { sy: 1.12, duration: dur / 2, yoyo: true, repeat: 1 }, "<");
  const tick = (j) => { const t = world.querySelectorAll(".ds-tick")[j]; if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] - 96} ${G - 84}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };

  // The tricks. `bad` = the fail version for that station.
  const TRICK = {
    sit: (x, bad) => bad ? null : gsap.timeline().add(D({ sit: 1 }, .35, "back.out(2)")).add(D({ head: -8 }, .2)).add(D({ head: 0 }, .3), "+=.5").add(D({ sit: 0 }, .3), "+=.2"),
    shake: (x, bad) => bad ? null : gsap.timeline().add(D({ sit: 1 }, .3)).add(T({ armR: 40, lean: 6 }, .3), "<")
      .add(D({ paw: 1 }, .25, "back.out(2)")).to(dog, { paw: .7, duration: .14, yoyo: true, repeat: 3 }).add(D({ paw: 0, sit: 0 }, .3)).add(T({ armR: 0, lean: 0 }, .3), "<"),
    fetch: (x, bad) => {
      const tl = gsap.timeline().add(T({ armR: 60 }, .25)).add(T({ armR: -150 }, .14, "power3.in"))
        .add(() => { gsap.set(ball, { opacity: 1, attr: { cx: hero.pos.x + 30, cy: G - 100 } }); })
        .to(ball, { attr: { cx: x + 300 }, duration: .9, ease: "none" }).to(ball, { attr: { cy: G - 170 }, duration: .45, ease: "power2.out", yoyo: true, repeat: 1 }, "<")
        .to(ball, { attr: { cy: G - 6 }, duration: .1 }).add(T({ armR: 0 }, .3), "<");
      if (bad) return tl;
      return tl.add(D({ trot: 1.4 }, .1), 1).to(dog, { x: x + 290, duration: .9, ease: "power1.inOut" }, 1).add(() => gsap.set(ball, { opacity: 0 }))
        .add(() => { dog.flip = -1; }).to(dog, { x: x + 70, duration: .9, ease: "power1.inOut" }).add(D({ trot: 0 }, .2)).add(() => { dog.flip = 1; })
        .add(D({ sit: 1 }, .25)).add(D({ sit: 0 }, .25), "+=.3");
    },
    hurdle: (x, bad) => {
      const tl = gsap.timeline().add(D({ trot: 1 }, .1)).to(dog, { x: x + 90, duration: .3 });
      if (bad) return tl.add(D({ trot: 0 }, .05)).add(hop(60, 18, .45)).add(() => { const b = kit[at].querySelector(".ds-bar"); gsap.to(b, { rotation: 50, svgOrigin: `${x + 184} ${G - 36}`, y: 30, duration: .5, ease: "bounce.out" }); S.puff(x + 150, G - 6, "#fff", 6, 30); });
      return tl.add(D({ trot: 0 }, .05)).add(hop(130, 70, .75)).add(D({ trot: 1 }, .1)).to(dog, { x: x + 280, duration: .4 }).add(D({ trot: 0 }, .15))
        .add(() => { dog.flip = -1; }).add(D({ trot: 1 }, .1)).to(dog, { x: x + 70, duration: .9 }).add(D({ trot: 0 }, .15)).add(() => { dog.flip = 1; });
    },
    roll: (x, bad) => bad ? null : gsap.timeline().add(D({ sy: .8 }, .2)).to(dog, { rot: 360, duration: .8, ease: "power1.inOut" }).to(dog, { x: `+=40`, duration: .8, ease: "power1.inOut" }, "<")
      .add(() => { dog.rot = 0; }).add(D({ sy: 1 }, .3, "back.out(3)")).add(hop(0, 18, .35)).to(dog, { x: `-=40`, duration: .5 }),
    tunnel: (x, bad) => {
      const tl = gsap.timeline().add(D({ trot: 1 }, .1)).to(dog, { x: x + 60, duration: .3 });
      if (bad) return tl.add(D({ trot: 0, head: -12 }, .2)).add(() => { dog.flip = -1; }).to(dog, { sy: .9, duration: .15, yoyo: true, repeat: 3 });
      const tun = kit[at].querySelector(".ds-tun");
      return tl.to(dog, { alpha: 0, duration: .12 }).to(dog, { x: x + 270, duration: .9, ease: "none" })
        .to(tun, { scaleY: 1.06, svgOrigin: `${x + 170} ${G}`, duration: .15, yoyo: true, repeat: 5 }, "<").to(dog, { alpha: 1, duration: .12 })
        .add(hop(30, 24, .4)).add(D({ trot: 0 }, .1)).add(() => { dog.flip = -1; }).add(D({ trot: 1 }, .1)).to(dog, { x: x + 70, duration: .9 }).add(D({ trot: 0 }, .15)).add(() => { dog.flip = 1; });
    },
    hoop: (x, bad) => {
      const tl = gsap.timeline().add(D({ trot: 1 }, .1)).to(dog, { x: x + 100, duration: .3 }).add(D({ trot: 0 }, .05));
      if (bad) return tl.add(hop(36, 12, .4)).add(() => { const h = kit[at].querySelector(".ds-hoop"); gsap.fromTo(h, { rotation: 0, svgOrigin: `${x + 170} ${G - 20}` }, { rotation: 10, duration: .1, yoyo: true, repeat: 5 }); }).add(D({ head: -12 }, .2));
      return tl.add(hop(150, 52, .8)).add(() => S.sparkle(x + 170, G - 56, 8), "-=.4").add(D({ trot: 1 }, .1)).to(dog, { x: x + 280, duration: .3 })
        .add(() => { dog.flip = -1; }).to(dog, { x: x + 70, duration: .9 }).add(D({ trot: 0 }, .15)).add(() => { dog.flip = 1; });
    },
    weave: (x, bad) => {
      const tl = gsap.timeline().add(D({ trot: 1 }, .1)).to(dog, { x: x + 80, duration: .3 });
      if (bad) return tl.to(dog, { x: x + 140, duration: .5 }).add(() => { [...kit[at].querySelectorAll(".ds-pole")].slice(1, 3).forEach((p, i) => gsap.to(p, { rotation: i ? 20 : -16, svgOrigin: `${x + 128 + i * 28} ${G}`, duration: .4, ease: "bounce.out" })); }).add(D({ trot: 0 }, .1));
      const p = { t: 0 };   // in front of / behind the poles: scale and a little y wobble give the weave
      return tl.to(p, { t: 1, duration: 1.6, ease: "none", onUpdate() { dog.x = x + 80 + p.t * 170; dog.s = 1 + Math.sin(p.t * Math.PI * 6) * .08; dog.y = Math.sin(p.t * Math.PI * 6) * 3; } })
        .add(() => { dog.s = 1; dog.y = 0; dogG.parentNode.appendChild(dogG); }).add(() => { dog.flip = -1; }).to(dog, { x: x + 70, duration: 1 }).add(D({ trot: 0 }, .15)).add(() => { dog.flip = 1; });
    },
    groom: (x, bad) => bad ? null : gsap.timeline().add(hop(60, 30, .45)).add(D({ sit: 1 }, .2))
      .add(T({ armR: -60, lean: 6 }, .3)).to(st, { armR: -40, duration: .16, yoyo: true, repeat: 5 })
      .add(() => S.sparkle(dog.x + 10, G - 80, 10)).to(dog, { s: 1.1, duration: .3, yoyo: true, repeat: 1, ease: "sine.inOut" }, "<").add(T({ armR: 0, lean: 0 }, .3))
      .add(D({ sit: 0 }, .2)).add(hop(-60, 30, .45)),
    bow: (x, bad) => bad ? null : gsap.timeline().add(hop(60, 30, .45)).add(D({ bow: 1, wag: 2 }, .4, "back.out(2)")).add(D({ bow: 0 }, .4), "+=.8"),
  };

  const butterflyFail = (x) => gsap.timeline()                       // the pup wanders off after a butterfly
    .add(() => gsap.set(fly, { opacity: 1, x: x + 260, y: G - 120 }))
    .to(fly, { x: x + 120, y: G - 60, duration: .9, ease: "sine.inOut" }).add(D({ head: 14 }, .2), "<.4")
    .to(fly.querySelector(".ds-bfly"), { scaleX: .3, duration: .08, yoyo: true, repeat: 30, svgOrigin: "0 0" }, 0)
    .to(fly, { x: x + 420, y: G - 140, duration: 1.4, ease: "sine.in" })
    .add(D({ trot: 1.3, head: 0 }, .1), "<").to(dog, { x: x + 330, duration: 1.4, ease: "power1.in" }, "<").add(D({ trot: 0 }, .2));

  const settle = (tl) => tl.add(() => { follow = null; hero.pup.walking(false); hero.pos.x = xs[at]; gsap.set(dog, { x: xs[at] + 70, y: 0, rot: 0, sit: 0, paw: 0, bow: 0, trot: 0, s: 1, sy: 1, alpha: 1, flip: 1, head: 0 }); gsap.set(ball, { opacity: 0 }); })
    .add(S.camTo(S.frame(xs[at] + 30), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline().add(walkOn(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); })
        .add(D({ sit: 1, wag: 2 }, .3, "back.out(2)")).add(hop(0, 16, .3), "+=.2"));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused"); gsap.to(dog, { sit: 1, wag: 1, duration: .3 });
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1 })       // pup looks up at her, tilts its head
        .to(dog, { head: -14, duration: .3, ease: "sine.inOut" }).to(dog, { head: 0, duration: .4, ease: "sine.inOut" }, "+=.8")
        .to(st, { headTilt: 6, look: 6, duration: .3 }, 0).to(st, { headTilt: 0, look: 0, duration: .3 }, 1.1);
    },
    hurry() {
      hero.pup.face("worried"); gsap.to(dog, { wag: 3, duration: .2 });
      if (REDUCED_MOTION || drop) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweatT = gsap.fromTo(drop, { x: hero.pos.x + 34, y: G - 150, opacity: 1 }, { y: G - 124, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, k = sel[j], last = j === sel.length - 1, x = xs[j];
      const tl = settle(gsap.timeline()).add(cue()).add(TRICK[k](x, false), "-=.4").add(() => { tick(j); S.sparkle(x - 96, G - 84); }).add(clap(), "-=.1");
      if (last) {
        // Finale: Best in Show rosette, trophy, confetti, happy jumps.
        tl.add(() => { gsap.to(dp.rosette, { opacity: 1, duration: .3 }); gsap.fromTo(dp.rosette, { scale: 2.4, svgOrigin: "14 -50" }, { scale: 1, duration: .5, ease: "back.out(2)" }); S.sparkle(dog.x + 12, G - 50, 12); })
          .add(() => { const t = kit[j].querySelector(".ds-trophy"); gsap.to(t, { opacity: 1, duration: .3 }); gsap.fromTo(t, { y: -60 }, { y: 0, duration: .6, ease: "bounce.out" }); S.confetti(x + 130, G - 160, 70); S.say(hero, "Best in Show!! 🏆", 4); })
          .add(hero.pup.cheer(2)).add(hop(0, 40, .5), "<").add(hop(0, 40, .5), ">-.05").add(D({ wag: 3 }, .2), "<")
          .to(S.cam, { zoom: 1.24, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(() => S.say(hero, stations[j].l + " ✓")).add(walkOn(xs[j + 1]), "+=.1").add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const w = walkOn(xs[s]); w.add(() => { dog.flip = -1; }, .01).add(() => { dog.flip = 1; });
      const tl = settle(gsap.timeline()).add(S.knock(hero, "Let's try that one again"))
        .add(() => S.untick(world.querySelectorAll(".ds-tick")[s]), "<")
        .add(S.turned(hero, w)).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at], tl = settle(gsap.timeline()).add(cue());
      const bad = TRICK[k](x, true);
      tl.add(bad || butterflyFail(x), "-=.4")
        .add(S.camTo(S.frame(x + 60), .5))
        .add(() => S.say(hero, timeout ? "Too slow!" : ["Oh no!", "Come back!", "Not now, pup!"][Math.floor(Math.random() * 3)], 3.4), "<")
        .add(hero.pup.slump(), "<").add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { dead = true; stopRoutine(); gsap.killTweensOf([dog, ball, fly]); S.destroy(); },
  };
};

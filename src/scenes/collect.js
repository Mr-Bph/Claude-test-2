/* =====================================================================
   SCENE · Stirling: "Complete his collectibles haul"  (a collectors' fair, side-on)
   ---------------------------------------------------------------------
   Setting     A collectors' fair in an old warehouse: brick walls and tall arched windows,
               festoon lights, rows of market stalls with striped awnings and browsing crowd
               silhouettes behind, polished concrete floor. Each station is a stall table with
               one item on a little stand and a cardboard sign above. All items are original
               generic designs (no real brands, characters or logos).
   Characters  Stirling (bald, long grey beard, black tee) with a magnifying glass. He balances
               a growing, wobbling tower of boxed finds on his left hand.
   Stations    Limited sneakers · Rare vinyl · Trading cards · Action figure · Retro console ·
               Vintage comics · Classic watch · Brick set · Old camera · Holy-grail piece.
               A correct answer: he leans in with the magnifier, then holds it to his eye (one
               huge magnified eye), declares it mint, and the find hops onto his tower.
   Win         The holy grail: a golden robot, mint in box, in a roped-off glass case under a
               spotlight. The case lifts, the grail crowns the tower, confetti and a cheer.
   Fail        Station-specific: the tower topples, or the magnifier reveals a FAKE (red stamp);
               at the holy grail he is outbid (SOLD). Time out: the stall sells it (SOLD).
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.stirling = function collectScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.stirling, GAP = 380, X0 = 170;
  const KIT = ["sneakers", "vinyl", "cards", "figure", "console", "comics", "watch", "bricks", "camera", "grail"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP);
  S.worldWidth = xs[xs.length - 1] + 420;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const FAILS = { sneakers: "fake", vinyl: "topple", cards: "fake", figure: "topple", console: "topple", comics: "fake", watch: "fake", bricks: "topple", camera: "topple", grail: "outbid" };

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="sl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f14"/><stop offset=".7" stop-color="#4a3420"/><stop offset="1" stop-color="#6b4a2a"/></linearGradient>
    <linearGradient id="sl-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a8"/><stop offset="1" stop-color="#c98d3a"/></linearGradient>
    <linearGradient id="sl-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7560"/><stop offset="1" stop-color="#5e4c3c"/></linearGradient>
    <radialGradient id="sl-bulb"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>
    <linearGradient id="sl-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
    <linearGradient id="sl-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#e3b23c"/><stop offset="1" stop-color="#a8761c"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#sl-wall)" }, S.sky);
  const far = S.layer(.25), mid = S.layer(.55), world = S.layer(1);
  mid.setAttribute("opacity", ".7");
  // far: brick wall with tall arched windows
  for (let x = -60; x < W * .25 + 900; x += 170) {
    far.insertAdjacentHTML("beforeend", `<path d="M${x + 40} 230 V90 Q${x + 40} 40 ${x + 85} 40 Q${x + 130} 40 ${x + 130} 90 V230 Z" fill="url(#sl-win)" opacity=".55"/>
      <path d="M${x + 85} 42 V230 M${x + 40} 120 H${x + 130} M${x + 40} 175 H${x + 130}" stroke="#2a1f14" stroke-width="4" opacity=".7"/>`);
    for (let y = 250; y < 330; y += 18) far.insertAdjacentHTML("beforeend", `<path d="M${x} ${y} H${x + 170} M${x + ((y / 18) % 2) * 30 + 10} ${y} v18 M${x + ((y / 18) % 2) * 30 + 70} ${y} v18 M${x + ((y / 18) % 2) * 30 + 130} ${y} v18" stroke="#2a1f14" stroke-width="1.5" opacity=".35"/>`);
  }
  // mid: other stalls with striped awnings and browsing crowd silhouettes
  const awn = ["#c0392b", "#2e86ab", "#3c8d5a", "#d9822b"];
  for (let x = -80, i = 0; x < W * .55 + 900; x += 210, i++) {
    const c = awn[i % awn.length];
    mid.insertAdjacentHTML("beforeend", `<rect x="${x}" y="196" width="170" height="70" fill="#3a2a1c"/>
      <path d="M${x - 8} 176 H${x + 178} L${x + 170} 200 H${x} Z" fill="${c}"/>${[0, 1, 2, 3, 4, 5].map(s => `<rect x="${x - 4 + s * 31}" y="176" width="15" height="24" fill="#fff" opacity=".7"/>`).join("")}
      ${[0, 1, 2].map(s => `<rect x="${x + 14 + s * 52}" y="214" width="30" height="${16 + (i + s) % 3 * 6}" rx="3" fill="${awn[(i + s + 1) % 4]}" opacity=".8"/>`).join("")}
      ${[0, 1].map(s => { const cx = x + 50 + s * 90 + (i % 2) * 20; return `<circle cx="${cx}" cy="250" r="13" fill="#24180f"/><path d="M${cx - 24} 300 Q${cx - 22} 266 ${cx} 264 Q${cx + 22} 266 ${cx + 24} 300 Z" fill="#24180f"/>`; }).join("")}`);
  }
  // festoon lights strung across the hall
  for (let x = -100; x < W + 300; x += 260) {
    world.insertAdjacentHTML("beforeend", `<path d="M${x} ${G - 300} Q${x + 130} ${G - 262} ${x + 260} ${G - 300}" stroke="#222" stroke-width="1.5" fill="none"/>`);
    for (let b = 1; b < 6; b++) { const t = b / 6, bx = x + 260 * t, by = G - 300 + 4 * 38 * t * (1 - t) * .5 * 2; world.insertAdjacentHTML("beforeend", `<circle cx="${bx}" cy="${by + 6}" r="16" fill="url(#sl-bulb)"/><circle cx="${bx}" cy="${by + 5}" r="3.5" fill="#fff1c2"/>`); }
  }
  el("rect", { x: -400, y: G - 50, width: W + 800, height: 220, fill: "url(#sl-floor)" }, world);
  for (let x = -400; x < W + 400; x += 180) el("path", { d: `M${x} ${G - 50} l-40 220`, stroke: "#4a3a2c", "stroke-width": 1.5, opacity: .4 }, world);
  el("path", { d: `M-400 ${G - 6} H${W + 400}`, stroke: "#fff", "stroke-width": 1.5, opacity: .12 }, world);

  // the finds: boxed items, drawn in world units with the base centred at (0,0), about 32 wide
  const ITEM = {
    sneakers: { h: 20, svg: `<rect x="-17" y="-20" width="34" height="20" rx="2" fill="#e8742c" stroke="#5a2a10" stroke-width="1.5"/><rect x="-18" y="-22" width="36" height="6" rx="2" fill="#f39a5c" stroke="#5a2a10" stroke-width="1.5"/><path d="M-11 -6 Q-11 -13 -5 -13 L1 -10 Q9 -10 11 -6 Z" fill="#fff" stroke="#333" stroke-width="1"/>` },
    vinyl:    { h: 30, svg: `<circle cx="7" cy="-15" r="13" fill="#1d1d1f"/><circle cx="7" cy="-15" r="4" fill="#e6c34a"/><rect x="-16" y="-30" width="28" height="30" fill="#5e60ce" stroke="#2a2a5a" stroke-width="1.5"/><circle cx="-2" cy="-15" r="8" fill="#ffd23f"/><path d="M-12 -4 H8" stroke="#fff" stroke-width="2"/>` },
    cards:    { h: 18, svg: `<rect x="-15" y="-18" width="30" height="18" rx="2" fill="#2e86ab" stroke="#163f55" stroke-width="1.5"/>${[-9, 0, 9].map((x, i) => `<rect x="${x - 4}" y="-15" width="8" height="11" rx="1" fill="${["#ffd23f", "#ff5d8f", "#3bceac"][i]}" stroke="#fff" stroke-width="1"/>`).join("")}` },
    figure:   { h: 32, svg: `<rect x="-13" y="-32" width="26" height="32" rx="2" fill="#d63a3a" stroke="#6b1a1a" stroke-width="1.5"/><rect x="-9" y="-27" width="18" height="22" rx="5" fill="#dff4ff" opacity=".75" stroke="#fff"/><rect x="-4" y="-24" width="8" height="7" rx="2" fill="#9aa3b5"/><rect x="-5" y="-17" width="10" height="9" rx="2" fill="#5e6a86"/><circle cx="-2" cy="-21" r="1" fill="#ffd23f"/><circle cx="2" cy="-21" r="1" fill="#ffd23f"/>` },
    console:  { h: 16, svg: `<rect x="-18" y="-16" width="36" height="16" rx="3" fill="#b9b9c4" stroke="#55555f" stroke-width="1.5"/><rect x="-12" y="-13" width="14" height="4" rx="1" fill="#55555f"/><circle cx="9" cy="-8" r="2.5" fill="#d63a3a"/><circle cx="14" cy="-8" r="2.5" fill="#d63a3a"/><path d="M-14 -4 H-2" stroke="#55555f" stroke-width="1.5"/>` },
    comics:   { h: 18, svg: `<rect x="-15" y="-6" width="30" height="6" fill="#efe3c4" stroke="#7a6a4a"/><rect x="-14" y="-11" width="28" height="5" fill="#f4ecd4" stroke="#7a6a4a"/><rect x="-15" y="-18" width="30" height="7" fill="#ffd23f" stroke="#7a6a4a"/><path d="M-6 -15 l3 -2 l1 3 l3 -2 l0 3 l3 0" stroke="#d63a3a" stroke-width="1.6" fill="none"/>` },
    watch:    { h: 16, svg: `<rect x="-15" y="-16" width="30" height="16" rx="3" fill="#1f2d4d" stroke="#0e1628" stroke-width="1.5"/><path d="M-15 -11 H15" stroke="#e3b23c" stroke-width="1.2"/><circle cx="0" cy="-8" r="6" fill="#f4ecd4" stroke="#e3b23c" stroke-width="2"/><path d="M0 -8 V-12 M0 -8 L3 -7" stroke="#333" stroke-width="1"/>` },
    bricks:   { h: 24, svg: `<rect x="-17" y="-24" width="34" height="24" rx="2" fill="#ffd23f" stroke="#8a6a00" stroke-width="1.5"/><rect x="-10" y="-14" width="20" height="9" fill="#d63a3a" stroke="#6b1a1a"/>${[-6, 0, 6].map(x => `<rect x="${x - 2}" y="-17" width="4" height="3" fill="#d63a3a"/>`).join("")}<rect x="-14" y="-22" width="10" height="4" fill="#2e86ab"/>` },
    camera:   { h: 20, svg: `<rect x="-16" y="-18" width="32" height="18" rx="3" fill="#2a2a2e" stroke="#111" stroke-width="1.5"/><rect x="-16" y="-18" width="32" height="6" rx="2" fill="#c8ccd6"/><rect x="-12" y="-22" width="8" height="5" rx="1" fill="#c8ccd6" stroke="#555"/><circle cx="2" cy="-8" r="7" fill="#444" stroke="#c8ccd6" stroke-width="2"/><circle cx="2" cy="-8" r="3" fill="#6fa8dc"/>` },
    grail:    { h: 34, svg: `<rect x="-16" y="-34" width="32" height="34" rx="2" fill="#5b2a86" stroke="#2a1040" stroke-width="1.5"/><rect x="-12" y="-30" width="24" height="24" rx="4" fill="#dff4ff" opacity=".6" stroke="#fff"/><rect x="-5" y="-27" width="10" height="8" rx="2" fill="url(#sl-gold)"/><rect x="-6" y="-19" width="12" height="11" rx="2" fill="url(#sl-gold)"/><circle cx="-2" cy="-23" r="1.2" fill="#d63a3a"/><circle cx="2" cy="-23" r="1.2" fill="#d63a3a"/><path d="M0 -27 V-31" stroke="#e3b23c" stroke-width="1.5"/><rect x="-14" y="-5" width="28" height="3" fill="#e3b23c"/>` },
  };

  // stalls: a table with a cloth, a little stand with the find, a cardboard sign above
  const cloths = ["#7b3fe4", "#2e86ab", "#c0392b", "#3c8d5a", "#d9822b"];
  const itemW = {}, signs = [];
  let gcase = null, spot = null, ropes = null;
  sel.forEach((k, j) => {
    const x = xs[j], tx = x + 66, g = el("g", {}, world), lab = stations[j].l, w = Math.max(96, lab.length * 7.6 + 30);
    g.insertAdjacentHTML("beforeend", `<path d="M${x + 40 - w / 2 + 12} -20 V${G - 226} M${x + 40 + w / 2 - 12} -20 V${G - 226}" stroke="#222" stroke-width="1.5"/>
      <rect x="${x + 40 - w / 2}" y="${G - 228}" width="${w}" height="28" rx="3" fill="#d9b27c" stroke="#8a6a3c" stroke-width="2.5" transform="rotate(${j % 2 ? 1.5 : -1.5} ${x + 40} ${G - 214})"/>
      <text class="sl-sign" x="${x + 40}" y="${G - 214}" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="sl-tick" opacity="0"><circle cx="${x + 40 + w / 2}" cy="${G - 228}" r="11" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x + 35 + w / 2} ${G - 228} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    if (k === "grail") {   // pedestal, velvet ropes, glass case, spotlight
      spot = el("path", { d: `M${tx - 14} ${G - 300} L${tx + 14} ${G - 300} L${tx + 70} ${G - 40} L${tx - 70} ${G - 40} Z`, fill: "url(#sl-cone)", opacity: .35 }, g);
      g.insertAdjacentHTML("beforeend", `<rect x="${tx - 26}" y="${G - 50}" width="52" height="52" fill="#3a2a40" stroke="#1a1020" stroke-width="2"/><rect x="${tx - 32}" y="${G - 56}" width="64" height="8" rx="2" fill="url(#sl-gold)"/>`);
      ropes = el("g", {}, g);
      ropes.innerHTML = [tx - 70, tx + 70].map(px => `<rect x="${px - 3}" y="${G - 46}" width="6" height="46" fill="url(#sl-gold)"/><circle cx="${px}" cy="${G - 48}" r="5" fill="url(#sl-gold)"/>`).join("") + `<path d="M${tx - 70} ${G - 44} Q${tx - 48} ${G - 26} ${tx - 30} ${G - 40} M${tx + 30} ${G - 40} Q${tx + 48} ${G - 26} ${tx + 70} ${G - 44}" stroke="#b0233a" stroke-width="4" fill="none"/>`;
    } else {
      const c = cloths[j % cloths.length];
      g.insertAdjacentHTML("beforeend", `<rect x="${tx - 44}" y="${G - 50}" width="88" height="8" fill="#8a6a4a" stroke="#4a3420" stroke-width="2"/>
        <path d="M${tx - 46} ${G - 44} H${tx + 46} L${tx + 44} ${G - 6} Q${tx} ${G - 12} ${tx - 44} ${G - 6} Z" fill="${c}" stroke="#2a1f14" stroke-width="2"/>
        <path d="M${tx - 46} ${G - 44} H${tx + 46}" stroke="#fff" stroke-width="2" opacity=".35"/>
        <path d="M${tx - 38} ${G - 6} V${G + 2} M${tx + 38} ${G - 6} V${G + 2}" stroke="#4a3420" stroke-width="4"/>
        <rect x="${tx + 20}" y="${G - 70}" width="22" height="14" rx="2" fill="#fffaf0" stroke="#8a6a3c" transform="rotate(-8 ${tx + 31} ${G - 63})"/><path d="M${tx + 24} ${G - 64} h12" stroke="#333" stroke-width="1.5" transform="rotate(-8 ${tx + 31} ${G - 63})"/>`);
    }
    const it = el("g", { class: "sl-item" }, g); it.innerHTML = ITEM[k].svg;
    gsap.set(it, { x: tx - 6, y: G - (k === "grail" ? 56 : 50) }); itemW[j] = it;
    if (k === "grail") {
      gcase = el("g", {}, g);
      gcase.innerHTML = `<rect x="${tx - 26}" y="${G - 112}" width="52" height="56" fill="#dff4ff" fill-opacity=".2" stroke="#cfe8f5" stroke-width="2.5"/><rect x="${tx - 28}" y="${G - 116}" width="56" height="6" fill="url(#sl-gold)"/><path d="M${tx - 18} ${G - 104} L${tx - 8} ${G - 70}" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    }
    signs.push(g);
  });

  /* ---------- Stirling, his magnifier and his tower of finds ---------- */
  const hero = S.actor(P); world.appendChild(hero.g);
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);
  const st = hero.pup.st, rsvg = hero.svg;
  const armRel = rsvg.querySelector(".ch-arm-r"), headEl = rsvg.querySelector(".ch-head");
  headEl.parentNode.appendChild(armRel);   // the magnifier can come up in front of his face
  const magSlot = rsvg.querySelector(".ch-prop"), stackSlot = rsvg.querySelector(".ch-prop-l");
  rsvg.querySelector("defs").insertAdjacentHTML("beforeend", S.defs.querySelector("#sl-gold").outerHTML);
  // magnifier: handle from the hand, lens up and to the left; .sl-eye is the huge magnified eye
  magSlot.innerHTML = `<g class="sl-mag"><path d="M0 0 L-13 -24" stroke="#6b3f1f" stroke-width="8" stroke-linecap="round"/>
    <circle cx="-20" cy="-38" r="17" fill="#dff4ff" fill-opacity=".35" stroke="#c8ccd6" stroke-width="5"/>
    <g class="sl-eye" opacity="0"><circle cx="-20" cy="-38" r="14" fill="#fff"/><circle class="sl-pupil" cx="-19" cy="-37" r="8" fill="#2a1d24"/><circle cx="-16" cy="-41" r="2.6" fill="#fff"/></g>
    <path d="M-30 -44 Q-28 -50 -22 -52" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/></g>`;
  const mag = magSlot.querySelector(".sl-mag"), eye = magSlot.querySelector(".sl-eye"), pupil = magSlot.querySelector(".sl-pupil");
  stackSlot.innerHTML = `<g class="sl-stack"></g>`;
  const stackG = stackSlot.querySelector(".sl-stack"), stack = [];    // {g, h} in rig units
  const SS = 1.7;            // finds on the tower are drawn 1.7x (rig units; the rig is drawn at half size)
  const m = { tilt: 0 }, tower = { wob: 0, vel: 0 };
  const stackH = () => stack.reduce((a, s) => a + s.h, 0);

  let follow = null, routine = null, drop = null, sweatT = null, at = 0;
  S.addTicker(() => {
    mag.setAttribute("transform", `rotate(${(-st.armR + m.tilt).toFixed(2)} 165 254) translate(165 254)`);
    // the tower is a damped spring: walking and catches knock it, it sways back upright
    tower.vel += (-tower.wob * 60 - tower.vel * 5 + st.walk * Math.sin(st.walkPh * 2) * 40) * gsap.ticker.deltaRatio() / 60;
    tower.wob += tower.vel * gsap.ticker.deltaRatio() / 60;
    stackG.setAttribute("transform", `rotate(${(-st.armL).toFixed(2)} 75 254) translate(63 241)`);
    let y = 0;
    stack.forEach((s, i) => { s.g.setAttribute("transform", `translate(${(tower.wob * i * 1.6).toFixed(2)} ${-y}) rotate(${(tower.wob * .6).toFixed(2)}) scale(${SS})`); y += s.h; });
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .04; }
  });
  hero.pos.x = xs[0] - 260; S.cam.x = 0; S.cam.zoom = 1.08;
  const T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });
  const CARRY = 104;     // left arm out to the side, palm up, like a waiter, so the tower clears his head
  // world position of the top of the tower (or of item i's base)
  const towerAt = (i = stack.length) => {
    const a = st.armL * Math.PI / 180, vx = 75 - 88, vy = 254 - 206;
    const hx = 88 + vx * Math.cos(a) - vy * Math.sin(a), hy = 206 + vx * Math.sin(a) + vy * Math.cos(a) - 13;
    let y = 0; for (let n = 0; n < i; n++) y += stack[n].h;
    return { x: hero.pos.x + (hx - 12 + tower.wob * i * 1.6 - 120) * K.K, y: G + (hy - y - 326) * K.K };
  };

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  const walkTo = (x) => {
    const dur = Math.min(1.6, Math.max(.6, Math.abs(x - hero.pos.x) / 300));
    return gsap.timeline().add(() => { follow = () => hero.pos.x + 60; }).add(hero.pup.walking(true), 0)
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0)
      .add(hero.pup.walking(false), dur - .15).add(() => { follow = null; }).add(S.camTo(S.frame(x + 60), .3, "sine.out"));
  };
  const tick = (j) => { const t = signs[j].querySelector(".sl-tick"); if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] + 40} ${G - 214}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  // lean in over the stall with the magnifier, then hold it to his eye: one huge eye
  const inspect = (j, verdict) => gsap.timeline().add(() => hero.pup.face("focused"))
    .add(T({ armR: -60, lean: 6, look: 6, headTilt: 7 }, .35, "back.out(1.4)")).to(m, { tilt: 60, duration: .35 }, "<")
    .to(st, { armR: -50, duration: .2, yoyo: true, repeat: 1 })
    .add(T({ armR: -155, lean: 0, look: 0, headTilt: -4 }, .4, "power2.inOut")).to(m, { tilt: 0, duration: .4 }, "<")
    .to(eye, { opacity: 1, duration: .15 }, "-=.15")
    .fromTo(pupil, { attr: { cx: -19 } }, { attr: { cx: -14 }, duration: .25, yoyo: true, repeat: 1 })
    .add(verdict === "fake" ? () => { pupil.setAttribute("r", 4); hero.pup.face("surprised"); } : () => { pupil.setAttribute("r", 10); hero.pup.face("surprised"); })
    .to({}, { duration: .35 })
    .to(eye, { opacity: 0, duration: .12 }).add(() => pupil.setAttribute("r", 8))
    .add(T({ armR: 0, headTilt: 0 }, .35, "power2.out"));
  // the find hops off the stall onto the top of the tower
  const toTower = (j) => {
    const k = sel[j], it = itemW[j], p = { t: 0 };
    let ox, oy;
    return gsap.timeline().add(() => { ox = gsap.getProperty(it, "x"); oy = gsap.getProperty(it, "y"); it._home = { x: ox, y: oy }; })
      .add(T({ armL: CARRY }, .3, "back.out(1.6)"))
      .to(p, { t: 1, duration: .6, ease: "sine.inOut", onUpdate() {
        const e = towerAt();
        gsap.set(it, { x: ox + (e.x - ox) * p.t, y: oy + (e.y - oy) * p.t - 110 * 4 * p.t * (1 - p.t), rotation: 360 * p.t, scale: 1 - .35 * p.t });
      } }, "<")
      .add(() => {
        gsap.set(it, { opacity: 0 });
        const g = el("g", {}, stackG), inner = el("g", {}, g); inner.innerHTML = ITEM[k].svg;
        stack.push({ g, h: ITEM[k].h * SS + 1 });
        gsap.fromTo(inner, { y: -10 }, { y: 0, duration: .3, ease: "bounce.out" });
        tower.vel += 26; gsap.fromTo(st, { sy: .95 }, { sy: 1, duration: .4, ease: "elastic.out(1,.4)" });
      });
  };
  // everything on the tower falls to the floor
  const topple = () => {
    const tl = gsap.timeline().add(() => hero.pup.face("worried"))
      .to(tower, { wob: 5, duration: .25, ease: "sine.inOut", yoyo: true, repeat: 3 })
      .to(st, { lean: -4, duration: .25, yoyo: true, repeat: 3 }, "<");
    tl.add(() => {
      stack.forEach((s, i) => {
        const p0 = towerAt(i), g = el("g", {}, S.fx); g.innerHTML = s.g.querySelector("g").innerHTML;
        gsap.set(g, { x: p0.x, y: p0.y, scale: SS * K.K });
        const dx = -70 + i * 16 + Math.random() * 12;   // they scatter round his feet, on camera
        gsap.timeline().to(g, { x: p0.x + dx, duration: .7 + i * .05, ease: "power1.out" })
          .to(g, { y: G + 8 + (i % 3) * 6, rotation: -120 - i * 40, duration: .7 + i * .05, ease: "bounce.out" }, 0);
        s.g.remove();
      });
      stack.length = 0; S.shake(5);
    });
    return tl;
  };
  const stamp = (j, word, col) => {
    const x = xs[j] + 64, s = el("g", {}, S.fx);
    s.innerHTML = `<rect x="-30" y="-12" width="60" height="24" rx="3" fill="none" stroke="${col}" stroke-width="3.5"/><text class="sl-stamp" x="0" y="1" text-anchor="middle" dominant-baseline="central" fill="${col}">${word}</text>`;
    return gsap.fromTo(s, { x, y: G - 66, scale: 2.6, rotation: -24, opacity: 0 }, { scale: 1, rotation: -14, opacity: 1, duration: .3, ease: "power3.in", onComplete: () => S.shake(3) });
  };
  const settle = (tl) => tl.add(() => { follow = null; hero.pup.walking(false); hero.pos.x = xs[at]; gsap.set(st, { lean: 0, jumpY: 0, sx: 1, sy: 1, armR: 0, headTilt: 0, headY: 0 }); m.tilt = 0; eye.setAttribute("opacity", 0); }).add(S.camTo(S.frame(xs[at] + 60), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline().add(walkTo(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); }));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1 })     // eyes up the stall, strokes his beard
        .to(st, { look: 6, headTilt: 6, duration: .35 }).to(st, { armR: 70, look: 0, headTilt: -2, duration: .4 }, "+=.6")
        .to(st, { armR: 58, duration: .2, yoyo: true, repeat: 3 }).to(st, { armR: 0, headTilt: 0, duration: .4 });
    },
    hurry() {
      hero.pup.face("worried");
      if (REDUCED_MOTION || drop) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweatT = gsap.fromTo(drop, { x: hero.pos.x - 30, y: G - 158, opacity: 1 }, { y: G - 128, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, k = sel[j], last = j === sel.length - 1, x = xs[j];
      const tl = settle(gsap.timeline());
      if (last) {
        // The holy grail: inspect through the glass, the case lifts, it crowns the tower.
        tl.to(spot, { opacity: 1, duration: .6 }).add(inspect(j, "mint"), "<")
          .add(() => { hero.pup.face("happy"); S.say(hero, "The holy grail!! 🏆", 4); })
          .to(gcase, { y: -140, opacity: 0, duration: .8, ease: "power2.in" })
          .add(() => S.sparkle(x + 60, G - 80, 10), "<.2")
          .add(toTower(j)).add(() => { tick(j); S.sparkle(towerAt().x, towerAt().y, 12); })
          .add(() => { S.confetti(x + 40, G - 190, 70); hero.pup.face("happy"); }).add(T({ armR: -140 }, .28, "back.out(2)"), "<").add(hero.pup.jump(46), "<").add(hero.pup.jump(34), "-=.2")
          .to(S.cam, { zoom: 1.16, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(inspect(j, "mint")).add(() => { hero.pup.face("happy"); S.say(hero, ["Mint!", "Mint condition!", "Ooh, rare!"][j % 3] + " ✓", 1.8); }, "-=.3")
          .add(toTower(j), "-=.1").add(() => tick(j), "<.3")
          .add(walkTo(xs[j + 1]), "+=.15").add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const it = itemW[s], tl = settle(gsap.timeline()).add(S.knock(hero, "Hmm, not so sure…"))
        .add(() => S.untick(signs[s].querySelector(".sl-tick")), "<");
      if (it && it._home && stack.length) tl.add(() => {
        const top = towerAt(stack.length - 1), e = stack.pop(); e.g.remove(); tower.vel += 14;
        gsap.set(it, { x: top.x, y: top.y, opacity: 1, rotation: 0, scale: .65 });
        gsap.to(it, { x: it._home.x, y: it._home.y, scale: 1, rotation: -360, duration: .65, ease: "power2.inOut" });
        if (!stack.length) gsap.to(st, { armL: 0, duration: .4 });
      }, "<.3");
      tl.add(S.turned(hero, walkTo(xs[s])), "+=.5").add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at], tl = settle(gsap.timeline());
      let kind = timeout ? "sold" : FAILS[k], line;
      if (kind === "topple" && stack.length < 2) kind = "fake";   // nothing much to topple yet
      if (kind === "sold" || kind === "outbid") {
        if (k === "grail") tl.to(spot, { opacity: 1, duration: .4 });
        tl.add(T({ armR: -60, lean: 6, look: 6 }, .35, "back.out(1.4)")).to(m, { tilt: 60, duration: .35 }, "<")
          .add(stamp(at, "SOLD", "#e5484d")).add(() => hero.pup.face("surprised"))
          .add(T({ armR: 0, lean: 0, look: 0 }, .3), "+=.3").to(m, { tilt: 0, duration: .3 }, "<");
        line = timeout ? "Too slow… sold!" : "Outbid?!";
      } else if (kind === "fake") {
        tl.add(inspect(at, "fake")).add(stamp(at, "FAKE", "#e5484d"));
        line = rnd(["It's a fake!", "A knock-off?!"]);
      } else {
        tl.add(T({ armR: -60, lean: 6, look: 6 }, .3, "back.out(1.4)")).add(topple()).add(T({ armR: 0, lean: 0, look: 0 }, .3));
        line = rnd(["Noooo! My finds!", "Timber!"]);
      }
      tl.add(S.camTo(S.frame(x + 40), .5))
        .add(() => S.say(hero, line, 3.4), "<")
        .add(T({ armR: 0, lean: 0 }, .2), "<").add(hero.pup.slump(), "<").to(st, { armL: stack.length ? CARRY - 20 : 6 }, "<")
        .add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { stopRoutine(); gsap.killTweensOf([m, tower]); S.destroy(); },
  };
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
};

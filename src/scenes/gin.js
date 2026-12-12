/* =====================================================================
   SCENE · Karl: "Taste his way through the gin range"  (a distillery cellar door, side-on)
   ---------------------------------------------------------------------
   Setting     A small craft distillery's tasting room: teal walls, big copper pot stills and
               stacked barrels at the back, a back bar of glowing bottles, warm hanging bulbs and
               floorboards. Each station is an upright barrel used as a tasting table, with that
               gin's bottle, a small tasting pour in a copa glass and a chalkboard sign above.
               All bottles and labels are generic (simple botanical icons); no real brands.
   Characters  Karl (swept hair, moustache, thin glasses, beige jumper). He carries a wooden
               tasting crate in his left hand that fills with a mini bottle of every gin he tastes.
   Stations    London Dry · Pink · Citrus · Navy strength · Sloe · Barrel-aged · Pepperberry ·
               Blood orange · Floral · Rare reserve. A correct answer: he picks up the glass,
               swirls, sniffs (eyes closed), sips, savours, puts it down, and a mini bottle hops
               into his crate. Tasting pours are small; it stays a tasting, never a session.
   Win         Rare reserve: a glass dome lifts off a golden bottle under a spotlight, he tastes
               it, the last mini bottle drops into the crate, confetti and a cheer.
   Fail        Station-specific: navy strength is too strong (cough, watery eyes), pepperberry
               makes him sneeze, citrus is too sour, the rare reserve cabinet is locked, otherwise
               the glass slips and smashes. Time out: the bottle is SOLD OUT.
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.karl = function ginScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.karl, GAP = 380, X0 = 170;
  const KIT = ["london", "pink", "citrus", "navy", "sloe", "barrel", "pepper", "blood", "floral", "reserve"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP);
  S.worldWidth = xs[xs.length - 1] + 420;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  // Each gin: liquid, bottle glass, garnish, bottle shape and label icon.
  const GIN = {
    london:  { liq: "#cdeee6", bot: "#cfe9e4", gar: "#2d3f6b", shape: "round" },
    pink:    { liq: "#f6a3c0", bot: "#f7c9d8", gar: "#e8436f", shape: "round" },
    citrus:  { liq: "#f2e88a", bot: "#e9f2c8", gar: "#f4d23c", shape: "square" },
    navy:    { liq: "#cfe3fb", bot: "#2c4f9e", gar: "#7cc4a0", shape: "square" },
    sloe:    { liq: "#9c2a5a", bot: "#6d1f42", gar: "#4a1a3c", shape: "flask" },
    barrel:  { liq: "#d99236", bot: "#a8662a", gar: "#c9682b", shape: "flask" },
    pepper:  { liq: "#d77aa8", bot: "#b85d8c", gar: "#5a2148", shape: "round" },
    blood:   { liq: "#f0703c", bot: "#e8794a", gar: "#d63a1e", shape: "square" },
    floral:  { liq: "#c4b0f0", bot: "#d9ccf5", gar: "#b48de8", shape: "round" },
    reserve: { liq: "#f2d065", bot: "#e3b93c", gar: "#fff3b0", shape: "flask" },
  };
  // label icons, drawn around (0,0) about 12px across
  const ICON = {
    london:  `<path d="M-5 4 Q0 -2 5 -6" stroke="#3b6b3f" stroke-width="1.4" fill="none"/><circle cx="-3" cy="2" r="2.2" fill="#2d3f6b"/><circle cx="1" cy="-1" r="2.2" fill="#2d3f6b"/><circle cx="3" cy="3" r="2.2" fill="#2d3f6b"/>`,
    pink:    `<circle r="5" fill="#e8436f"/><path d="M-2 -1 Q0 -3 2 -1 Q1 2 -1 1" stroke="#fff" stroke-width="1" fill="none"/>`,
    citrus:  `<circle r="5.5" fill="#f4d23c"/><circle r="4" fill="#fff7c2"/><path d="M0 -4 V4 M-4 0 H4 M-3 -3 L3 3 M3 -3 L-3 3" stroke="#f4d23c" stroke-width=".9"/>`,
    navy:    `<path d="M0 -5 V5 M-4 2 Q0 7 4 2 M-2.5 -2 H2.5" stroke="#1f3a7a" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cy="-5.5" r="1.4" fill="none" stroke="#1f3a7a" stroke-width="1.1"/>`,
    sloe:    `<circle cx="-2.5" cy="1" r="3" fill="#4a1a3c"/><circle cx="2.5" cy="1.5" r="3" fill="#5e2550"/><path d="M0 -2 L1 -6" stroke="#3b6b3f" stroke-width="1.2"/>`,
    barrel:  `<rect x="-4.5" y="-5" width="9" height="10" rx="3" fill="#a8662a"/><path d="M-4.5 -2 H4.5 M-4.5 2 H4.5" stroke="#4a3a2c" stroke-width="1"/>`,
    pepper:  `<circle cx="-2.5" cy="0" r="1.8" fill="#5a2148"/><circle cx="1" cy="-2" r="1.8" fill="#5a2148"/><circle cx="2" cy="2" r="1.8" fill="#5a2148"/><path d="M-5 5 Q-2 1 0 3" stroke="#3b6b3f" stroke-width="1.2" fill="none"/>`,
    blood:   `<circle r="5.5" fill="#d63a1e"/><circle r="4" fill="#f58a5c"/><path d="M0 -4 V4 M-4 0 H4" stroke="#d63a1e" stroke-width=".9"/>`,
    floral:  `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-3" rx="2" ry="3" fill="#b48de8" transform="rotate(${a})"/>`).join("")}<circle r="1.6" fill="#f4d23c"/>`,
    reserve: `<path d="M-5 3 L-5 -3 L-2.5 0 L0 -4 L2.5 0 L5 -3 L5 3 Z" fill="#b8860b"/>`,
  };

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="gn-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3036"/><stop offset=".75" stop-color="#16424a"/><stop offset="1" stop-color="#245a5c"/></linearGradient>
    <linearGradient id="gn-copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4a22"/><stop offset=".45" stop-color="#e09a5c"/><stop offset=".6" stop-color="#f3c08c"/><stop offset="1" stop-color="#7a3e1c"/></linearGradient>
    <linearGradient id="gn-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a26"/><stop offset=".5" stop-color="#b07a46"/><stop offset="1" stop-color="#6e4020"/></linearGradient>
    <linearGradient id="gn-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5a33"/><stop offset="1" stop-color="#5e3a1f"/></linearGradient>
    <radialGradient id="gn-bulb"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset=".3" stop-color="#ffcf70" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient>
    <linearGradient id="gn-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".45"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#gn-wall)" }, S.sky);
  const stills = S.layer(.25), backbar = S.layer(.55), world = S.layer(1);
  backbar.setAttribute("opacity", ".5");   // kept dim so Karl and the tasting bottles read first

  // far: copper pot stills with columns and swan necks, barrels stacked between them
  for (let x = -60, i = 0; x < W * .25 + 900; x += 330, i++) {
    stills.insertAdjacentHTML("beforeend", `<g opacity=".9">
      <rect x="${x + 52}" y="40" width="26" height="140" rx="6" fill="url(#gn-copper)"/>
      ${[70, 104, 138].map(y => `<circle cx="${x + 65}" cy="${y}" r="7" fill="#2b2b2b" stroke="#f3c08c" stroke-width="2.5"/>`).join("")}
      <path d="M${x + 65} 40 Q${x + 65} 14 ${x + 110} 20 L${x + 170} 46" fill="none" stroke="url(#gn-copper)" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="${x + 65}" cy="222" rx="62" ry="54" fill="url(#gn-copper)"/>
      <path d="M${x + 22} 200 Q${x + 65} 186 ${x + 108} 200" stroke="#f3c08c" stroke-width="3" fill="none" opacity=".6"/>
      <rect x="${x + 5}" y="262" width="120" height="14" rx="4" fill="#3a2a20"/></g>`);
    for (let b = 0; b < 3; b++) stills.insertAdjacentHTML("beforeend", `<g transform="translate(${x + 205 + (b % 2) * 46 + (b > 1 ? 23 : 0)} ${b > 1 ? 196 : 240})"><ellipse rx="24" ry="20" fill="url(#gn-wood)"/><ellipse rx="24" ry="20" fill="none" stroke="#3a2a20" stroke-width="3"/><ellipse rx="9" ry="8" fill="none" stroke="#3a2a20" stroke-width="2"/><circle r="2" fill="#3a2a20"/></g>`);
  }
  // mid: a back bar of glowing bottles on wooden shelves
  const tints = Object.values(GIN).map(g => g.bot);
  for (let x = -100, i = 0; x < W * .55 + 900; x += 300) {
    backbar.insertAdjacentHTML("beforeend", `<rect x="${x}" y="150" width="200" height="118" fill="#0b1f22" opacity=".7"/>`);
    [200, 250].forEach(y => {
      backbar.insertAdjacentHTML("beforeend", `<rect x="${x - 4}" y="${y}" width="208" height="7" rx="2" fill="#7a4a26"/>`);
      for (let b = 0; b < 8; b++, i++) {
        const h = 26 + (i * 5) % 12, bx = x + 8 + b * 24, c = tints[(i * 3) % tints.length];
        backbar.insertAdjacentHTML("beforeend", `<rect x="${bx}" y="${y - h}" width="15" height="${h}" rx="4" fill="${c}" opacity=".85"/><rect x="${bx + 5}" y="${y - h - 7}" width="5" height="8" fill="${c}" opacity=".85"/><rect x="${bx + 2}" y="${y - h / 2 - 4}" width="11" height="8" fill="#fff" opacity=".55"/>`);
      }
    });
  }
  // hanging bulbs (near layer, part of the world so they glide past)
  for (let x = 40; x < W + 300; x += 190) world.insertAdjacentHTML("beforeend", `<path d="M${x} -20 V${G - 286}" stroke="#222" stroke-width="1.5"/><circle cx="${x}" cy="${G - 278}" r="46" fill="url(#gn-bulb)"/><ellipse cx="${x}" cy="${G - 280}" rx="6" ry="8" fill="#fff1c2"/>`);
  // floorboards and skirting
  el("rect", { x: -400, y: G - 50, width: W + 800, height: 220, fill: "url(#gn-floor)" }, world);
  el("rect", { x: -400, y: G - 56, width: W + 800, height: 8, fill: "#3a2a20" }, world);
  for (let y = G - 30, r = 0; y < G + 90; y += 20, r++) el("path", { d: `M-400 ${y} H${W + 400}`, stroke: "#4a2e18", "stroke-width": 1.5, opacity: .6 }, world);
  for (let x = -400, r = 0; x < W + 400; x += 140, r++) el("path", { d: `M${x + (r % 2) * 70} ${G - 48} v220`, stroke: "#4a2e18", "stroke-width": 1.2, opacity: .45 }, world);

  // bottle and glass artwork (world units; base at 0,0)
  const bottleSVG = (k, s = 1) => {
    const g = GIN[k], w = 24 * s, h = 36 * s, neck = 6 * s;
    const body = g.shape === "square" ? `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${2 * s}" fill="${g.bot}" stroke="#1d2a2c" stroke-width="1.5"/>`
      : g.shape === "flask" ? `<path d="M${-w / 2 - 2 * s} 0 L${-w / 2 - 2 * s} ${-h * .6} Q${-w / 2} ${-h} ${-neck / 2} ${-h} L${neck / 2} ${-h} Q${w / 2} ${-h} ${w / 2 + 2 * s} ${-h * .6} L${w / 2 + 2 * s} 0 Z" fill="${g.bot}" stroke="#1d2a2c" stroke-width="1.5"/>`
      : `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${8 * s}" fill="${g.bot}" stroke="#1d2a2c" stroke-width="1.5"/>`;
    return `${body}<rect x="${-neck / 2}" y="${-h - 12 * s}" width="${neck}" height="${13 * s}" fill="${g.bot}" stroke="#1d2a2c" stroke-width="1.5"/><rect x="${-neck / 2 - 1.5 * s}" y="${-h - 17 * s}" width="${neck + 3 * s}" height="${6 * s}" rx="${1.5 * s}" fill="${k === "reserve" ? "#b8860b" : "#3a2a20"}"/>
      <rect x="${-w / 2 + 2 * s}" y="${-h * .72}" width="${w - 4 * s}" height="${15 * s}" rx="${2 * s}" fill="#fffaf0" stroke="#1d2a2c" stroke-width=".8"/><g transform="translate(0 ${-h * .72 + 7.5 * s}) scale(${s})">${ICON[k]}</g>
      <rect x="${-w / 2 + 3 * s}" y="${-h + 4 * s}" width="${3 * s}" height="${h * .5}" rx="1.5" fill="#fff" opacity=".35"/>`;
  };
  // copa glass in rig units (a held prop is drawn at the character's scale): base at 0, rim at -56
  const glassSVG = (k) => `<ellipse cx="0" cy="0" rx="13" ry="3.5" fill="#e8f4f4" stroke="#5f7f82" stroke-width="1.5"/><path d="M0 0 V-24" stroke="#cfe3e3" stroke-width="3.5"/>
    <g class="gn-liq"><path d="M-15 -38 Q-16 -27 0 -25 Q16 -27 15 -38 Z" fill="${GIN[k].liq}"/><circle cx="7" cy="-36" r="3.5" fill="${GIN[k].gar}"/></g>
    <path d="M-18 -56 Q-20 -27 0 -24 Q20 -27 18 -56" fill="#ffffff" fill-opacity=".22" stroke="#5f7f82" stroke-width="2"/><path d="M-12 -50 Q-13 -36 -8 -31" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>`;

  // tasting barrels, bottles, glasses and chalkboard signs
  const glassW = {}, bottleW = {}, signs = [];
  let dome = null, spot = null, lock = null;
  sel.forEach((k, j) => {
    const x = xs[j], bx = x + 62, g = el("g", {}, world), lab = stations[j].l, w = Math.max(90, lab.length * 7.6 + 30);
    g.insertAdjacentHTML("beforeend", `<path d="M${x + 40 - w / 2 + 12} -20 V${G - 226} M${x + 40 + w / 2 - 12} -20 V${G - 226}" stroke="#222" stroke-width="1.5"/>
      <rect x="${x + 40 - w / 2}" y="${G - 228}" width="${w}" height="28" rx="5" fill="#26302f" stroke="#a8743f" stroke-width="4"/>
      <text class="gn-sign" x="${x + 40}" y="${G - 214}" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="gn-tick" opacity="0"><circle cx="${x + 40 + w / 2}" cy="${G - 228}" r="11" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x + 35 + w / 2} ${G - 228} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    if (k === "reserve") {   // a plinth with a glass display dome under a spotlight
      spot = el("path", { d: `M${bx - 14} ${G - 300} L${bx + 14} ${G - 300} L${bx + 70} ${G - 50} L${bx - 70} ${G - 50} Z`, fill: "url(#gn-cone)", opacity: .35 }, g);
      g.insertAdjacentHTML("beforeend", `<rect x="${bx - 30}" y="${G - 56}" width="60" height="58" fill="#e9e1d0" stroke="#8a7a5c" stroke-width="2.5"/><rect x="${bx - 36}" y="${G - 62}" width="72" height="8" rx="2" fill="#f4ecdb" stroke="#8a7a5c" stroke-width="2"/><rect x="${bx - 36}" y="${G - 4}" width="72" height="6" rx="2" fill="#8a7a5c"/>`);
    } else {
      g.insertAdjacentHTML("beforeend", `<g><path d="M${bx - 26} ${G - 56} Q${bx - 32} ${G - 28} ${bx - 26} ${G} L${bx + 26} ${G} Q${bx + 32} ${G - 28} ${bx + 26} ${G - 56} Z" fill="url(#gn-wood)" stroke="#3a2a20" stroke-width="2.5"/>
        <path d="M${bx - 29} ${G - 44} H${bx + 29} M${bx - 29} ${G - 12} H${bx + 29}" stroke="#3a3a3a" stroke-width="4"/><ellipse cx="${bx}" cy="${G - 56}" rx="26" ry="5" fill="#c48a52" stroke="#3a2a20" stroke-width="2"/></g>`);
    }
    const b = el("g", { transform: `translate(${bx + 14} ${G - 58})` }, g); b.innerHTML = bottleSVG(k); bottleW[j] = b;
    const gl = el("g", { class: "gn-glass" }, g); gl.innerHTML = glassSVG(k);
    gsap.set(gl, { x: x + 41, y: G - 58, scale: .5 }); glassW[j] = gl;
    if (k === "reserve") {
      dome = el("g", {}, g);
      dome.innerHTML = `<path d="M${bx - 32} ${G - 62} V${G - 118} Q${bx - 32} ${G - 150} ${bx} ${G - 150} Q${bx + 32} ${G - 150} ${bx + 32} ${G - 118} V${G - 62} Z" fill="#dff4ff" fill-opacity=".25" stroke="#cfe8f5" stroke-width="2.5"/>
        <path d="M${bx - 22} ${G - 120} Q${bx - 22} ${G - 138} ${bx - 8} ${G - 142}" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/><circle cx="${bx}" cy="${G - 153}" r="5" fill="#cfe8f5"/>`;
      lock = el("g", { opacity: 0 }, g);
      lock.innerHTML = `<path d="M${bx - 6} ${G - 96} v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke="#6b5a2a" stroke-width="3"/><rect x="${bx - 9}" y="${G - 97}" width="18" height="15" rx="3" fill="#d6a630" stroke="#6b5a2a" stroke-width="2"/>`;
    }
    signs.push(g);
  });

  /* ---------- Karl and his tasting crate ---------- */
  const hero = S.actor(P); world.appendChild(hero.g);
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);
  const st = hero.pup.st, rsvg = hero.svg;
  // the right arm draws in front of the face so the glass can reach his lips
  const armR = rsvg.querySelector(".ch-arm-r"), headEl = rsvg.querySelector(".ch-head");
  headEl.parentNode.appendChild(armR);
  const heldSlot = rsvg.querySelector(".ch-prop"), crateSlot = rsvg.querySelector(".ch-prop-l");
  // tasting crate: back row and front row of mini bottles, front panel hides their bases
  crateSlot.innerHTML = `<g class="gn-crate"><path d="M60 262 Q75 236 90 262" fill="none" stroke="#5a3a1e" stroke-width="5"/>
    <rect x="34" y="262" width="62" height="40" rx="3" fill="#6e4020" stroke="#3a2a20" stroke-width="2"/>
    <g class="gn-back"></g><g class="gn-front"></g>
    <rect x="32" y="284" width="66" height="18" rx="3" fill="url(#gn-wood)" stroke="#3a2a20" stroke-width="2.5"/>
    <path d="M36 293 H94" stroke="#3a2a20" stroke-width="1.5" opacity=".5"/></g>`;
  // the crate lives inside Karl's svg, which has its own <defs>, so it needs the wood gradient there too
  rsvg.querySelector("defs").insertAdjacentHTML("beforeend", `<linearGradient id="gn-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4a26"/><stop offset=".5" stop-color="#b07a46"/><stop offset="1" stop-color="#6e4020"/></linearGradient>`);
  const crate = crateSlot.querySelector(".gn-crate"), crateBack = crate.querySelector(".gn-back"), crateFront = crate.querySelector(".gn-front");
  const held = { on: false, tilt: 0, k: null, level: 1 }, liqH = { v: 1 };
  let heldG = null;
  const SLOTS = [[42, 300], [56, 300], [70, 300], [84, 300], [49, 292], [63, 292], [77, 292], [91, 292], [35, 292], [98, 300]];
  let filled = 0; const crated = [];

  let follow = null, routine = null, drop = null, sweatT = null, at = 0;
  S.addTicker(() => {
    // keep the glass upright whatever the arm does (plus a deliberate tilt for swirling and sipping)
    if (heldG) {
      heldG.setAttribute("transform", `rotate(${(-st.armR + held.tilt).toFixed(2)} 165 254) translate(165 262) scale(1.3)`);
      const lq = heldG.querySelector(".gn-liq"); if (lq) lq.setAttribute("transform", `translate(0 -25) scale(1 ${Math.max(.05, liqH.v).toFixed(3)}) translate(0 25)`);
    }
    crate.setAttribute("transform", `rotate(${(-st.armL * .85).toFixed(2)} 75 254) translate(75 254) scale(1.3) translate(-75 -254)`);
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .04; }
  });
  hero.pos.x = xs[0] - 260; S.cam.x = 0; S.cam.zoom = 1.08;
  const T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  const walkTo = (x) => {
    const dur = Math.min(1.6, Math.max(.6, Math.abs(x - hero.pos.x) / 300));
    return gsap.timeline().add(() => { follow = () => hero.pos.x + 60; }).add(hero.pup.walking(true), 0)
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0)
      .add(hero.pup.walking(false), dur - .15).add(() => { follow = null; }).add(S.camTo(S.frame(x + 60), .3, "sine.out"));
  };
  const tick = (j) => { const t = signs[j].querySelector(".gn-tick"); if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] + 40} ${G - 214}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  const take = (j) => { glassW[j].setAttribute("opacity", 0); heldG = el("g", {}, heldSlot); heldG.innerHTML = glassSVG(sel[j]); liqH.v = held.level; };
  const putBack = (j) => { if (heldG) { heldG.remove(); heldG = null; } const g = glassW[j]; g.setAttribute("opacity", 1); const lq = g.querySelector(".gn-liq"); if (lq) lq.setAttribute("transform", `translate(0 -25) scale(1 ${Math.max(.05, liqH.v)}) translate(0 25)`); };
  // a mini bottle of that gin hops from the barrel into the crate
  const collect = (j) => {
    const k = sel[j], n = filled++, [sx, sy] = SLOTS[n % SLOTS.length];
    const rx = 75 + (sx - 75) * 1.3, ry = 254 + (sy - 254) * 1.3;   // the crate is drawn 1.3x around the hand
    const tx = () => hero.pos.x + (rx - 120) * K.K, ty = () => G + (ry - 326) * K.K - 10;
    const m = el("g", {}, S.fx); m.innerHTML = bottleSVG(k, .45);
    const p = { t: 0 }, ox = xs[j] + 62 - 12, oy = G - 58;
    return gsap.timeline().add(() => S.sparkle(ox, oy - 20, 5))
      .to(p, { t: 1, duration: .7, ease: "sine.inOut", onUpdate() {
        gsap.set(m, { x: ox + (tx() - ox) * p.t, y: oy + (ty() - oy) * p.t - 150 * 4 * p.t * (1 - p.t), rotation: 360 * p.t });
      } })
      .add(() => {
        m.remove();
        const into = n >= 4 && n < 8 ? crateBack : crateFront, b = el("g", { transform: `translate(${sx} ${sy - 6})` }, into), inner = el("g", {}, b);
        inner.innerHTML = bottleSVG(k, .62); crated.push(b);
        gsap.fromTo(inner, { y: -16 }, { y: 0, duration: .35, ease: "bounce.out" });
        gsap.fromTo(st, { armL: -14 }, { armL: 0, duration: .5, ease: "elastic.out(1,.4)" });
      });
  };
  // reach for the glass on the barrel, lift it and swirl
  const pickUp = (j) => gsap.timeline().add(() => hero.pup.face("focused"))
    .add(T({ armR: -70, lean: 4, look: 6, headTilt: 5 }, .3, "back.out(1.6)"))
    .add(() => take(j))
    .add(T({ armR: 75, lean: 0, look: 0, headTilt: 3 }, .38, "power2.inOut"))
    .to(held, { tilt: 12, duration: .12, yoyo: true, repeat: 1, ease: "sine.inOut" })
    .to(held, { tilt: -10, duration: .12, yoyo: true, repeat: 1, ease: "sine.inOut" });
  // nose, eyes closed; then sip with the head tipping back
  const nosePalate = () => gsap.timeline()
    .add(T({ armR: 122, headTilt: 4, headY: 2 }, .35, "power2.inOut")).to(held, { tilt: 8, duration: .35 }, "<")
    .to(st, { blink: 1, duration: .1 }).to(st, { sy: 1.03, duration: .2, yoyo: true, repeat: 1 }, "<").to(st, { blink: 0, duration: .1 }, "+=.15")
    .add(T({ armR: 108, headTilt: -7, headY: -2 }, .3, "power2.inOut")).to(held, { tilt: 30, duration: .3 }, "<")
    .to(liqH, { v: .15, duration: .4, ease: "power1.in" });
  const quickSip = (j) => gsap.timeline().add(() => hero.pup.face("focused"))
    .add(T({ armR: -70, lean: 4, look: 6 }, .3, "back.out(1.6)")).add(() => take(j))
    .add(T({ armR: 108, lean: 0, look: 0, headTilt: -7, headY: -2 }, .45, "power2.inOut")).to(held, { tilt: 30, duration: .45 }, "<")
    .to(liqH, { v: .15, duration: .3, ease: "power1.in" });
  const lower = () => gsap.timeline().add(T({ armR: 75, headTilt: 0, headY: 0 }, .3, "power2.out")).to(held, { tilt: 0, duration: .25 }, "<");
  const putDown = (j) => gsap.timeline().add(T({ armR: -70, lean: 4, look: 6 }, .3, "power2.inOut"))
    .add(() => putBack(j)).add(T({ armR: 0, lean: 0, look: 0, headTilt: 0 }, .3, "back.out(1.6)"));
  const savour = (k) => {
    const tl = gsap.timeline();
    if (k === "navy") tl.add(() => hero.pup.face("surprised")).to(st, { headY: -3, duration: .08, yoyo: true, repeat: 3 }).add(() => { hero.pup.face("happy"); S.say(hero, "Punchy!", 1.6); }, "+=.2");
    else if (k === "citrus") tl.add(() => hero.pup.face("surprised")).to(st, { sx: 1.05, sy: .95, duration: .12, yoyo: true, repeat: 1 }).add(() => hero.pup.face("happy"), "+=.1");
    else if (k === "pepper") tl.add(() => hero.pup.face("worried")).to(st, { headTilt: -5, duration: .2, yoyo: true, repeat: 1 }).add(() => { hero.pup.face("happy"); S.say(hero, "Spicy!", 1.6); });
    else tl.add(() => hero.pup.face("happy")).to(st, { blink: 1, duration: .1 }).to(st, { blink: 0, duration: .1 }, "+=.3").add(() => S.say(hero, rnd(["Mmm!", "Lovely!", "Ooh, nice!"]), 1.6), "<-.4");
    return tl.to(st, { sx: 1.03, sy: .97, duration: .14, yoyo: true, repeat: 1 });
  };
  const settle = (tl) => tl.add(() => { follow = null; hero.pup.walking(false); hero.pos.x = xs[at]; gsap.set(st, { lean: 0, jumpY: 0, sx: 1, sy: 1, armR: 0, headTilt: 0, headY: 0, blink: 0 }); held.tilt = 0; if (heldG) { heldG.remove(); heldG = null; } liqH.v = 1; }).add(S.camTo(S.frame(xs[at] + 60), .35, "sine.out"));
  const shatter = (x, y, col) => { S.puff(x, y, col, 8, 40); for (let i = 0; i < 9; i++) { const s = el("path", { d: "M0 -4 L3 2 L-3 2 Z", fill: "#e8f4f4", stroke: "#5f7f82", "stroke-width": .8 }, S.fx); gsap.set(s, { x, y }); gsap.to(s, { x: x + (Math.random() - .5) * 90, y: y - 10 - Math.random() * 40, rotation: Math.random() * 600, duration: .35, ease: "power2.out" }); gsap.to(s, { y: G + 6 + Math.random() * 10, duration: .35, delay: .35, ease: "power2.in" }); gsap.to(s, { opacity: 0, duration: .4, delay: 1.4, onComplete: () => s.remove() }); } };

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline().add(walkTo(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); }));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.6, delay: 1 })     // studies the bottle, strokes his moustache
        .to(st, { look: 6, headTilt: 6, duration: .35 }).to(st, { armR: 120, look: 0, headTilt: -3, duration: .4 }, "+=.6")
        .to(st, { armR: 112, duration: .16, yoyo: true, repeat: 3 }).to(st, { armR: 0, headTilt: 0, duration: .4 });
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
        // Rare reserve: the dome lifts under a brightening spotlight, a golden tasting, the crate is complete.
        tl.add(() => hero.pup.face("surprised"))
          .to(dome, { y: -120, opacity: 0, duration: 1, ease: "power2.inOut" })
          .to(spot, { opacity: 1, duration: .8 }, "<")
          .add(() => S.sparkle(x + 62, G - 90, 10), "<.4")
          .add(pickUp(j)).add(nosePalate()).add(lower())
          .add(() => { hero.pup.face("happy"); S.say(hero, "Exquisite! 🏆", 4); tick(j); })
          .add(putDown(j)).add(collect(j))
          .add(() => S.confetti(x + 40, G - 190, 70)).add(hero.pup.cheer(2), "<")
          .to(S.cam, { zoom: 1.2, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(pickUp(j)).add(nosePalate()).add(lower()).add(savour(k), "-=.2").add(putDown(j))
          .add(collect(j), "-=.3").add(() => { tick(j); S.say(hero, stations[j].l + " ✓"); }, "<")
          .add(walkTo(xs[j + 1]), "-=.45").add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      const tl = settle(gsap.timeline()).add(S.knock(hero, "Hmm… re-taste that one"))
        .add(() => {
          S.untick(signs[s].querySelector(".gn-tick"));
          const b = crated.pop(); if (!b) return;
          filled = Math.max(0, filled - 1);
          gsap.to(b, { y: "-=40", opacity: 0, duration: .5, ease: "power2.out", onComplete: () => b.remove() });
          gsap.fromTo(st, { armL: -14 }, { armL: 0, duration: .5, ease: "elastic.out(1,.4)" });
        }, "<")
        .add(S.turned(hero, walkTo(xs[s]))).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at], tl = settle(gsap.timeline());
      let line;
      if (timeout) {          // took too long: the bottle sells out
        const tag = el("g", {}, S.fx);
        tag.innerHTML = `<rect x="-26" y="-9" width="52" height="18" rx="3" fill="#e5484d" stroke="#fff" stroke-width="2"/><text class="gn-tag" x="0" y="1" text-anchor="middle" dominant-baseline="central">SOLD OUT</text>`;
        tl.fromTo(tag, { x: x + 76, y: G - 160, rotation: -30, opacity: 0 }, { y: G - 90, rotation: -12, opacity: 1, duration: .5, ease: "bounce.out" });
        line = "Too slow… sold out!";
      } else if (k === "reserve") {   // the cabinet is locked
        tl.add(T({ armR: -70, lean: 4, look: 6 }, .35, "back.out(1.6)"))
          .fromTo(dome, { x: 0 }, { x: 3, duration: .06, yoyo: true, repeat: 7 })
          .to(lock, { opacity: 1, duration: .2 }, "<").fromTo(lock, { scale: .4, svgOrigin: `${x + 62} ${G - 92}` }, { scale: 1, duration: .4, ease: "back.out(3)" }, "<")
          .add(T({ armR: 0, lean: 0, look: 0 }, .3));
        line = "Locked?!";
      } else if (k === "navy" || k === "pepper" || k === "citrus") {
        tl.add(quickSip(at));   // straight to the sip: fails stay short
        if (k === "navy") {           // far too strong: coughs, eyes water
          tl.add(() => hero.pup.face("worried")).to(st, { headY: 4, headTilt: 6, lean: 4, duration: .1, yoyo: true, repeat: 5 })
            .add(() => { for (const dx of [-10, 10]) { const t = el("path", { d: "M0 -6 Q5 0 0 4 Q-5 0 0 -6 Z", fill: "#8fd3ff" }, S.fx); gsap.fromTo(t, { x: hero.pos.x + dx, y: G - 112 }, { y: G - 80, opacity: 0, duration: .8, ease: "power1.in", onComplete: () => t.remove() }); } }, "<");
          line = "Too strong!";
        } else if (k === "pepper") {  // a huge sneeze
          tl.add(() => hero.pup.face("surprised")).add(T({ headTilt: -12, headY: -4, lean: -4 }, .5, "power1.in"))
            .add(T({ headTilt: 12, headY: 4, lean: 8 }, .1, "power3.out")).add(() => S.puff(hero.pos.x + 30, G - 120, "#fff", 10, 50))
            .to(liqH, { v: .05, duration: .1 }, "<").add(T({ headTilt: 0, headY: 0, lean: 0 }, .4));
          line = "Achoo!";
        } else {                      // too sour: a full-face pucker
          tl.add(() => hero.pup.face("surprised")).to(st, { sx: 1.08, sy: .9, duration: .12 }).to(st, { headTilt: -4, duration: .1, yoyo: true, repeat: 5 }).to(st, { sx: 1, sy: 1, duration: .3 });
          line = "Sooo sour!";
        }
        tl.add(lower());
      } else {                        // the glass slips and smashes
        tl.add(pickUp(at)).add(() => hero.pup.face("surprised"))
          .to(held, { tilt: 40, duration: .12, yoyo: true, repeat: 3 })
          .add(() => {
            if (heldG) { heldG.remove(); heldG = null; }
            const g = el("g", {}, S.fx); g.innerHTML = glassSVG(k);
            const hx = hero.pos.x - 10, hy = G - 50;
            gsap.set(g, { x: hx, y: hy, scale: .5 });
            gsap.to(g, { y: G + 4, rotation: 120, duration: .4, ease: "power2.in", onComplete: () => { g.remove(); shatter(hx, G + 2, GIN[k].liq); } });
          })
          .add(T({ armR: 0 }, .3), "+=.45");
        line = rnd(["Butterfingers!", "Oops!", "Noooo!"]);
      }
      tl.add(S.camTo(S.frame(x + 60), .5))
        .add(() => S.say(hero, line, 3.4), "<")
        .add(T({ armL: 0, armR: 0, lean: 0 }, .2), "<").add(hero.pup.slump(), "<").add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { stopRoutine(); gsap.killTweensOf([held, liqH]); S.destroy(); },
  };
};

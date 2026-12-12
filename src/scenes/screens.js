/* =====================================================================
   SCENE · Blake: "Binge every screen in the house"  (a media den at night, side-on)
   ---------------------------------------------------------------------
   Setting     A cosy apartment at night: big windows onto a city skyline, shelves, a floor lamp,
               rugs and cables. Each station has its screen: a TV on a cabinet, a cinema screen
               with curtains, a games setup, a desk monitor, triple monitors, a home-theatre
               projector screen. Handheld devices (phone, smartwatch, retro handheld, VR headset)
               get a pop-out "zoom" panel so their screen can be read. Every screen plays its own
               little animation and its glow lights up Blake's face. All screens and apps are
               generic: no real logos, interfaces or game characters.
   Characters  Blake (swept ginger hair, full ginger beard, dark rectangular glasses, dark tee).
   Stations    Doom-scroll · Binge · Cinema · Video games · Video rabbit hole · Smartwatch ·
               Retro handheld · Triple monitors · VR headset · Movie marathon. A correct answer:
               he settles in, the screen plays, he reacts, "+Nh" screen time pops, and on he goes.
   Win         Movie marathon: on the couch with popcorn, the film plays, THE END, the popcorn
               goes up like confetti and he leaps up a screen-time legend.
   Fail        Station-specific: the battery dies, he dozes off ("Still watching?"), GAME OVER,
               the triple monitors crash, a power cut at the marathon. Time out: buffering.
   Triggers    intro · think · hurry · advance (correct) · fail (wrong / time out), as in stage.js
   ===================================================================== */
SCENE_BUILDERS.blake = function screensScene(host, person, goal, stations) {
  const K = SceneKit, S = K.base(host, person), el = K.el, G = K.GROUND;
  const P = PEOPLE.blake, GAP = 400, X0 = 170;
  const KIT = ["scroll", "binge", "cinema", "games", "video", "watch", "handheld", "monitors", "vr", "marathon"];
  const sel = stationIndexes(KIT.length, goal).map(i => KIT[i]);
  const xs = sel.map((_, i) => X0 + i * GAP);
  S.worldWidth = xs[xs.length - 1] + 440;
  const W = S.worldWidth, esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const HOURS = { scroll: 2, binge: 4, cinema: 3, games: 5, video: 3, watch: 1, handheld: 2, monitors: 3, vr: 2, marathon: 6 };
  const FAILS = { scroll: "battery", binge: "asleep", cinema: "asleep", games: "gameover", video: "asleep", watch: "battery", handheld: "battery", monitors: "crash", vr: "battery", marathon: "power" };
  const HELD = { scroll: 1, watch: 1, handheld: 1, vr: 1 };
  const SEAT = { binge: "couch", cinema: "seat", marathon: "couch" };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- painting ---------- */
  S.defs.innerHTML = `
    <linearGradient id="bl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a33"/><stop offset=".7" stop-color="#2b3a67"/><stop offset="1" stop-color="#5b3a8c"/></linearGradient>
    <linearGradient id="bl-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a33"/><stop offset="1" stop-color="#2c2550"/></linearGradient>
    <linearGradient id="bl-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2f55"/><stop offset="1" stop-color="#231c38"/></linearGradient>
    <radialGradient id="bl-glow"><stop offset="0" stop-color="#9fd0ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="bl-lamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <linearGradient id="bl-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".35"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></linearGradient>`;
  el("rect", { width: K.W, height: K.H, fill: "url(#bl-wall)" }, S.sky);
  const far = S.layer(.25), mid = S.layer(.55), world = S.layer(1);
  // far: big windows onto a night skyline (moon, lit windows)
  for (let x = -60, i = 0; x < W * .25 + 900; x += 260, i++) {
    far.insertAdjacentHTML("beforeend", `<rect x="${x}" y="40" width="200" height="210" rx="6" fill="url(#bl-sky)" stroke="#120f22" stroke-width="10"/>
      ${i % 3 === 0 ? `<circle cx="${x + 150}" cy="80" r="16" fill="#fff6d8" opacity=".9"/>` : ""}
      ${[0, 1, 2, 3, 4].map(b => { const bw = 30 + (i + b) % 3 * 8, bh = 70 + ((i * 3 + b * 5) % 7) * 14, bx = x + 4 + b * 40; return `<rect x="${bx}" y="${250 - bh}" width="${bw}" height="${bh}" fill="#0f1328"/>` + [...Array(6)].map((_, w) => ((i + b + w) % 3 ? `<rect x="${bx + 5 + (w % 2) * 12}" y="${256 - bh + 10 + Math.floor(w / 2) * 16}" width="6" height="7" fill="#ffd98a" opacity=".75"/>` : "")).join(""); }).join("")}
      <path d="M${x + 100} 40 V250 M${x} 145 H${x + 200}" stroke="#120f22" stroke-width="6"/>`);
  }
  // mid: shelves, plants and a floor lamp
  for (let x = 40, i = 0; x < W * .55 + 900; x += 340, i++) {
    mid.insertAdjacentHTML("beforeend", `<rect x="${x}" y="262" width="110" height="6" fill="#4a3d6e"/><rect x="${x}" y="226" width="110" height="6" fill="#4a3d6e"/>
      ${[0, 1, 2, 3].map(b => `<rect x="${x + 8 + b * 12}" y="${206 + b % 2 * 4}" width="9" height="${20 - b % 2 * 4}" fill="${["#ff6b8b", "#5ec2ff", "#ffd23f", "#7bd88f"][(i + b) % 4]}" opacity=".6"/>`).join("")}
      <path d="M${x + 80} 262 q-10 -24 -4 -34 q8 12 4 34 q10 -22 18 -26 q0 16 -18 26" fill="#3c8d5a" opacity=".8"/><rect x="${x + 72}" y="248" width="20" height="14" fill="#7a4a26"/>
      <circle cx="${x + 220}" cy="150" r="70" fill="url(#bl-lamp)"/><path d="M${x + 220} 166 V300" stroke="#15121f" stroke-width="4"/><path d="M${x + 204} 166 L${x + 236} 166 L${x + 228} 140 L${x + 212} 140 Z" fill="#ffd98a" opacity=".85"/>`);
  }
  el("rect", { x: -400, y: G - 50, width: W + 800, height: 220, fill: "url(#bl-floor)" }, world);
  el("rect", { x: -400, y: G - 54, width: W + 800, height: 6, fill: "#15121f" }, world);
  for (let x = 0, i = 0; x < W; x += GAP, i++) el("ellipse", { cx: x + 220, cy: G + 8, rx: 150, ry: 16, fill: ["#6a3b7a", "#2f5f7a", "#7a3b4a"][i % 3], opacity: .55 }, world);

  /* ---------- screen content: each returns markup and a looping animation (panel coords 0..w, 0..h) ---------- */
  const CONTENT = {
    feed(w, h) {   // endless social feed
      const cards = [...Array(10)].map((_, i) => `<g transform="translate(6 ${6 + i * 40})"><rect width="${w - 12}" height="34" rx="5" fill="#fff"/><circle cx="10" cy="10" r="6" fill="${["#ff6b8b", "#5ec2ff", "#ffd23f", "#7bd88f"][i % 4]}"/><rect x="20" y="6" width="${w * .4}" height="4" rx="2" fill="#bbb"/><rect x="6" y="20" width="${w - 30}" height="4" rx="2" fill="#ddd"/><path d="M${w - 26} 26 q-3 -4 0 -6 q3 -2 3 1 q0 -3 3 -1 q3 2 0 6 l-3 3 Z" fill="#ff4f6d"/></g>`).join("");
      return { col: "#9fd0ff", svg: `<rect width="${w}" height="${h}" fill="#e9edf5"/><g class="bl-roll">${cards}</g>`, anim: (g) => gsap.fromTo(g.querySelector(".bl-roll"), { y: 0 }, { y: -160, duration: 2.2, ease: "power1.inOut", repeat: -1 }) };
    },
    show(w, h) {   // a streaming show: sunset hills, a wanderer, progress bar
      return { col: "#ffb070", svg: `<rect width="${w}" height="${h}" fill="#ff9a62"/><circle cx="${w * .7}" cy="${h * .45}" r="${h * .18}" fill="#ffe08a"/><path d="M0 ${h * .7} Q${w * .3} ${h * .5} ${w * .6} ${h * .68} T${w} ${h * .62} V${h} H0 Z" fill="#7a3b6a"/><path d="M0 ${h * .82} Q${w * .4} ${h * .7} ${w} ${h * .8} V${h} H0 Z" fill="#4a2350"/>
        <g class="bl-walker"><circle cx="0" cy="${h * .6}" r="3" fill="#1a1030"/><rect x="-2.5" y="${h * .63}" width="5" height="9" rx="2" fill="#1a1030"/></g><rect x="6" y="${h - 7}" width="${w - 12}" height="3" rx="1.5" fill="#fff" opacity=".4"/><rect class="bl-prog" x="6" y="${h - 7}" width="0" height="3" rx="1.5" fill="#a98bff"/>`,
        anim: (g) => gsap.timeline({ repeat: -1 }).fromTo(g.querySelector(".bl-walker"), { x: w * .15 }, { x: w * .85, duration: 3.5, ease: "none" }).fromTo(g.querySelector(".bl-prog"), { attr: { width: 0 } }, { attr: { width: w - 12 }, duration: 3.5, ease: "none" }, 0) };
    },
    film(w, h) {   // cinema: a rocket crossing a starry sky, letterboxed
      const stars = [...Array(16)].map((_, i) => `<circle cx="${(i * 47) % w}" cy="${h * .15 + (i * 29) % (h * .6)}" r="1.2" fill="#fff"/>`).join("");
      return { col: "#a8b8ff", svg: `<rect width="${w}" height="${h}" fill="#1a2350"/>${stars}<circle cx="${w * .2}" cy="${h * .38}" r="${h * .14}" fill="#e8d6ff"/><path d="M0 ${h * .8} Q${w * .5} ${h * .6} ${w} ${h * .8} V${h} H0 Z" fill="#0f1530"/>
        <g class="bl-rocket"><path d="M0 -5 L14 0 L0 5 Z" fill="#ff6b6b"/><rect x="-10" y="-4" width="12" height="8" rx="3" fill="#e6e6f0"/><path d="M-10 0 L-20 -3 L-18 0 L-20 3 Z" fill="#ffb347"/></g>
        <rect width="${w}" height="${h * .1}" fill="#000"/><rect y="${h * .9}" width="${w}" height="${h * .1}" fill="#000"/>`,
        anim: (g) => gsap.fromTo(g.querySelector(".bl-rocket"), { x: -20, y: h * .7, rotation: -18 }, { x: w + 20, y: h * .3, rotation: -18, duration: 3, ease: "sine.inOut", repeat: -1 }) };
    },
    game(w, h) {   // a side-scrolling platformer: a little square hero hops blocks and grabs coins
      return { col: "#7bd3ff", svg: `<rect width="${w}" height="${h}" fill="#6cc8ff"/><circle cx="${w * .15}" cy="${h * .2}" r="6" fill="#fff" opacity=".8"/><circle cx="${w * .22}" cy="${h * .22}" r="8" fill="#fff" opacity=".8"/>
        <g class="bl-world">${[...Array(12)].map((_, i) => `<rect x="${i * 30}" y="${h * .78}" width="30" height="${h * .22}" fill="#4caf50" stroke="#2e7d32"/>${i % 3 === 1 ? `<rect x="${i * 30 + 6}" y="${h * .62}" width="16" height="16" fill="#c97a3a" stroke="#7a4a20"/><circle cx="${i * 30 + 14}" cy="${h * .45}" r="4" fill="#ffd23f" stroke="#c99a00"/>` : ""}`).join("")}</g>
        <rect class="bl-hero" x="${w * .3}" y="${h * .66}" width="10" height="10" rx="2" fill="#ff5d8f" stroke="#7a1a3a"/><text class="bl-score" x="${w - 6}" y="10" text-anchor="end" font-size="8" fill="#fff">0</text>`,
        anim: (g) => { const s = g.querySelector(".bl-score"), sc = { v: 0 }; return gsap.timeline({ repeat: -1 }).fromTo(g.querySelector(".bl-world"), { x: 0 }, { x: -90, duration: 1.8, ease: "none" })
          .to(g.querySelector(".bl-hero"), { y: -h * .26, duration: .3, yoyo: true, repeat: 1, ease: "power1.out" }, .25).to(g.querySelector(".bl-hero"), { y: -h * .26, duration: .3, yoyo: true, repeat: 1, ease: "power1.out" }, 1.15)
          .to(sc, { v: "+=100", duration: 1.8, ease: "steps(2)", onUpdate: () => { s.textContent = Math.round(sc.v); } }, 0); } };
    },
    video(w, h) {  // a video player whose suggestions keep pulling him deeper (the rabbit hole)
      return { col: "#ff9f9f", svg: `<rect width="${w}" height="${h}" fill="#151518"/><rect x="4" y="4" width="${w * .66}" height="${h * .62}" fill="#2a2a32"/>
        <g class="bl-hole" transform="translate(${4 + w * .33} ${4 + h * .31})">${[1, .75, .52, .34, .2].map((s, i) => `<rect x="${-w * .3 * s}" y="${-h * .28 * s}" width="${w * .6 * s}" height="${h * .56 * s}" fill="none" stroke="${["#ff6b8b", "#ffd23f", "#5ec2ff", "#7bd88f", "#fff"][i]}" stroke-width="2" transform="rotate(${i * 12})"/>`).join("")}</g>
        <rect x="4" y="${h * .7}" width="${w * .66}" height="3" fill="#444"/><rect class="bl-prog" x="4" y="${h * .7}" width="0" height="3" fill="#ff4f4f"/>
        ${[0, 1, 2].map(i => `<rect x="${w * .72}" y="${4 + i * h * .3}" width="${w * .25}" height="${h * .24}" rx="2" fill="${["#5e60ce", "#3bceac", "#ff8c42"][i]}"/>`).join("")}<rect x="4" y="${h * .8}" width="${w * .5}" height="4" rx="2" fill="#555"/>`,
        anim: (g) => gsap.timeline({ repeat: -1 }).fromTo(g.querySelector(".bl-hole"), { rotation: 0, scale: 1 }, { rotation: 90, scale: 1.6, duration: 2.4, ease: "none" })
          .fromTo(g.querySelector(".bl-prog"), { attr: { width: 0 } }, { attr: { width: w * .66 } , duration: 2.4, ease: "none" }, 0) };
    },
    watch(w, h) {  // activity rings fill up, a notification pings
      const r = [w * .36, w * .27, w * .18], c = ["#ff4f6d", "#7bd88f", "#5ec2ff"];
      return { col: "#ff9fb0", svg: `<rect width="${w}" height="${h}" rx="${w * .22}" fill="#0b0b10"/>${r.map((rr, i) => `<circle cx="${w / 2}" cy="${h / 2}" r="${rr}" fill="none" stroke="${c[i]}" stroke-opacity=".25" stroke-width="6"/><circle class="bl-ring" cx="${w / 2}" cy="${h / 2}" r="${rr}" fill="none" stroke="${c[i]}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${2 * Math.PI * rr}" stroke-dashoffset="${2 * Math.PI * rr}" transform="rotate(-90 ${w / 2} ${h / 2})"/>`).join("")}
        <g class="bl-ping" opacity="0"><rect x="${w * .12}" y="${h * .06}" width="${w * .76}" height="${h * .2}" rx="5" fill="#2a2a36"/><circle cx="${w * .22}" cy="${h * .16}" r="4" fill="#ffd23f"/><rect x="${w * .32}" y="${h * .13}" width="${w * .45}" height="4" rx="2" fill="#bbb"/></g>`,
        anim: (g) => gsap.timeline({ repeat: -1, repeatDelay: .4 }).fromTo(g.querySelectorAll(".bl-ring"), { attr: { "stroke-dashoffset": (i) => 2 * Math.PI * r[i] } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.6, stagger: .2, ease: "power2.inOut" })
          .fromTo(g.querySelector(".bl-ping"), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: .3, yoyo: true, repeat: 1, repeatDelay: .6 }) };
    },
    lcd(w, h) {    // a green-screen handheld: a pixel runner hops pixel cacti
      const ink = "#0f380f";
      return { col: "#b8d86a", svg: `<rect width="${w}" height="${h}" fill="#9bbc0f"/><rect y="${h * .78}" width="${w}" height="2" fill="${ink}"/>
        <g class="bl-cacti">${[0, 1, 2, 3].map(i => `<rect x="${w + i * w * .55}" y="${h * .6}" width="5" height="${h * .18}" fill="${ink}"/><rect x="${w + i * w * .55 - 4}" y="${h * .66}" width="4" height="3" fill="${ink}"/>`).join("")}</g>
        <g class="bl-runner"><rect x="${w * .18}" y="${h * .58}" width="9" height="9" fill="${ink}"/><rect x="${w * .18 + 6}" y="${h * .6}" width="2" height="2" fill="#9bbc0f"/><rect x="${w * .18 + 1}" y="${h * .58 + 9}" width="3" height="4" fill="${ink}"/><rect x="${w * .18 + 5}" y="${h * .58 + 9}" width="3" height="4" fill="${ink}"/></g>`,
        anim: (g) => gsap.timeline({ repeat: -1 }).fromTo(g.querySelector(".bl-cacti"), { x: 0 }, { x: -w * 1.65, duration: 3, ease: "none" })
          .to(g.querySelector(".bl-runner"), { y: -h * .3, duration: .25, yoyo: true, repeat: 1, ease: "power1.out" }, .45).to(g.querySelector(".bl-runner"), { y: -h * .3, duration: .25, yoyo: true, repeat: 1, ease: "power1.out" }, 1.45).to(g.querySelector(".bl-runner"), { y: -h * .3, duration: .25, yoyo: true, repeat: 1, ease: "power1.out" }, 2.45) };
    },
    chart(w, h) {  // monitor 1: bars growing
      return { col: "#9fe3c0", svg: `<rect width="${w}" height="${h}" fill="#101820"/>${[0, 1, 2, 3, 4].map(i => `<rect class="bl-bar" x="${6 + i * (w - 12) / 5}" y="${h - 6}" width="${(w - 12) / 5 - 4}" height="0" fill="${["#3bceac", "#5ec2ff", "#ffd23f", "#ff6b8b", "#a98bff"][i]}"/>`).join("")}`,
        anim: (g) => gsap.fromTo(g.querySelectorAll(".bl-bar"), { attr: { y: h - 6, height: 0 } }, { attr: { y: (i) => h * (.2 + (i * 37 % 40) / 100), height: (i) => h - 6 - h * (.2 + (i * 37 % 40) / 100) }, duration: .8, stagger: .1, ease: "back.out(1.6)", repeat: -1, yoyo: true, repeatDelay: .6 }) };
    },
    code(w, h) {   // monitor 2: scrolling code
      return { col: "#a8c8ff", svg: `<rect width="${w}" height="${h}" fill="#1b1e2b"/><g class="bl-roll">${[...Array(18)].map((_, i) => `<rect x="${6 + (i % 4) * 6}" y="${6 + i * 7}" width="${10 + (i * 13) % (w - 30)}" height="3" rx="1.5" fill="${["#ff79c6", "#8be9fd", "#50fa7b", "#f1fa8c"][i % 4]}"/>`).join("")}</g>`,
        anim: (g) => gsap.fromTo(g.querySelector(".bl-roll"), { y: 0 }, { y: -70, duration: 2.5, ease: "none", repeat: -1 }) };
    },
    sheet(w, h) {  // monitor 3: a spreadsheet with a roving highlight
      return { col: "#bfe8c8", svg: `<rect width="${w}" height="${h}" fill="#f4f7f4"/>${[...Array(5)].map((_, r) => [...Array(4)].map((_, c) => `<rect x="${3 + c * (w - 6) / 4}" y="${3 + r * (h - 6) / 5}" width="${(w - 6) / 4}" height="${(h - 6) / 5}" fill="none" stroke="#c9d6c9"/>`).join("")).join("")}<rect class="bl-cell" x="3" y="3" width="${(w - 6) / 4}" height="${(h - 6) / 5}" fill="#7bd88f" opacity=".6"/>`,
        anim: (g) => gsap.to(g.querySelector(".bl-cell"), { keyframes: [{ x: (w - 6) / 4 }, { y: (h - 6) / 5 }, { x: (w - 6) / 2 }, { y: (h - 6) * .6 }, { x: 0, y: 0 }], duration: 2.5, ease: "steps(1)", repeat: -1 }) };
    },
    space(w, h) {  // VR: warp-speed stars and a ringed planet
      const stars = [...Array(18)].map((_, i) => { const a = i * 2.4, d = 6 + (i * 7) % 20; return `<path class="bl-star" d="M${w / 2 + Math.cos(a) * d} ${h / 2 + Math.sin(a) * d} l${Math.cos(a) * 6} ${Math.sin(a) * 6}" stroke="#fff" stroke-width="1.5"/>`; }).join("");
      return { col: "#c6a8ff", svg: `<rect width="${w}" height="${h}" fill="#120a2e"/><g class="bl-stars" transform-origin="${w / 2} ${h / 2}">${stars}</g><circle cx="${w * .72}" cy="${h * .35}" r="${h * .14}" fill="#ff8c42"/><ellipse cx="${w * .72}" cy="${h * .35}" rx="${h * .26}" ry="${h * .06}" fill="none" stroke="#ffd23f" stroke-width="2"/>`,
        anim: (g) => gsap.fromTo(g.querySelector(".bl-stars"), { scale: .6, opacity: 1 }, { scale: 2.4, opacity: .2, duration: .9, ease: "power1.in", repeat: -1, svgOrigin: `${w / 2} ${h / 2}` }) };
    },
  };
  const KIND = { scroll: "feed", binge: "show", cinema: "film", games: "game", video: "video", watch: "watch", handheld: "lcd", vr: "space", marathon: "film" };

  // A screen: clipped content + overlays (buffering, battery, still watching, game over, error, the end)
  let pn = 0;
  function panel(parent, x, y, w, h, kind, round) {
    const id = `bl-clip-${pn++}`, C = CONTENT[kind](w, h), g = el("g", { transform: `translate(${x} ${y})` }, parent);
    g.innerHTML = `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${round ? w * .22 : 3}"/></clipPath>
      <g clip-path="url(#${id})"><g class="bl-on" opacity="0">${C.svg}</g><rect class="bl-off" width="${w}" height="${h}" fill="#07070c"/><path d="M${w * .08} ${h * .1} L${w * .4} ${h * .1}" stroke="#fff" stroke-opacity=".12" stroke-width="3"/><g class="bl-ov"></g></g>`;
    const on = g.querySelector(".bl-on"), off = g.querySelector(".bl-off"), ov = g.querySelector(".bl-ov");
    let loop = null;
    const P = {
      g, w, h, col: C.col,
      play() { off.setAttribute("opacity", 0); on.setAttribute("opacity", 1); ov.innerHTML = ""; if (!loop && !REDUCED_MOTION) loop = C.anim(on); if (loop) loop.play(); },
      pause() { if (loop) loop.pause(); },
      stop() { if (loop) { loop.kill(); loop = null; } },
      black() { P.stop(); on.setAttribute("opacity", 0); off.setAttribute("opacity", 1); },
      overlay(type) {
        const cx = w / 2, cy = h / 2, f = Math.min(w, h) / 70;
        const O = {
          buffer: `<rect width="${w}" height="${h}" fill="#000" opacity=".55"/><g class="bl-spin" transform="translate(${cx} ${cy})">${[...Array(8)].map((_, i) => `<circle cx="${Math.cos(i * Math.PI / 4) * 10 * f}" cy="${Math.sin(i * Math.PI / 4) * 10 * f}" r="${2.4 * f}" fill="#fff" opacity="${.2 + i * .1}"/>`).join("")}</g>`,
          battery: `<rect width="${w}" height="${h}" fill="#000" opacity=".8"/><g class="bl-batt" transform="translate(${cx} ${cy}) scale(${f})"><rect x="-14" y="-8" width="26" height="16" rx="3" fill="none" stroke="#fff" stroke-width="2.5"/><rect x="12" y="-4" width="4" height="8" rx="1" fill="#fff"/><rect x="-11" y="-5" width="4" height="10" fill="#ff4f4f"/></g>`,
          still: `<rect width="${w}" height="${h}" fill="#000" opacity=".6"/><g transform="translate(${cx} ${cy}) scale(${f})"><rect x="-30" y="-14" width="60" height="28" rx="4" fill="#2a2a36" stroke="#fff" stroke-width="1"/><text class="bl-ovt" x="0" y="-5" text-anchor="middle" dominant-baseline="central">Still watching?</text><rect x="-24" y="3" width="21" height="7" rx="2" fill="#a98bff"/><rect x="3" y="3" width="21" height="7" rx="2" fill="#555"/></g>`,
          over: `<rect width="${w}" height="${h}" fill="#000" opacity=".7"/><text class="bl-ovt bl-big" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="#ff4f4f" transform="translate(${cx} ${cy}) scale(${f}) translate(${-cx} ${-cy})">GAME OVER</text>`,
          error: `<rect width="${w}" height="${h}" fill="#c0262d"/><text class="bl-ovt bl-big" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="#fff" transform="translate(${cx} ${cy}) scale(${f}) translate(${-cx} ${-cy})">ERROR ✕</text>`,
          end: `<rect width="${w}" height="${h}" fill="#000"/><text class="bl-ovt bl-big" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="#fff" transform="translate(${cx} ${cy}) scale(${f * 1.4}) translate(${-cx} ${-cy})">THE END</text>`,
        };
        ov.innerHTML = O[type] || "";
        const sp = ov.querySelector(".bl-spin"); if (sp && !REDUCED_MOTION) gsap.to(sp, { rotation: 360, svgOrigin: "0 0", duration: 1, ease: "steps(8)", repeat: -1 });
        const bt = ov.querySelector(".bl-batt"); if (bt) gsap.fromTo(bt, { opacity: 1 }, { opacity: .2, duration: .25, yoyo: true, repeat: 5 });
      },
    };
    return P;
  }

  /* ---------- stations ---------- */
  const scr = {}, glows = {}, signs = [], fronts = [];
  const front = el("g", {});        // furniture in front of Blake (couch, cinema seat); added after him
  sel.forEach((k, j) => {
    const x = xs[j], g = el("g", {}, world), lab = stations[j].l, w = Math.max(100, lab.length * 7.6 + 30);
    // a neon sign
    g.insertAdjacentHTML("beforeend", `<path d="M${x + 40 - w / 2 + 12} -20 V${G - 226} M${x + 40 + w / 2 - 12} -20 V${G - 226}" stroke="#111" stroke-width="1.5"/>
      <rect x="${x + 40 - w / 2}" y="${G - 228}" width="${w}" height="28" rx="14" fill="#130f24" stroke="#ff5dbb" stroke-width="2.5"/>
      <text class="bl-sign" x="${x + 40}" y="${G - 214}" text-anchor="middle" dominant-baseline="central">${esc(lab)}</text>
      <g class="bl-tick" opacity="0"><circle cx="${x + 40 + w / 2}" cy="${G - 228}" r="11" fill="#2fbf71" stroke="#fff" stroke-width="2.5"/><path d="M${x + 35 + w / 2} ${G - 228} l4 4 l7 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
    const glow = el("ellipse", { cx: x + 30, cy: G - 120, rx: 110, ry: 90, fill: "url(#bl-glow)", opacity: 0 }, g); glows[j] = glow;
    let p;
    if (k === "binge" || k === "games") {           // TV on a low cabinet
      g.insertAdjacentHTML("beforeend", `<rect x="${x + 50}" y="${G - 42}" width="100" height="42" rx="3" fill="#3a2f55" stroke="#15121f" stroke-width="2"/><path d="M${x + 100} ${G - 40} V${G - 2}" stroke="#15121f" stroke-width="2"/>
        <rect x="${x + 32}" y="${G - 132}" width="136" height="86" rx="5" fill="#15121f"/><rect x="${x + 94}" y="${G - 47}" width="12" height="6" fill="#15121f"/>`);
      if (k === "games") g.insertAdjacentHTML("beforeend", `<rect x="${x + 112}" y="${G - 30}" width="30" height="10" rx="2" fill="#e9e9f2" stroke="#15121f"/><circle cx="${x + 136}" cy="${G - 25}" r="2" fill="#5ec2ff"/>`);
      p = panel(g, x + 37, G - 127, 126, 76, KIND[k]);
    } else if (k === "cinema") {                    // big screen, red curtains, a projector beam
      g.insertAdjacentHTML("beforeend", `<path d="M${x - 40} ${G - 80} L${x + 30} ${G - 180} L${x + 30} ${G - 100} Z" fill="url(#bl-beam)"/>
        <rect x="${x + 22}" y="${G - 192}" width="180" height="102" fill="#0a0a10"/><path d="M${x + 8} ${G - 198} Q${x + 30} ${G - 140} ${x + 14} ${G - 70} L${x + 2} ${G - 70} L${x + 2} ${G - 198} Z M${x + 216} ${G - 198} Q${x + 194} ${G - 140} ${x + 210} ${G - 70} L${x + 222} ${G - 70} L${x + 222} ${G - 198} Z" fill="#b0233a"/>`);
      p = panel(g, x + 28, G - 186, 168, 90, KIND[k]);
    } else if (k === "video") {                     // desk with a monitor
      g.insertAdjacentHTML("beforeend", `<rect x="${x + 44}" y="${G - 58}" width="110" height="8" rx="2" fill="#5a4a7a"/><path d="M${x + 52} ${G - 50} V${G} M${x + 146} ${G - 50} V${G}" stroke="#2a2340" stroke-width="5"/>
        <rect x="${x + 44}" y="${G - 140}" width="110" height="70" rx="4" fill="#15121f"/><rect x="${x + 94}" y="${G - 70}" width="10" height="12" fill="#15121f"/>`);
      p = panel(g, x + 48, G - 136, 102, 62, KIND[k]);
    } else if (k === "monitors") {                  // desk with three monitors
      g.insertAdjacentHTML("beforeend", `<rect x="${x + 30}" y="${G - 58}" width="170" height="8" rx="2" fill="#5a4a7a"/><path d="M${x + 38} ${G - 50} V${G} M${x + 192} ${G - 50} V${G}" stroke="#2a2340" stroke-width="5"/>
        ${[[x + 34, G - 118], [x + 84, G - 132], [x + 134, G - 118]].map(([mx, my]) => `<rect x="${mx}" y="${my}" width="62" height="42" rx="3" fill="#15121f"/><rect x="${mx + 27}" y="${my + 42}" width="8" height="${G - 58 - my - 42}" fill="#15121f"/>`).join("")}`);
      p = [panel(g, x + 37, G - 115, 56, 36, "chart"), panel(g, x + 87, G - 129, 56, 36, "code"), panel(g, x + 137, G - 115, 56, 36, "sheet")];
    } else if (k === "marathon") {                  // home theatre: projector screen, popcorn
      g.insertAdjacentHTML("beforeend", `<path d="M${x + 22} ${G - 200} H${x + 222}" stroke="#ddd" stroke-width="5" stroke-linecap="round"/><rect x="${x + 28}" y="${G - 196}" width="188" height="106" fill="#f4f4f4"/>
        <path d="M${x - 50} ${G - 60} L${x + 30} ${G - 186} L${x + 30} ${G - 98} Z" fill="url(#bl-beam)"/>`);
      p = panel(g, x + 32, G - 192, 180, 98, KIND[k]);
    } else {                                        // handheld: a pop-out zoom panel beside him
      const pw = k === "scroll" ? 58 : k === "watch" ? 70 : 104, ph = k === "scroll" ? 96 : k === "watch" ? 70 : 66;
      const pg = el("g", { class: "bl-pop", opacity: 0 }, g);
      pg.insertAdjacentHTML("beforeend", `<path d="M${x + 22} ${G - 80} L${x + 76} ${G - 104}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>
        <rect x="${x + 74}" y="${G - 92 - ph}" width="${pw + 12}" height="${ph + 12}" rx="${k === "watch" ? 22 : 10}" fill="${k === "handheld" ? "#c8c4b8" : "#111"}" stroke="#fff" stroke-width="2.5"/>`);
      p = panel(pg, x + 80, G - 86 - ph, pw, ph, KIND[k], k === "watch");
      p.pop = pg;
    }
    if (SEAT[k]) {   // the seat back sits behind Blake, the front of it in front of him
      const c = SEAT[k] === "seat" ? "#b0233a" : "#5b6bd6", L = x - (SEAT[k] === "seat" ? 30 : 56), R = x + (SEAT[k] === "seat" ? 30 : 56);
      g.insertAdjacentHTML("beforeend", `<rect x="${L}" y="${G - 96}" width="${R - L}" height="60" rx="14" fill="${c}" stroke="#15121f" stroke-width="2.5"/>`);
      const f = el("g", {}, front);
      f.innerHTML = `<rect x="${L - 6}" y="${G - 44}" width="${R - L + 12}" height="40" rx="10" fill="${c}" stroke="#15121f" stroke-width="2.5"/><path d="M${L + 4} ${G - 38} H${R - 4}" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
        <rect x="${L - 14}" y="${G - 64}" width="18" height="60" rx="8" fill="${c}" stroke="#15121f" stroke-width="2.5"/><rect x="${R - 4}" y="${G - 64}" width="18" height="60" rx="8" fill="${c}" stroke="#15121f" stroke-width="2.5"/>
        <path d="M${L} ${G - 4} v6 M${R} ${G - 4} v6" stroke="#15121f" stroke-width="4"/>`;
      if (k === "marathon") f.insertAdjacentHTML("beforeend", `<g class="bl-pop-corn"><path d="M${R - 12} ${G - 64} L${R + 16} ${G - 64} L${R + 12} ${G - 36} L${R - 8} ${G - 36} Z" fill="#fff" stroke="#c0262d" stroke-width="2"/><path d="M${R - 6} ${G - 64} V${G - 36} M${R + 4} ${G - 64} V${G - 36}" stroke="#c0262d" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${R - 10 + i * 6}" cy="${G - 66 - (i % 2) * 3}" r="4" fill="#fff6d0" stroke="#e8c870"/>`).join("")}</g>`);
      fronts[j] = f;
    }
    scr[j] = p; signs.push(g);
  });

  /* ---------- Blake ---------- */
  const hero = S.actor(P); world.appendChild(hero.g); world.appendChild(front);
  S.fx = el("g", {}, world); S.ui = el("g", {}, world);
  const st = hero.pup.st, rsvg = hero.svg;
  const handR = rsvg.querySelector(".ch-prop"), handL = rsvg.querySelector(".ch-prop-l"), head = rsvg.querySelector(".ch-head");
  // held devices, drawn round the hand and kept level against the arm's rotation
  const DEV = {
    scroll: `<rect x="-12" y="-44" width="24" height="42" rx="5" fill="#15121f" stroke="#555" stroke-width="1.5"/><rect x="-9" y="-40" width="18" height="33" rx="2" fill="#9fd0ff"/>`,
    games: `<path d="M-26 -14 Q-30 6 -18 8 L-10 0 H10 L18 8 Q30 6 26 -14 Z" fill="#2a2a36" stroke="#111" stroke-width="2"/><circle cx="14" cy="-8" r="3" fill="#ff5d8f"/><circle cx="20" cy="-12" r="3" fill="#5ec2ff"/><path d="M-17 -10 h8 M-13 -14 v8" stroke="#888" stroke-width="3"/>`,
    handheld: `<rect x="-18" y="-46" width="36" height="52" rx="5" fill="#c8c4b8" stroke="#6a665c" stroke-width="2"/><rect x="-12" y="-40" width="24" height="18" fill="#9bbc0f"/><path d="M-11 -10 h8 M-7 -14 v8" stroke="#333" stroke-width="3"/><circle cx="8" cy="-8" r="3" fill="#8a1a4a"/><circle cx="13" cy="-13" r="3" fill="#8a1a4a"/>`,
  };
  const dev = { r: null, tilt: 0 };
  const holdDev = (k) => { handR.innerHTML = DEV[k] ? `<g class="bl-dev">${DEV[k]}</g>` : ""; dev.r = handR.querySelector(".bl-dev"); };
  const watch = el("g", { opacity: 0 }, handL);    // smartwatch on the left wrist (rides with the arm)
  watch.innerHTML = `<rect x="68" y="228" width="16" height="18" rx="4" fill="#15121f" stroke="#555"/><rect x="70.5" y="230.5" width="11" height="13" rx="2" fill="#ff9fb0"/>`;
  const vr = el("g", { opacity: 0 }, head);        // VR headset over his glasses
  vr.innerHTML = `<path d="M54 112 Q120 98 186 112" stroke="#2a2a36" stroke-width="8" fill="none"/><rect x="70" y="98" width="100" height="44" rx="16" fill="#f2f2f6" stroke="#2a2a36" stroke-width="3"/><rect x="78" y="106" width="84" height="22" rx="10" fill="#2a2a36"/><path d="M86 112 Q120 104 154 112" stroke="#a98bff" stroke-width="3" fill="none"/>`;
  const zzz = el("g", {}, S.fx);

  let follow = null, routine = null, drop = null, sweatT = null, at = 0, total = 0;
  S.addTicker(() => {
    if (dev.r) dev.r.setAttribute("transform", `rotate(${(-st.armR + dev.tilt).toFixed(2)} 165 254) translate(165 254)`);
    if (follow) { const tx = Math.max(0, Math.min(S.cam.maxX, S.frame(follow()))); S.cam.x += (tx - S.cam.x) * .04; }
  });
  hero.pos.x = xs[0] - 260; S.cam.x = 0; S.cam.zoom = 1.08;
  const T = (vars, dur, ease = "sine.inOut") => gsap.to(st, { ...vars, duration: dur, ease });
  const list = (p) => Array.isArray(p) ? p : [p];

  /* ---------- building blocks ---------- */
  const stopRoutine = () => { if (routine) { routine.kill(); routine = null; } if (sweatT) { sweatT.kill(); sweatT = null; } if (drop) { drop.remove(); drop = null; } };
  const walkTo = (x) => {
    const dur = Math.min(1.6, Math.max(.6, Math.abs(x - hero.pos.x) / 300));
    return gsap.timeline().add(() => { follow = () => hero.pos.x + 60; }).add(hero.pup.walking(true), 0)
      .to(hero.pos, { x, duration: dur, ease: "sine.inOut" }, 0)
      .add(hero.pup.walking(false), dur - .15).add(() => { follow = null; }).add(S.camTo(S.frame(x + 60), .3, "sine.out"));
  };
  const tick = (j) => { const t = signs[j].querySelector(".bl-tick"); if (t) gsap.fromTo(t, { opacity: 0, scale: .2, svgOrigin: `${xs[j] + 40} ${G - 214}` }, { opacity: 1, scale: 1, duration: .5, ease: "back.out(3)" }); };
  const hours = (j) => {    // "+3h" floats up
    const t = el("text", { class: "bl-hrs", x: xs[j] + 140, y: G - 120, "text-anchor": "middle" }, S.fx); t.textContent = `+${HOURS[sel[j]]}h`;
    gsap.fromTo(t, { y: 0, opacity: 0, scale: .5, svgOrigin: `${xs[j] + 140} ${G - 120}` }, { y: -40, opacity: 1, scale: 1.2, duration: .7, ease: "back.out(2)" });
    gsap.to(t, { opacity: 0, duration: .3, delay: 1.1, onComplete: () => t.remove() });
  };
  const glowOn = (j, on) => gsap.to(glows[j], { opacity: on ? 1 : 0, duration: .4 });
  // settle in: sit, pick up / put on the device, switch the screen on
  const settleIn = (j) => {
    const k = sel[j], tl = gsap.timeline().add(() => hero.pup.face("focused"));
    if (SEAT[k]) tl.to(hero.pos, { y: G + 10, duration: .3, ease: "power2.in" }).to(st, { sy: .94, sx: 1.04, duration: .1, yoyo: true, repeat: 1 });
    if (k === "scroll") tl.add(() => holdDev("scroll")).add(T({ armR: 40 }, .3, "back.out(1.6)"));
    if (k === "games") tl.add(() => holdDev("games")).add(T({ armR: 50, armL: -40 }, .3, "back.out(1.6)"));
    if (k === "handheld") tl.add(() => holdDev("handheld")).add(T({ armR: 46, armL: -36 }, .3, "back.out(1.6)"));
    if (k === "watch") tl.add(() => watch.setAttribute("opacity", 1)).add(T({ armL: -70, headTilt: 8, look: -4 }, .35, "back.out(1.6)"));
    if (k === "vr") tl.add(() => vr.setAttribute("opacity", 1)).fromTo(vr, { y: -40 }, { y: 0, duration: .3, ease: "bounce.out" });
    const p = scr[j];
    if (p.pop) tl.to(p.pop, { opacity: 1, duration: .25 }).fromTo(p.pop, { scale: .4, svgOrigin: `${xs[j] + 30} ${G - 100}` }, { scale: 1, duration: .35, ease: "back.out(2)" }, "<");
    tl.add(() => { list(p).forEach(q => q.play()); glowOn(j, true); if (!HELD[k] && k !== "watch") gsap.to(st, { look: 6, headTilt: 4, duration: .3 }); });
    return tl;
  };
  // what he does while it plays
  const enjoy = (j) => {
    const k = sel[j], tl = gsap.timeline();
    if (k === "scroll") tl.to(st, { armR: 46, duration: .12, yoyo: true, repeat: 5 }).add(() => hero.pup.face("happy"), "<.4");
    else if (k === "games" || k === "handheld") tl.add(() => hero.pup.face("determined")).to(st, { armR: "+=6", armL: "-=6", duration: .07, yoyo: true, repeat: 9 }).to(st, { lean: -3, duration: .2, yoyo: true, repeat: 1 }, "<").add(() => hero.pup.face("happy"));
    else if (k === "monitors") tl.to(st, { keyframes: [{ look: -6, headTilt: -5 }, { look: 0, headTilt: 0 }, { look: 6, headTilt: 5 }, { look: 0, headTilt: 0 }], duration: 1.1, ease: "power2.inOut" }).add(() => hero.pup.face("happy"));
    else if (k === "vr") tl.add(() => hero.pup.face("surprised")).to(st, { armL: 100, armR: -100, duration: .25, yoyo: true, repeat: 3 }).to(st, { lean: 5, duration: .2, yoyo: true, repeat: 1 }, "<").add(() => hero.pup.face("happy"));
    else if (k === "watch") tl.to(st, { armL: -76, duration: .2, yoyo: true, repeat: 1 }).add(() => hero.pup.face("happy"));
    else tl.add(() => hero.pup.face("surprised")).to({}, { duration: .5 }).add(() => hero.pup.face("happy")).to(st, { sy: 1.03, duration: .15, yoyo: true, repeat: 1 });
    return tl.to({}, { duration: .35 });
  };
  // done: screen off, stand up, put the device away
  const wrapUp = (j, keepOn) => {
    const k = sel[j], p = scr[j], tl = gsap.timeline();
    tl.add(() => { if (!keepOn) list(p).forEach(q => q.pause()); glowOn(j, false); });
    if (p.pop) tl.to(p.pop, { opacity: 0, duration: .25 });
    if (k === "vr") tl.to(vr, { y: -30, opacity: 0, duration: .25 });
    if (k === "watch") tl.add(() => watch.setAttribute("opacity", 0), "+=.1");
    tl.add(T({ armL: 0, armR: 0, look: 0, headTilt: 0, lean: 0 }, .3), "<").add(() => holdDev(null));
    if (SEAT[k]) tl.to(hero.pos, { y: G, duration: .3, ease: "back.out(2)" }, "<");
    return tl;
  };
  const sleepZ = () => {
    zzz.innerHTML = "";
    return gsap.timeline().add(() => { for (let i = 0; i < 3; i++) { const t = el("text", { class: "bl-z", x: hero.pos.x + 30, y: G - 150 }, zzz); t.textContent = "z"; gsap.fromTo(t, { x: 0, y: 0, opacity: 0, scale: .6 }, { x: 20 + i * 8, y: -40 - i * 12, opacity: 1, scale: 1.2 + i * .3, duration: 1.2, delay: i * .35, ease: "sine.out" }); gsap.to(t, { opacity: 0, delay: 1.2 + i * .35, duration: .3 }); } });
  };
  const settle = (tl) => tl.add(() => {
    follow = null; hero.pup.walking(false); hero.pos.x = xs[at]; hero.pos.y = G;
    gsap.set(st, { lean: 0, jumpY: 0, sx: 1, sy: 1, armR: 0, armL: 0, headTilt: 0, headY: 0, look: 0, blink: 0 });
    holdDev(null); watch.setAttribute("opacity", 0); vr.setAttribute("opacity", 0); gsap.set(vr, { y: 0 });
  }).add(S.camTo(S.frame(xs[at] + 70), .35, "sine.out"));

  /* ---------- the scene interface ---------- */
  return {
    intro() {
      return S.run(gsap.timeline().add(walkTo(xs[0]), .3).add(() => { hero.pup.face("happy"); S.say(hero, "Let's go team!"); }));
    },
    think() { stopRoutine(); S.idle.then(() => this.ready()); },
    ready() {
      stopRoutine(); hero.pup.face("focused");
      if (!REDUCED_MOTION) routine = gsap.timeline({ repeat: -1, repeatDelay: 2.4, delay: 1 })     // eyes the screen, pushes his glasses up
        .to(st, { look: 6, headTilt: 5, duration: .35 }).to(st, { look: 0, headTilt: 0, duration: .35 }, "+=.7")
        .to(st, { armR: 150, duration: .3, ease: "power2.out" }).to(st, { headY: -2, duration: .1, yoyo: true, repeat: 1 }).to(st, { armR: 0, duration: .35 });
    },
    hurry() {
      hero.pup.face("worried");
      if (REDUCED_MOTION || drop) return;
      drop = el("path", { d: "M0 -8 Q6 0 0 4 Q-6 0 0 -8 Z", fill: "#8fd3ff", stroke: "#3d8fc4", "stroke-width": 1.2 }, S.fx);
      sweatT = gsap.fromTo(drop, { x: hero.pos.x - 32, y: G - 150, opacity: 1 }, { y: G - 124, opacity: 0, duration: .9, ease: "power1.in", repeat: -1, repeatDelay: .2 });
    },
    say(t) { S.say(hero, t); },
    advance(step) {
      stopRoutine();
      const j = step - 1, k = sel[j], last = j === sel.length - 1, x = xs[j];
      const tl = settle(gsap.timeline());
      total += HOURS[k];
      if (last) {
        // Movie marathon: the film plays, THE END, popcorn goes up like confetti, he leaps up.
        const corn = fronts[j] && fronts[j].querySelector(".bl-pop-corn");
        tl.add(settleIn(j)).add(T({ armR: 120 }, .3), "+=.2").to(st, { armR: 100, duration: .15, yoyo: true, repeat: 3 })
          .add(() => { hero.pup.face("surprised"); }, "+=.2")
          .add(() => { scr[j].overlay("end"); tick(j); hours(j); }, "+=.3")
          .add(() => { hero.pup.face("happy"); S.say(hero, "Screen-time legend! 🏆", 4); })
          .to(hero.pos, { y: G, duration: .25, ease: "power2.out" }).add(T({ armR: 0, look: 0, headTilt: 0 }, .2), "<")
          .add(() => { if (corn) gsap.to(corn, { y: -30, rotation: 20, svgOrigin: `${x + 56} ${G - 50}`, duration: .3, yoyo: true, repeat: 1 }); S.confetti(x + 60, G - 80, 70); })
          .add(hero.pup.cheer(2), "<").to(S.cam, { zoom: 1.16, duration: 1.2, ease: "power2.inOut" }, "<");
      } else {
        tl.add(settleIn(j)).add(enjoy(j)).add(() => { tick(j); hours(j); S.say(hero, `${stations[j].l} ✓`, 1.8); }, "-=.3")
          .add(wrapUp(j)).add(walkTo(xs[j + 1]), "+=.1").add(() => { at = j + 1; hero.pup.face("idle"); });
      }
      return S.run(tl);
    },
    retreat(s) {
      stopRoutine();
      total -= HOURS[sel[s]] || 0;
      const tl = settle(gsap.timeline()).add(S.knock(hero, "Battery died!"))
        .add(() => S.untick(signs[s].querySelector(".bl-tick")), "<")
        .add(S.turned(hero, walkTo(xs[s]))).add(() => { at = s; hero.pup.face("idle"); });
      return S.run(tl);
    },
    fail(timeout) {
      stopRoutine();
      const k = sel[at], x = xs[at], p = scr[at], tl = settle(gsap.timeline());
      const kind = timeout ? "buffer" : FAILS[k];
      let line;
      tl.add(settleIn(at)).to({}, { duration: .4 });
      if (kind === "buffer") {
        tl.add(() => { list(p).forEach(q => { q.pause(); q.overlay("buffer"); }); hero.pup.face("worried"); }).to(st, { headTilt: 6, duration: .3, yoyo: true, repeat: 3 });
        line = "Too slow… buffering!";
      } else if (kind === "battery") {
        tl.add(() => { p.pause(); p.overlay("battery"); hero.pup.face("surprised"); }).to(st, { armR: "+=8", duration: .08, yoyo: true, repeat: 5 }).add(() => { p.black(); glowOn(at, false); }, "+=.3");
        line = "Battery's dead!";
      } else if (kind === "asleep") {
        tl.add(() => { p.pause(); p.overlay("still"); }).to(st, { blink: 1, headTilt: 10, headY: 6, look: 0, duration: .6, ease: "power2.inOut" }).add(sleepZ(), "<.2")
          .to({}, { duration: 1 }).add(() => hero.pup.face("surprised")).to(st, { blink: 0, headTilt: 0, headY: 0, duration: .12 });
        line = "Dozed off!";
      } else if (kind === "gameover") {
        tl.add(() => { p.pause(); p.overlay("over"); hero.pup.face("surprised"); }).to(st, { armR: 0, armL: 0, duration: .3 }).add(() => holdDev(null));
        line = "Noooo! Game over!";
      } else if (kind === "crash") {
        tl.add(() => { p.forEach(q => { q.pause(); q.overlay("error"); }); S.puff(x + 115, G - 110, "#ffd23f", 8, 40); S.shake(4); hero.pup.face("surprised"); });
        line = "It crashed!";
      } else {   // power cut at the marathon: every light in the room goes out
        const dark = el("rect", { x: x - 300, y: -100, width: 800, height: 600, fill: "#05040c", opacity: 0 }, S.fx);
        tl.add(() => { p.black(); glowOn(at, false); hero.pup.face("surprised"); }).to(dark, { opacity: .6, duration: .15 }).to(dark, { opacity: .45, duration: .4 });
        line = "Power cut?!";
      }
      tl.add(() => S.say(hero, line, 3.4))
        .add(T({ armL: 0, armR: 0, lean: 0, look: 0 }, .25), "<").add(hero.pup.slump(), "<").add(hero.pup.pose("shrug", .4, "back.out(2)"), "+=.5").add(hero.pup.pose("slump", .5), "+=.6");
      return S.run(tl);
    },
    destroy() { stopRoutine(); Object.values(scr).forEach(p => list(p).forEach(q => q.stop())); S.destroy(); },
  };
};

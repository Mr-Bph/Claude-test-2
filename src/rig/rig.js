/* =====================================================================
   RIG: draws a teammate from their config (characters/people.js) as layered SVG.
   Every moving part is its own group with a data-pivot, so rig/puppet.js can pose it:
     .ch-root > .ch-shadow, .ch-hairback, .ch-legs(.ch-leg-l/.ch-leg-r), .ch-torso,
                .ch-arms(.ch-arm-l/.ch-arm-r + .ch-prop), .ch-head(ears, face, hair, accessories)
   Finishes: "flat" (outlined), "soft", "toy" (the chosen look: volume, highlights, soft shadow).
   ===================================================================== */
const Rig = (() => {
/* =====================================================================
   RIG: shared body + swappable parts, each on its own group.
   ===================================================================== */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const light = (c, t) => mix(c, "#ffffff", t), dark = (c, t) => mix(c, "#1a1020", t);

/* Parts library: each returns SVG for one layer. X = drawing context (fill, outline, finish). */
const PARTS = {
  hairBack: {
    curlyLong: (P, X) => { const c = P.hair.color; let s = `<path d="M40 122 Q24 40 120 28 Q216 40 200 122 Q214 192 190 238 L50 238 Q26 192 40 122 Z" fill="${X.fill("hairB", dark(c, .08), 50, 20)}" ${X.OUT}/>`;
      [[38,130],[32,160],[36,192],[46,222],[202,130],[208,160],[204,192],[194,222],[70,236],[100,240],[140,240],[170,236]].forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="${15 + (i % 3) * 2}" fill="${X.fill("hc" + i, dark(c, .05), 40, 30)}" ${X.OUT}/>`);
      return s; },
    bun: (P, X) => `<circle cx="120" cy="30" r="24" fill="${X.fill("bun", P.hair.color, 40, 30)}" ${X.OUT}/><path d="M100 40 Q120 30 140 40" stroke="${light(P.hair.color, .18)}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },
  hairFront: {
    swept: (P, X) => { const c = P.hair.color; return `<path d="M53 116 Q44 54 98 38 Q140 26 172 46 Q194 64 187 116 Q184 92 168 80 Q150 70 132 72 Q130 64 118 64 Q96 64 80 74 Q62 86 53 116 Z" fill="${X.fill("hair", c, 40, 18)}" ${X.OUT}/>
      <path d="M82 54 Q110 18 152 30 Q174 38 182 60 Q152 42 122 46 Q98 48 82 54 Z" fill="${X.fill("tuft", light(c, .06), 40, 20)}" ${X.OUT}/>${X.sheen("M96 44 Q118 32 146 38")}`; },
    crop: (P, X) => { const c = P.hair.color; return `<path d="M54 112 Q48 46 120 38 Q192 46 186 112 Q182 82 166 72 Q146 62 120 64 Q94 62 74 72 Q58 82 54 112 Z" fill="${X.fill("hair", c, 40, 18)}" ${X.OUT}/>
      <path d="M76 70 Q120 54 164 70" stroke="${light(c, .14)}" stroke-width="2.5" fill="none" opacity=".6"/>${X.sheen("M92 48 Q120 40 150 46")}`; },
    quiff: (P, X) => { const c = P.hair.color; return `<path d="M53 114 Q46 46 110 34 Q170 30 186 72 Q190 92 187 114 Q182 86 164 76 Q140 68 116 70 Q92 68 76 78 Q60 90 53 114 Z" fill="${X.fill("hair", c, 40, 18)}" ${X.OUT}/>
      <path d="M66 60 Q96 16 152 26 Q180 34 186 62 Q152 40 118 44 Q88 46 66 60 Z" fill="${X.fill("tuft", light(c, .08), 40, 20)}" ${X.OUT}/>${X.sheen("M92 34 Q124 22 160 34")}`; },
    curly: (P, X) => { const c = P.hair.color; let s = `<path d="M48 122 Q42 48 120 36 Q198 48 192 122 Q184 84 160 72 Q140 62 120 68 Q100 62 80 72 Q56 84 48 122 Z" fill="${X.fill("hair", c, 40, 18)}" ${X.OUT}/>`;
      [[56,92],[66,68],[86,52],[108,44],[132,44],[154,52],[174,68],[184,92]].forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="${12 + (i % 2) * 2}" fill="${X.fill("cf" + i, light(c, .04), 38, 30)}" ${X.OUT}/>`);
      return s + X.sheen("M96 44 Q118 38 142 44"); },
    bun: (P, X) => { const c = P.hair.color; return `<path d="M54 110 Q50 46 120 42 Q190 46 186 110 Q180 76 150 66 Q120 60 90 66 Q60 76 54 110 Z" fill="${X.fill("hair", c, 40, 18)}" ${X.OUT}/>
      <path d="M120 44 L118 64" stroke="${light(c, .2)}" stroke-width="2.5"/>${X.sheen("M84 54 Q100 46 114 46")}${X.sheen("M126 46 Q142 46 156 54")}`; },
    bald: (P, X) => X.toy ? `<ellipse cx="104" cy="58" rx="26" ry="11" fill="#fff" opacity=".35" filter="url(#${X.gid("blur")})" transform="rotate(-14 104 58)"/>` : `<path d="M84 60 Q104 48 128 52" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    capBack: (P, X) => { const c = P.hair.cap, h = P.hair.color; return `<path d="M54 112 L54 92 L66 90 L66 112 Z M186 112 L186 92 L174 90 L174 112 Z" fill="${h}"/>
      <path d="M50 98 Q46 30 120 28 Q194 30 190 98 Q160 86 120 86 Q80 86 50 98 Z" fill="${X.fill("cap", c, 38, 22)}" ${X.OUT}/>
      <path d="M50 94 Q120 76 190 94 L190 102 Q120 86 50 102 Z" fill="${dark(c, .25)}"/>
      <path d="M102 96 Q120 70 138 96 Z" fill="${h}"/><path d="M104 92 L136 92" stroke="${dark(c, .4)}" stroke-width="3"/>
      <circle cx="120" cy="30" r="5" fill="${dark(c, .2)}"/><path d="M120 34 L120 86 M86 40 L96 88 M154 40 L144 88" stroke="${dark(c, .18)}" stroke-width="1.6" opacity=".7"/>${X.sheen("M80 44 Q100 36 118 36")}`; },
  },
  beard: {
    full: (P, X) => { const c = P.beard.color; return `<path d="M55 114 Q55 170 98 184 Q120 191 142 184 Q185 170 185 114 Q181 144 165 156 Q150 166 134 160 Q120 156 106 160 Q90 166 75 156 Q59 144 55 114 Z" fill="${X.fill("beard", c, 50, 30)}" ${X.OUT}/>
      <path d="M58 110 L66 110 L68 132 L60 128 Z M182 110 L174 110 L172 132 L180 128 Z" fill="${c}"/>
      <path d="M96 148 Q120 135 144 148 Q133 154 120 150 Q107 154 96 148 Z" fill="${X.fill("mo", dark(c, .08))}" ${X.OUT}/>`; },
    long: (P, X) => { const c = P.beard.color; return `<path d="M60 124 Q64 160 86 172 Q92 226 120 262 Q148 226 154 172 Q176 160 180 124 Q168 152 140 158 Q120 162 100 158 Q72 152 60 124 Z" fill="${X.fill("beard", c, 45, 25)}" ${X.OUT}/>
      <path d="M106 178 Q112 222 120 250 M134 178 Q128 222 120 250 M120 170 L120 244" stroke="${dark(c, .25)}" stroke-width="2.6" fill="none" opacity=".75"/>
      <path d="M94 148 Q120 133 146 148 Q134 156 120 151 Q106 156 94 148 Z" fill="${X.fill("mo", dark(c, .3))}" ${X.OUT}/>`; },
    stubbleMo: (P, X) => { const c = P.beard.color; return `<path d="M55 114 Q55 170 98 184 Q120 191 142 184 Q185 170 185 114 Q181 144 165 156 Q150 166 134 160 Q120 156 106 160 Q90 166 75 156 Q59 144 55 114 Z" fill="${c}" opacity=".32"/>
      <path d="M110 166 Q120 172 130 166 L128 176 Q120 179 112 176 Z" fill="${c}" opacity=".7"/>
      <path d="M96 148 Q120 136 144 148 Q133 153 120 150 Q107 153 96 148 Z" fill="${X.fill("mo", c)}" ${X.OUT}/>`; },
    mo: (P, X) => { const c = P.beard.color; return `<path d="M55 114 Q55 170 98 184 Q120 191 142 184 Q185 170 185 114 Q181 144 165 156 Q150 166 134 160 Q120 156 106 160 Q90 166 75 156 Q59 144 55 114 Z" fill="${c}" opacity=".14"/>
      <path d="M94 149 Q120 134 146 149 Q138 156 128 152 Q120 150 112 152 Q102 156 94 149 Z" fill="${X.fill("mo", c)}" ${X.OUT}/>`; },
  },
  glasses: {
    rect: (P, X) => { const g = P.glasses.color; return `<rect x="83" y="106" width="32" height="27" rx="9" fill="rgba(210,230,255,.18)" stroke="${g}" stroke-width="4.5"/><rect x="125" y="106" width="32" height="27" rx="9" fill="rgba(210,230,255,.18)" stroke="${g}" stroke-width="4.5"/>
      <path d="M115 116 Q120 112 125 116" fill="none" stroke="${g}" stroke-width="4"/><path d="M83 114 L60 110 M157 114 L180 110" stroke="${g}" stroke-width="4" stroke-linecap="round"/>${X.glint()}`; },
    round: (P, X) => { const g = P.glasses.color; return `<circle cx="100" cy="121" r="16.5" fill="rgba(230,220,255,.16)" stroke="${g}" stroke-width="3.6"/><circle cx="140" cy="121" r="16.5" fill="rgba(230,220,255,.16)" stroke="${g}" stroke-width="3.6"/>
      <path d="M116 118 Q120 114 124 118" fill="none" stroke="${g}" stroke-width="3.2"/><path d="M83.5 118 L60 112 M156.5 118 L180 112" stroke="${g}" stroke-width="3.2" stroke-linecap="round"/>${X.glint()}`; },
    thin: (P, X) => { const g = P.glasses.color; return `<rect x="84" y="108" width="31" height="24" rx="8" fill="rgba(210,230,255,.12)" stroke="${g}" stroke-width="2.8"/><rect x="125" y="108" width="31" height="24" rx="8" fill="rgba(210,230,255,.12)" stroke="${g}" stroke-width="2.8"/>
      <path d="M115 117 Q120 114 125 117 M84 115 L60 111 M156 115 L180 111" fill="none" stroke="${g}" stroke-width="2.6" stroke-linecap="round"/>${X.glint()}`; },
  },
  accessory: {
    headset: (P, X) => `<g class="ch-headset" data-pivot="120,30"><path d="M48 124 Q42 16 120 14 Q198 16 192 124" stroke="#2a2830" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="36" y="104" width="22" height="38" rx="10" fill="${X.fill("cupL", "#2c2a33")}" ${X.OUT}/><rect x="182" y="104" width="22" height="38" rx="10" fill="${X.fill("cupR", "#2c2a33")}" ${X.OUT}/>
      <path d="M48 140 Q54 172 92 170" stroke="#2c2a33" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="88" y="164" width="14" height="10" rx="5" fill="#2c2a33"/></g>`,
    headphones: (P, X) => `<g class="ch-headset" data-pivot="120,30"><path d="M44 118 Q38 10 120 8 Q202 10 196 118" stroke="#1e1d22" stroke-width="13" fill="none" stroke-linecap="round"/>
      <ellipse cx="44" cy="124" rx="17" ry="26" fill="${X.fill("cupL", "#26252b")}" ${X.OUT}/><ellipse cx="196" cy="124" rx="17" ry="26" fill="${X.fill("cupR", "#26252b")}" ${X.OUT}/>
      <ellipse cx="44" cy="124" rx="8" ry="15" fill="#3b3a42"/><ellipse cx="196" cy="124" rx="8" ry="15" fill="#3b3a42"/></g>`,
  },
  outfitDetail: {
    tee: (P) => `<path d="M104 190 Q120 202 136 190" fill="none" stroke="${dark(P.outfit.top, .35)}" stroke-width="3" stroke-linecap="round"/>`,
    trim: (P) => { const t = P.outfit.trim; return `<path d="M100 190 L120 222 L140 190" fill="none" stroke="${t}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M120 222 L120 272" stroke="${t}" stroke-width="6"/><path d="M82 262 L158 262" stroke="${t}" stroke-width="6" opacity=".9"/>`; },
    jumper: (P) => { const c = P.outfit.top; return `<path d="M100 190 Q120 206 140 190" fill="none" stroke="${dark(c, .2)}" stroke-width="7" stroke-linecap="round"/><path d="M82 258 Q120 266 158 258" stroke="${dark(c, .15)}" stroke-width="6" fill="none"/>
      ${[96, 108, 132, 144].map(x => `<path d="M${x} 212 L${x} 254" stroke="${dark(c, .08)}" stroke-width="2" opacity=".7"/>`).join("")}`; },
  },
};


/* Hand props. Drawn in the right arm's resting frame: the hand sits at (165,254). */
const PROPS = {
  // Golf club: angled so that at address (arm rotated +45°) the shaft hangs straight down to the ball.
  club: (X) => `<path d="M163 251 L213 301" stroke="#2b2b30" stroke-width="7" stroke-linecap="round"/><path d="M165 253 L180 268" stroke="#1d1d22" stroke-width="10" stroke-linecap="round"/>
    <g transform="translate(213 301) rotate(-45)"><rect x="-6" y="-5" width="22" height="10" rx="5" fill="${X.fill("clubhead", "#c9ccd4", 30, 20)}" stroke="#55575f" stroke-width="2"/></g>`,
};

function makeRig(P, finish, uid, opts = {}) {
  const defs = [], gid = (n) => `${uid}-${n}`;
  const flat = finish === "flat", toy = finish === "toy";
  const OUT = flat ? `stroke="#3b2a34" stroke-width="3.2" stroke-linejoin="round"` : "";
  const fill = (name, base, cx = 38, cy = 30) => {
    if (flat) return base;
    const hi = light(base, toy ? .32 : .16), lo = dark(base, toy ? .26 : .12);
    defs.push(`<radialGradient id="${gid(name)}" cx="${cx}%" cy="${cy}%" r="${toy ? 78 : 85}%"><stop offset="0" stop-color="${hi}"/><stop offset="${toy ? .45 : .55}" stop-color="${base}"/><stop offset="1" stop-color="${lo}"/></radialGradient>`);
    return `url(#${gid(name)})`;
  };
  if (!flat) defs.push(`<filter id="${gid("blur")}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${toy ? 3.2 : 4}"/></filter>`);
  const blur = flat ? "" : `filter="url(#${gid("blur")})"`;
  const X = { fill, OUT, flat, toy, gid,
    sheen: (d) => flat ? "" : `<path d="${d}" stroke="#fff" stroke-opacity="${toy ? .35 : .2}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    glint: () => flat ? "" : `<path d="M88 113 L94 109 M128 113 L134 109" stroke="#fff" stroke-opacity="${toy ? .8 : .5}" stroke-width="3" stroke-linecap="round"/>` };
  const skin = P.skin, top = P.outfit.top, o = [];

  o.push(`<ellipse class="ch-shadow" cx="120" cy="320" rx="58" ry="8" fill="rgba(60,30,20,${flat ? .18 : .22})" ${blur}/>`);
  if (P.hair.back) o.push(`<g class="ch-hairback" data-pivot="120,120">${PARTS.hairBack[P.hair.back](P, X)}</g>`);
  o.push(`<g class="ch-legs"><g class="ch-leg-l" data-pivot="107,266">
    <rect x="97" y="262" width="20" height="44" rx="9" fill="${fill("pantsL", P.outfit.pants, 30, 20)}" ${OUT}/>
    <path d="M88 316 Q88 300 104 300 L114 300 Q121 300 121 309 L121 318 L88 318 Z" fill="${fill("shoeL", P.outfit.shoes)}" ${OUT}/></g>
    <g class="ch-leg-r" data-pivot="133,266"><rect x="123" y="262" width="20" height="44" rx="9" fill="${fill("pantsR", P.outfit.pants, 30, 20)}" ${OUT}/>
    <path d="M152 316 Q152 300 136 300 L126 300 Q119 300 119 309 L119 318 L152 318 Z" fill="${fill("shoeR", P.outfit.shoes)}" ${OUT}/></g></g>`);
  o.push(`<g class="ch-torso"><rect x="108" y="172" width="24" height="26" rx="10" fill="${dark(skin, .12)}" ${OUT}/>
    <path d="M84 210 Q86 190 120 188 Q154 190 156 210 L161 262 Q161 274 120 274 Q79 274 79 262 Z" fill="${fill("top", top, 40, 18)}" ${OUT}/>
    ${PARTS.outfitDetail[P.outfit.style || "tee"](P)}
    ${toy ? `<path d="M92 214 Q96 200 110 196" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/>` : ""}
    ${flat ? "" : `<ellipse cx="120" cy="196" rx="34" ry="7" fill="rgba(30,10,20,.28)" ${blur}/>`}</g>`);
  const arm = (side) => {
    const s = side === "l" ? -1 : 1, sx = 120 + s * 32, ex = 120 + s * 42, hx = 120 + s * 45;
    const sleeve = P.outfit.style === "jumper" || P.outfit.style === "trim" ? 246 : 228; // long sleeves
    return `<g class="ch-arm ch-arm-${side}" data-pivot="${sx},206">
      <path d="M${sx} 204 L${120 + s * 39} 228" stroke="${top}" stroke-width="22" stroke-linecap="round"/>
      <path d="M${120 + s * 39} 228 L${ex} 246" stroke="${sleeve > 230 ? top : skin}" stroke-width="${sleeve > 230 ? 18 : 15}" stroke-linecap="round"/>
      <ellipse cx="${hx}" cy="254" rx="11.5" ry="12.5" fill="${fill("hand" + side, skin)}" ${OUT}/>
      <ellipse cx="${hx - s * 9}" cy="249" rx="5" ry="6.5" fill="${fill("thumb" + side, skin)}" ${OUT}/></g>`;
  };
  // Props (a golf club, a lead…) ride on the right hand so they follow every arm pose.
  const prop = opts.prop && PROPS[opts.prop] ? PROPS[opts.prop](X) : "";
  const armR = arm("r").replace(/<path d="M\d+ 204/, m => `<g class="ch-prop">${prop}</g>` + m);
  const armL = arm("l").replace(/<path d="M\d+ 204/, m => `<g class="ch-prop-l"></g>` + m);
  o.push(`<g class="ch-arms">${armL}${armR}</g>`);

  const h = [];
  h.push(`<g class="ch-ears"><ellipse cx="55" cy="122" rx="11" ry="15" fill="${fill("earL", skin)}" ${OUT}/><ellipse cx="185" cy="122" rx="11" ry="15" fill="${fill("earR", skin)}" ${OUT}/></g>`);
  h.push(`<path class="ch-headshape" d="M120 42 C171 42 189 80 187 116 C185 154 160 184 120 184 C80 184 55 154 53 116 C51 80 69 42 120 42 Z" fill="${fill("head", skin, 36, 26)}" ${OUT}/>`);
  if (toy && P.hair.front !== "bald") h.push(`<ellipse cx="92" cy="80" rx="20" ry="10" fill="#fff" opacity=".22" ${blur} transform="rotate(-22 92 80)"/>`);
  h.push(`<g class="ch-blush"><ellipse cx="86" cy="140" rx="11" ry="7" fill="#ff8a7a" opacity="${flat ? .25 : .3}" ${blur}/><ellipse cx="154" cy="140" rx="11" ry="7" fill="#ff8a7a" opacity="${flat ? .25 : .3}" ${blur}/></g>`);
  h.push(`<g class="ch-eyes"></g>`);
  h.push(`<g class="ch-brows" transform="translate(0 -6)"></g>`);
  h.push(`<path class="ch-nose" d="M114 133 Q120 141 127 134" fill="none" stroke="${dark(skin, .3)}" stroke-width="3.2" stroke-linecap="round"/>`);
  if (P.beard) h.push(`<g class="ch-beard">${PARTS.beard[P.beard.style](P, X)}</g>`);
  h.push(`<g class="ch-mouth"></g>`);
  if (P.glasses) h.push(`<g class="ch-glasses">${PARTS.glasses[P.glasses.style](P, X)}</g>`);
  h.push(`<g class="ch-hair" data-pivot="120,60">${PARTS.hairFront[P.hair.front](P, X)}</g>`);
  P.accessories.forEach(a => h.push(PARTS.accessory[a](P, X)));
  if (opts.hat) h.push(`<g class="ch-hat"><path d="M60 88 Q76 4 150 12 Q190 18 194 74 L178 78 Q174 46 152 40 Q168 62 168 84 Z" fill="${fill("hat", "#d62828", 40, 20)}" ${OUT}/>
    <path d="M48 86 Q120 60 192 86 L192 104 Q120 80 48 104 Z" fill="${fill("brim", "#ffffff", 40, 20)}" ${OUT}/><circle cx="190" cy="76" r="13" fill="${fill("pom", "#ffffff")}" ${OUT}/></g>`);
  o.push(`<g class="ch-head" data-pivot="120,180">${h.join("")}</g>`);
  let svg = `<svg class="ch" viewBox="${opts.bust ? "22 -4 196 232" : "0 -6 240 334"}" ${opts.size || ""} xmlns="http://www.w3.org/2000/svg" data-finish="${finish}" data-person="${P.name}" overflow="visible"><defs>${defs.join("")}</defs><g class="ch-root">${o.join("")}</g></svg>`;
  if (opts.expr) {   // bake a face in (for static pictures that never get a puppet)
    const f = face(P, opts.expr, finish);
    svg = svg.replace('<g class="ch-eyes"></g>', `<g class="ch-eyes">${f.eyes}</g>`).replace('<g class="ch-brows" transform="translate(0 -6)"></g>', `<g class="ch-brows" transform="translate(0 -6)">${f.brows}</g>`).replace('<g class="ch-mouth"></g>', `<g class="ch-mouth">${f.mouth}</g>`);
  }
  return svg;
}

/* Expressions: eyes, brows and mouth are swapped per expression. */
const EXPRESSIONS = {
  happy:     { eyes: "smile",  brows: "up",     mouth: "grin" },
  idle:      { eyes: "open",   brows: "rest",   mouth: "smile" },
  surprised: { eyes: "wide",   brows: "high",   mouth: "o" },
  focused:   { eyes: "narrow", brows: "down",   mouth: "flat" },
  sad:       { eyes: "open",   brows: "worried",mouth: "frown" },
  worried:   { eyes: "wide",   brows: "worried",mouth: "flat" },
  determined:{ eyes: "narrow", brows: "down",   mouth: "smile" },
};
function face(P, expr, finish) {
  const E = EXPRESSIONS[expr], bc = P.brows.color, ink = "#2a1d24", flat = finish === "flat", bw = P.brows.weight || 1;
  const eye = (x) => ({
    open:   `<ellipse cx="${x}" cy="121" rx="7.5" ry="9.5" fill="#fff"/><ellipse cx="${x + 1}" cy="122" rx="5" ry="7" fill="${ink}"/><circle cx="${x + 2.6}" cy="118.5" r="1.9" fill="#fff"/>`,
    wide:   `<ellipse cx="${x}" cy="120" rx="8.5" ry="11" fill="#fff"/><circle cx="${x}" cy="121" r="4.6" fill="${ink}"/><circle cx="${x + 1.8}" cy="118.5" r="1.7" fill="#fff"/>`,
    narrow: `<ellipse cx="${x}" cy="123" rx="7.5" ry="5" fill="#fff"/><ellipse cx="${x + 1}" cy="123" rx="4.6" ry="4.4" fill="${ink}"/>`,
    smile:  `<path d="M${x - 7} 124 Q${x} 113 ${x + 7} 124" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>`,
  })[E.eyes];
  const brow = (x, s) => ({
    rest:    `M${x - 12} ${102} Q${x} ${96} ${x + 12} ${101} L${x + 11} ${106} Q${x} ${101} ${x - 11} ${107} Z`,
    up:      `M${x - 12} ${99} Q${x} ${92} ${x + 12} ${98} L${x + 11} ${103} Q${x} ${97} ${x - 11} ${104} Z`,
    high:    `M${x - 12} ${95} Q${x} ${86} ${x + 12} ${94} L${x + 11} ${99} Q${x} ${91} ${x - 11} ${100} Z`,
    down:    s < 0 ? `M${x - 12} ${100} L${x + 12} ${105} L${x + 11} ${110} L${x - 12} ${105} Z` : `M${x + 12} ${100} L${x - 12} ${105} L${x - 11} ${110} L${x + 12} ${105} Z`,
    worried: s < 0 ? `M${x - 12} ${106} L${x + 12} ${98} L${x + 12} ${103} L${x - 11} ${111} Z` : `M${x + 12} ${106} L${x - 12} ${98} L${x - 12} ${103} L${x + 11} ${111} Z`,
  })[E.brows];
  const mouth = ({
    grin:  `<path d="M104 152 Q120 172 136 152 Q120 157 104 152 Z" fill="#8c2f3a"/><path d="M107 153 Q120 157 133 153 L132 157 Q120 160 108 157 Z" fill="#fff"/><path d="M112 163 Q120 168 128 163 Q120 160 112 163 Z" fill="#e66a72"/>`,
    smile: `<path d="M106 152 Q120 162 134 152" fill="none" stroke="#8c2f3a" stroke-width="4" stroke-linecap="round"/>`,
    o:     `<ellipse cx="120" cy="157" rx="7" ry="9" fill="#8c2f3a"/><ellipse cx="120" cy="161" rx="4" ry="3" fill="#e66a72"/>`,
    flat:  `<path d="M110 155 Q120 153 130 155" fill="none" stroke="#8c2f3a" stroke-width="4" stroke-linecap="round"/>`,
    frown: `<path d="M107 160 Q120 150 133 160" fill="none" stroke="#8c2f3a" stroke-width="4" stroke-linecap="round"/>`,
  })[E.mouth];
  const out = flat ? `stroke="#3b2a34" stroke-width="1.5"` : "";
  return {
    eyes: eye(100) + eye(140),
    brows: `<g transform="translate(100 104) scale(1 ${bw}) translate(-100 -104)"><path d="${brow(100, -1)}" fill="${bc}" ${out}/></g><g transform="translate(140 104) scale(1 ${bw}) translate(-140 -104)"><path d="${brow(140, 1)}" fill="${bc}" ${out}/></g>`,
    mouth,
  };
}
function setExpression(svg, P, expr) {
  const f = face(P, expr, svg.dataset.finish);
  svg.querySelector(".ch-eyes").innerHTML = f.eyes;
  svg.querySelector(".ch-brows").innerHTML = f.brows;
  svg.querySelector(".ch-mouth").innerHTML = f.mouth;
}

// Things a character can pick up mid-scene (puppet.hold). Drawn around the hand centre (hx, hy).
const HELD = {
  kettlebell: (hx, hy) => `<path d="M${hx - 9} ${hy + 4} Q${hx - 9} ${hy - 12} ${hx} ${hy - 12} Q${hx + 9} ${hy - 12} ${hx + 9} ${hy + 4}" fill="none" stroke="#7d7f8c" stroke-width="5"/><circle cx="${hx}" cy="${hy + 20}" r="16" fill="#6a6c78" stroke="#2a2a30" stroke-width="2.5"/><circle cx="${hx - 5}" cy="${hy + 14}" r="5" fill="#fff" opacity=".3"/>`,
  ball: (hx, hy) => `<circle cx="${hx}" cy="${hy - 6}" r="20" fill="#3a3a44"/><path d="M${hx - 20} ${hy - 6} h40 M${hx} ${hy - 26} v40" stroke="#f5c400" stroke-width="3"/><circle cx="${hx - 7}" cy="${hy - 14}" r="5" fill="#fff" opacity=".2"/>`,
  medal: () => "",
};

// A still picture of a teammate (intro/end screens, pickers). mood: idle | happy | sad | focused | surprised…
let figN = 0;
const figure = (P, mood = "idle", { hat = false, bust = false } = {}) => makeRig(P, "toy", "fig" + (++figN), { expr: mood, hat, bust });

return { makeRig, setExpression, figure, HELD, EXPRESSIONS, mix, light, dark };
})();

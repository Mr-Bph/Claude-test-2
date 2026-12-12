
/* =====================================================================
   🔎 SPOT THE DIFFERENCE
   Two cartoon scenes side by side, built fresh every round: a drawn backdrop with
   a few "fixtures" (sun, fence, clock, umbrella…) plus emoji props from
   src/content/spot-the-difference.js. The right-hand scene has 5–6 changes.
   The team calls them out; the host clicks where they are (either side).
   ===================================================================== */
const SPOT_SECS = 75;          // seconds per scene before everything is revealed
const SPOT_VW = 400, SPOT_VH = 300;

const SpotKit = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
  const clone = o => JSON.parse(JSON.stringify(o));
  const COLS = ["#e23b3b", "#ffb400", "#1f8fe0", "#11a650", "#9b4bdb", "#ff6fae", "#ff7a1a"];
  const otherCol = c => rand(COLS.filter(x => x !== c));
  const f1 = v => Math.round(v * 10) / 10;

  /* ---------- fixtures: drawn parts with their own possible changes ----------
     make(...) -> params p; draw(p) -> svg; hit(p) -> {x,y,r}; changes: [{hard, desc, ok?(p), apply(p) -> hit}] */
  const cloudPath = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><ellipse cx="0" cy="6" rx="30" ry="11" fill="#fff"/><circle cx="-12" cy="0" r="12" fill="#fff"/><circle cx="6" cy="-5" r="15" fill="#fff"/><circle cx="20" cy="3" r="10" fill="#fff"/></g>`;
  const FIX = {
    sun: {
      draw: p => { let r = ""; for (let i = 0; i < p.rays; i++) { const a = i / p.rays * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          r += `<line x1="${f1(p.x + c * (p.r + 5))}" y1="${f1(p.y + s * (p.r + 5))}" x2="${f1(p.x + c * (p.r + 15))}" y2="${f1(p.y + s * (p.r + 15))}" stroke="#ffb400" stroke-width="4" stroke-linecap="round"/>`; }
        return r + `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="#ffd23f" stroke="#f0a500" stroke-width="3"/>`; },
      hit: p => ({ x: p.x, y: p.y, r: p.r + 16 }),
      changes: [{ hard: 1, desc: "The sun has fewer rays", apply: p => { p.rays -= 3; } }],
    },
    clouds: {
      draw: p => p.list.map((c, i) => i === p.gone ? "" : cloudPath(c.x, c.y, c.s)).join(""),
      hit: p => null,
      changes: [{ hard: 0, desc: "A cloud is missing", ok: p => p.list.length > 1, apply: p => { p.gone = rint(0, p.list.length - 1); const c = p.list[p.gone]; return { x: c.x + 4, y: c.y, r: 30 * c.s + 6 }; } }],
      obstacles: p => p.list.map(c => ({ x: c.x + 4, y: c.y, r: 30 * c.s })),
    },
    umbrella: {
      draw: p => { const { x, y, r } = p; let s = `<g transform="rotate(${p.tilt} ${x} ${y + 50})"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 58}" stroke="#7a5230" stroke-width="4"/>`;
        const n = p.cols.length;
        for (let i = 0; i < n; i++) { const a0 = Math.PI + i / n * Math.PI, a1 = Math.PI + (i + 1) / n * Math.PI;
          s += `<path d="M${x} ${y} L${f1(x + Math.cos(a0) * r)} ${f1(y + Math.sin(a0) * r * .62)} A${r} ${f1(r * .62)} 0 0 1 ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r * .62)} Z" fill="${p.cols[i]}" stroke="#1d1640" stroke-width="1.5"/>`; }
        return s + `<circle cx="${x}" cy="${f1(y - r * .62)}" r="3.5" fill="#1d1640"/></g>`; },
      hit: p => ({ x: p.x, y: p.y - 8, r: p.r * .8 }),
      changes: [
        { hard: 1, colour: true, desc: "An umbrella panel changed colour", apply: p => { const i = rint(0, p.cols.length - 1); p.cols[i] = otherCol(p.cols[i]); } },
        { hard: 1, desc: "The umbrella is tilted", apply: p => { p.tilt = rand([-14, 14]); } }],
      obstacles: p => [{ x: p.x, y: p.y, r: p.r }, { x: p.x, y: p.y + 40, r: 14 }],
    },
    bunting: {
      draw: p => { const n = p.cols.length, dx = (p.x1 - p.x0) / n; let s = `<path d="M${p.x0} ${p.y} Q${(p.x0 + p.x1) / 2} ${p.y + 22} ${p.x1} ${p.y}" stroke="#1d1640" stroke-width="2" fill="none"/>`;
        for (let i = 0; i < n; i++) { if (i === p.gone) continue; const cx = p.x0 + dx * (i + .5), t = (i + .5) / n, cy = p.y + 22 * 2 * t * (1 - t) + 1, up = i === p.flip;
          s += `<path d="M${f1(cx - 9)} ${f1(up ? cy + 18 : cy)} L${f1(cx + 9)} ${f1(up ? cy + 18 : cy)} L${f1(cx)} ${f1(up ? cy : cy + 18)} Z" fill="${p.cols[i]}" stroke="#1d1640" stroke-width="1.5"/>`; }
        return s; },
      hit: p => null,
      pos: (p, i) => { const n = p.cols.length, t = (i + .5) / n; return { x: p.x0 + (p.x1 - p.x0) / n * (i + .5), y: p.y + 22 * 2 * t * (1 - t) + 10, r: 18 }; },
      changes: [
        { hard: 2, desc: "One bunting flag is upside down", apply: p => { p.flip = rint(1, p.cols.length - 2); return FIX.bunting.pos(p, p.flip); } },
        { hard: 1, desc: "A bunting flag is missing", apply: p => { p.gone = rint(1, p.cols.length - 2); return FIX.bunting.pos(p, p.gone); } }],
      obstacles: p => p.cols.map((_, i) => FIX.bunting.pos(p, i)),
    },
    fence: {
      draw: p => { const n = p.n, w = (p.x1 - p.x0) / n; let s = `<rect x="${p.x0}" y="${p.y - p.h * .75}" width="${p.x1 - p.x0}" height="5" fill="${p.col}" stroke="#7a5230"/><rect x="${p.x0}" y="${p.y - p.h * .3}" width="${p.x1 - p.x0}" height="5" fill="${p.col}" stroke="#7a5230"/>`;
        for (let i = 0; i < n; i++) { if (i === p.gone) continue; const x = p.x0 + i * w + 2;
          s += `<path d="M${f1(x)} ${p.y} V${p.y - p.h} L${f1(x + (w - 4) / 2)} ${p.y - p.h - 8} L${f1(x + w - 4)} ${p.y - p.h} V${p.y} Z" fill="${p.col}" stroke="#7a5230" stroke-width="1.5"/>`; }
        return s; },
      hit: p => null,
      changes: [{ hard: 1, desc: "A fence paling is missing", apply: p => { p.gone = rint(1, p.n - 2); const w = (p.x1 - p.x0) / p.n; return { x: p.x0 + (p.gone + .5) * w, y: p.y - p.h / 2, r: 22 }; } }],
    },
    tree: {
      draw: p => `<rect x="${p.x - 7}" y="${p.y}" width="14" height="${p.h}" fill="#8a5a3b"/><circle cx="${p.x - 18}" cy="${p.y}" r="24" fill="${p.leaf}"/><circle cx="${p.x + 16}" cy="${p.y - 4}" r="26" fill="${p.leaf}"/><circle cx="${p.x}" cy="${p.y - 22}" r="26" fill="${p.leaf}"/>`
        + p.fruit.map((f, i) => i === p.gone ? "" : `<circle cx="${p.x + f[0]}" cy="${p.y + f[1]}" r="5" fill="#e23b3b" stroke="#8a1c1c" stroke-width="1"/>`).join(""),
      hit: p => null,
      changes: [{ hard: 2, desc: "One apple is missing from the tree", apply: p => { p.gone = rint(0, p.fruit.length - 1); const f = p.fruit[p.gone]; return { x: p.x + f[0], y: p.y + f[1], r: 20 }; } }],
      obstacles: p => [{ x: p.x, y: p.y - 8, r: 42 }, { x: p.x, y: p.y + p.h / 2, r: 12 }],
    },
    towel: {
      draw: p => { let s = `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="3" fill="${p.c0}" stroke="#1d1640" stroke-width="1.5"/>`;
        const sw = p.w / (p.stripes * 2 + 1);
        for (let i = 0; i < p.stripes; i++) s += `<rect x="${f1(p.x + sw * (i * 2 + 1))}" y="${p.y}" width="${f1(sw)}" height="${p.h}" fill="${p.c1}"/>`;
        return s; },
      hit: p => ({ x: p.x + p.w / 2, y: p.y + p.h / 2, r: Math.max(p.w, p.h) / 2 }),
      changes: [{ hard: 2, desc: "The towel/rug has a different number of stripes", apply: p => { p.stripes += rand([-1, 1]); if (p.stripes < 2) p.stripes = 4; } }],
      obstacles: p => [{ x: p.x + p.w / 2, y: p.y + p.h / 2, r: Math.min(p.w, p.h) / 2 }],
    },
    window: {
      draw: p => { const { x, y, w, h } = p; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.view}" stroke="#7a5230" stroke-width="5"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#7a5230" stroke-width="3"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#7a5230" stroke-width="3"/>`;
        s += `<path d="M${x - 6} ${y - 6} H${x + (p.shut === 0 ? w / 2 : 12)} Q${x + (p.shut === 0 ? w / 2 - 6 : 6)} ${y + h / 2} ${x + (p.shut === 0 ? w / 2 : 14)} ${y + h + 6} H${x - 6} Z" fill="${p.cur}" stroke="#1d1640" stroke-width="1.5"/>`;
        s += `<path d="M${x + w + 6} ${y - 6} H${x + w - 12} Q${x + w - 6} ${y + h / 2} ${x + w - 14} ${y + h + 6} H${x + w + 6} Z" fill="${p.cur}" stroke="#1d1640" stroke-width="1.5"/>`;
        return s + `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="6" rx="3" fill="#7a5230"/>`; },
      hit: p => ({ x: p.x + p.w / 4, y: p.y + p.h / 2, r: Math.max(p.w, p.h) / 2.6 }),
      changes: [{ hard: 0, desc: "A curtain is closed", apply: p => { p.shut = 0; } }],
      obstacles: p => [{ x: p.x + p.w / 2, y: p.y + p.h / 2, r: Math.max(p.w, p.h) / 1.6 }],
    },
    clock: {
      draw: p => { let s = `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="#fff" stroke="#1d1640" stroke-width="3"/>`;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<circle cx="${f1(p.x + Math.cos(a) * p.r * .78)}" cy="${f1(p.y + Math.sin(a) * p.r * .78)}" r="1.6" fill="#1d1640"/>`; }
        const ha = (p.h % 12 + p.m / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = p.m / 60 * Math.PI * 2 - Math.PI / 2;
        return s + `<line x1="${p.x}" y1="${p.y}" x2="${f1(p.x + Math.cos(ha) * p.r * .5)}" y2="${f1(p.y + Math.sin(ha) * p.r * .5)}" stroke="#1d1640" stroke-width="4" stroke-linecap="round"/>`
          + `<line x1="${p.x}" y1="${p.y}" x2="${f1(p.x + Math.cos(ma) * p.r * .75)}" y2="${f1(p.y + Math.sin(ma) * p.r * .75)}" stroke="#e23b3b" stroke-width="2.5" stroke-linecap="round"/><circle cx="${p.x}" cy="${p.y}" r="2.5" fill="#1d1640"/>`; },
      hit: p => ({ x: p.x, y: p.y, r: p.r + 8 }),
      changes: [{ hard: 1, desc: "The clock shows a different time", apply: p => { p.h = (p.h + rint(3, 5)) % 12; } }],
      obstacles: p => [{ x: p.x, y: p.y, r: p.r + 4 }],
    },
    picture: {
      draw: p => `<rect x="${p.x - p.s / 2 - 6}" y="${p.y - p.s / 2 - 6}" width="${p.s + 12}" height="${p.s + 12}" fill="#c98a5a" stroke="#7a5230" stroke-width="3"/><rect x="${p.x - p.s / 2}" y="${p.y - p.s / 2}" width="${p.s}" height="${p.s}" fill="#dff3ff"/><text x="${p.x}" y="${p.y + 2}" font-size="${p.s * .7}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--emoji)">${p.e}</text>`,
      hit: p => ({ x: p.x, y: p.y, r: p.s / 2 + 10 }),
      changes: [{ hard: 0, desc: "The picture on the wall changed", apply: p => { p.e = rand(["🌊", "⛰️", "🌅", "🐎", "🌻", "⛵", "🦘"].filter(e => e !== p.e)); } }],
      obstacles: p => [{ x: p.x, y: p.y, r: p.s / 2 + 8 }],
    },
    stars: {
      draw: p => p.list.map((s, i) => i === p.gone ? "" : `<text x="${s.x}" y="${s.y}" font-size="${s.s}" fill="#fff6b0" text-anchor="middle" dominant-baseline="central">★</text>`).join(""),
      hit: p => null,
      changes: [{ hard: 2, desc: "A star is missing", apply: p => { p.gone = rint(0, p.list.length - 1); const s = p.list[p.gone]; return { x: s.x, y: s.y, r: 18 }; } }],
      obstacles: p => p.list.map(s => ({ x: s.x, y: s.y, r: 8 })),
    },
    moon: {
      draw: p => `<g transform="translate(${p.x} ${p.y}) scale(${p.flip ? -1 : 1} 1)"><path d="M0 ${-p.r} A${p.r} ${p.r} 0 1 0 0 ${p.r} A${p.r * .72} ${p.r} 0 1 1 0 ${-p.r} Z" fill="#fff3b0"/></g>`,
      hit: p => ({ x: p.x, y: p.y, r: p.r + 10 }),
      changes: [{ hard: 1, desc: "The moon faces the other way", apply: p => { p.flip = !p.flip; } }],
      obstacles: p => [{ x: p.x, y: p.y, r: p.r + 6 }],
    },
    tent: {
      draw: p => { const { x, y, w, h } = p; return `<path d="M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y} Z" fill="${p.col}" stroke="#1d1640" stroke-width="2"/>`
        + (p.open ? `<path d="M${x - w * .16} ${y} L${x} ${y - h * .62} L${x + w * .16} ${y} Z" fill="#1b1830"/>` : `<line x1="${x}" y1="${y - h * .62}" x2="${x}" y2="${y}" stroke="#1d1640" stroke-width="2"/>`)
        + `<path d="M${x - w / 2} ${y} L${x} ${y - h}" stroke="${p.trim}" stroke-width="5"/>`; },
      hit: p => ({ x: p.x, y: p.y - p.h * .35, r: p.h * .5 }),
      changes: [{ hard: 0, desc: "The tent door is closed", apply: p => { p.open = false; } }, { hard: 1, colour: true, desc: "The tent's trim changed colour", apply: p => { p.trim = otherCol(p.trim); } }],
      obstacles: p => [{ x: p.x, y: p.y - p.h * .4, r: p.w * .5 }],
    },
    weed: {
      draw: p => p.list.map(s => `<path d="M${s.x} ${s.y} q-10 -${s.h / 3} 0 -${s.h * .6} t0 -${s.h * .4}" stroke="#2fa84f" stroke-width="7" fill="none" stroke-linecap="round"/>`).join(""),
      hit: p => null,
      changes: [{ hard: 1, desc: "Some seaweed is shorter", apply: p => { const s = rand(p.list); s.h *= .55; return { x: s.x, y: s.y - s.h, r: 26 }; } }],
      obstacles: p => p.list.map(s => ({ x: s.x, y: s.y - s.h / 2, r: 10 })),
    },
    bubbles: {
      draw: p => p.list.map((b, i) => i === p.gone ? "" : `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="rgba(255,255,255,.25)" stroke="#e6f7ff" stroke-width="1.5"/>`).join(""),
      hit: p => null,
      changes: [{ hard: 2, desc: "A bubble is missing", apply: p => { p.gone = rint(0, p.list.length - 1); const b = p.list[p.gone]; return { x: b.x, y: b.y, r: 18 }; } }],
      obstacles: p => p.list.map(b => ({ x: b.x, y: b.y, r: b.r + 2 })),
    },
    xtree: {
      draw: p => { const { x, y } = p; let s = `<rect x="${x - 7}" y="${y + 60}" width="14" height="16" fill="#8a5a3b"/><path d="M${x} ${y - 70} L${x + 52} ${y + 62} L${x - 52} ${y + 62} Z" fill="#1f8a43" stroke="#145c2c" stroke-width="2"/>`;
        s += `<path d="M${x - 30} ${y + 10} Q${x} ${y + 26} ${x + 30} ${y + 4} M${x - 42} ${y + 44} Q${x} ${y + 60} ${x + 44} ${y + 38}" stroke="${p.tinsel}" stroke-width="4" fill="none"/>`;
        s += p.balls.map((b, i) => i === p.gone ? "" : `<circle cx="${x + b[0]}" cy="${y + b[1]}" r="5.5" fill="${b[2]}" stroke="#1d1640" stroke-width="1"/>`).join("");
        return s + (p.star ? `<text x="${x}" y="${y - 74}" font-size="26" text-anchor="middle" dominant-baseline="central" style="font-family:var(--emoji)">⭐</text>` : ""); },
      hit: p => null,
      changes: [
        { hard: 0, desc: "The star on top of the tree is missing", apply: p => { p.star = false; return { x: p.x, y: p.y - 74, r: 22 }; } },
        { hard: 2, desc: "A bauble is missing from the tree", apply: p => { p.gone = rint(0, p.balls.length - 1); const b = p.balls[p.gone]; return { x: p.x + b[0], y: p.y + b[1], r: 18 }; } },
        { hard: 1, colour: true, desc: "The tinsel changed colour", apply: p => { p.tinsel = otherCol(p.tinsel); return { x: p.x, y: p.y + 30, r: 40 }; } }],
      obstacles: p => [{ x: p.x, y: p.y, r: 58 }, { x: p.x, y: p.y - 50, r: 26 }],
    },
  };

  /* ---------- backdrops: the painted scene + its fixtures + where props may go ---------- */
  const sky = (top, bot, h) => `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="400" height="${h}" fill="url(#gsky)"/>`;
  const cloudSet = (n, y0, y1, avoidX) => { const list = []; let tries = 0;
    while (list.length < n && tries++ < 80) { const c = { x: rint(40, 360), y: rint(y0, y1), s: f1(rnd(.75, 1.05)) };
      if (list.every(o => Math.abs(o.x - c.x) > 80) && (avoidX == null || Math.abs(c.x - avoidX) > 70)) list.push(c); }
    return { list, gone: -1 }; };
  const BG = {
    beach: () => { const sunX = rint(60, 340), umbX = rint(70, 330);
      return { svg: sky("#7cc8ff", "#d4efff", 130) + `<rect y="118" width="400" height="56" fill="#2f9fd8"/><path d="M0 128 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bfe8ff" stroke-width="3" fill="none"/><rect y="170" width="400" height="130" fill="#f4d58d"/><path d="M0 172 q25 8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="#e8f7ff" opacity=".8"/>`,
        fix: [["sun", { x: sunX, y: 46, r: 22, rays: 10 }], ["clouds", cloudSet(rint(2, 3), 28, 70, sunX)], ["umbrella", { x: umbX, y: 214, r: 46, cols: ["#e23b3b", "#fff", "#e23b3b", "#fff", "#e23b3b"], tilt: 0 }],
              ["towel", { x: umbX > 200 ? rint(40, 120) : rint(220, 300), y: rint(246, 262), w: 84, h: 28, c0: "#ffffff", c1: "#1f8fe0", stripes: 3 }]],
        zones: { sky: { x: [20, 380], y: [20, 100], n: [3, 5] }, sea: { x: [30, 370], y: [128, 160], n: [3, 5] }, sand: { x: [24, 376], y: [192, 284], n: [11, 15] } } }; },
    backyard: () => { const sunX = rint(60, 340), tx = rint(45, 90);
      return { svg: sky("#8fd3ff", "#e2f5ff", 200) + `<rect y="196" width="400" height="104" fill="#7cc45a"/><path d="M0 200 h400" stroke="#5aa83c" stroke-width="3"/>`,
        fix: [["sun", { x: sunX, y: 40, r: 20, rays: 10 }], ["clouds", cloudSet(2, 26, 60, sunX)], ["bunting", { x0: 10, x1: 390, y: 84, cols: shuffle(COLS.slice()).concat(shuffle(COLS.slice())).slice(0, 12), flip: -1, gone: -1 }],
              ["fence", { x0: 0, x1: 400, y: 200, h: 62, n: 16, gone: -1, col: "#f3e2c3" }], ["tree", { x: tx, y: 150, h: 50, leaf: "#3f9d3a", fruit: [[-22, -4], [14, -18], [24, 6], [-6, -30], [-30, 12]], gone: -1 }]],
        zones: { sky: { x: [140, 380], y: [100, 128], n: [2, 3] }, grass: { x: [24, 376], y: [214, 284], n: [12, 16] } } }; },
    kitchen: () => { const wx = rint(30, 90), cx = rint(300, 360);
      return { svg: `<rect width="400" height="300" fill="#fde6c8"/>` + Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 24}" x2="400" y2="${i * 24}" stroke="#f3d3ab" stroke-width="2"/>`).join("") + `<rect x="170" y="118" width="215" height="7" rx="2" fill="#8a5a3b"/><rect y="200" width="400" height="12" fill="#8a5a3b"/><rect y="212" width="400" height="88" fill="#c98a5a"/>` + [0, 100, 200, 300].map(x => `<rect x="${x + 8}" y="222" width="84" height="68" rx="4" fill="none" stroke="#a46d42" stroke-width="3"/><circle cx="${x + 80}" cy="256" r="3" fill="#7a5230"/>`).join(""),
        fix: [["window", { x: wx, y: 36, w: 90, h: 70, view: "#9fdcff", cur: "#ff8fa3", shut: -1 }], ["clock", { x: cx, y: 54, r: 24, h: rint(1, 12), m: rand([0, 15, 30, 45]) }]],
        zones: { shelf: { x: [184, 372], y: [100, 106], n: [5, 6] }, bench: { x: [20, 380], y: [176, 186], n: [9, 12] } } }; },
    park: () => { const sunX = rint(60, 340), px = rint(110, 290);
      return { svg: sky("#8fd3ff", "#e8f7ff", 150) + `<path d="M0 150 Q80 110 170 140 T400 130 V160 H0 Z" fill="#9bd07a"/><rect y="150" width="400" height="150" fill="#86c95e"/><ellipse cx="${px}" cy="236" rx="78" ry="30" fill="#4fb3e8" stroke="#3a9ccf" stroke-width="3"/>`,
        fix: [["sun", { x: sunX, y: 40, r: 20, rays: 10 }], ["clouds", cloudSet(2, 26, 64, sunX)], ["tree", { x: px > 200 ? 52 : 348, y: 140, h: 46, leaf: "#3a9a3e", fruit: [[-22, -4], [14, -18], [24, 6], [-6, -30], [-30, 12]], gone: -1 }],
              ["towel", { x: px > 200 ? rint(40, 90) : rint(250, 300), y: 258, w: 92, h: 30, c0: "#fff", c1: "#e23b3b", stripes: 3 }]],
        zones: { sky: { x: [20, 380], y: [20, 100], n: [3, 4] }, pond: { x: [px - 52, px + 52], y: [226, 244], n: [3, 4] }, grass: { x: [24, 376], y: [170, 286], n: [11, 15] } }, pond: { x: px, y: 236, rx: 78, ry: 30 } }; },
    reef: () => ({ svg: `<defs><linearGradient id="gsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb6ea"/><stop offset="1" stop-color="#0c5a99"/></linearGradient></defs><rect width="400" height="300" fill="url(#gsea)"/><path d="M60 0 L20 260 M180 0 L150 260 M300 0 L280 260" stroke="rgba(255,255,255,.12)" stroke-width="26"/><path d="M0 260 Q100 244 200 258 T400 252 V300 H0 Z" fill="#f2d18a"/><ellipse cx="${rint(60, 340)}" cy="270" rx="34" ry="14" fill="#9a8a7a"/>`,
        fix: [["weed", { list: Array.from({ length: 4 }, (_, i) => ({ x: 40 + i * 100 + rint(-20, 20), y: 262, h: rint(60, 90) })) }], ["bubbles", { list: Array.from({ length: 6 }, () => ({ x: rint(30, 370), y: rint(20, 200), r: rint(5, 9) })), gone: -1 }]],
        zones: { water: { x: [30, 370], y: [30, 220], n: [11, 15] }, floor: { x: [30, 370], y: [262, 282], n: [5, 7] } } }),
    camp: () => { const mx = rint(50, 350);
      return { svg: sky("#101845", "#3a3f7a", 190) + `<path d="M0 170 L70 110 L130 160 L210 96 L290 158 L350 120 L400 150 V190 H0 Z" fill="#232a5a"/><rect y="176" width="400" height="124" fill="#2e5d3a"/>`,
        fix: [["moon", { x: mx, y: 46, r: 20, flip: false, sky: "#141d4d" }], ["stars", { list: Array.from({ length: 7 }, () => ({ x: rint(20, 380), y: rint(14, 90), s: rint(10, 14) })).filter(s => Math.abs(s.x - mx) > 34), gone: -1 }],
              ["tent", { x: mx > 200 ? rint(80, 130) : rint(270, 320), y: 230, w: 110, h: 78, col: "#ff9f1a", trim: "#e23b3b", open: true }]],
        zones: { sky: { x: [20, 380], y: [60, 120], n: [3, 4] }, ground: { x: [24, 376], y: [196, 286], n: [11, 15] } } }; },
    lounge: () => { const wx = rint(30, 80);
      return { svg: `<rect width="400" height="300" fill="#f7e3c6"/>` + Array.from({ length: 14 }, (_, i) => `<rect x="${i * 30}" y="0" width="14" height="206" fill="#f1d6b2"/>`).join("") + `<rect y="206" width="400" height="94" fill="#b77b4a"/>` + Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${222 + i * 18}" x2="400" y2="${222 + i * 18}" stroke="#9c6339" stroke-width="2"/>`).join("") + `<rect y="202" width="400" height="6" fill="#8a5a3b"/>`,
        fix: [["window", { x: wx, y: 40, w: 86, h: 72, view: "#9fdcff", cur: "#2f9e5a", shut: -1 }], ["picture", { x: rint(170, 210), y: 70, s: 40, e: rand(["🌊", "⛰️", "🌅", "🐎"]) }],
              ["xtree", { x: rint(300, 340), y: 130, tinsel: "#ffd23f", star: true, gone: -1, balls: [[-16, -30, "#e23b3b"], [12, -12, "#1f8fe0"], [-26, 14, "#ffd23f"], [22, 22, "#e23b3b"], [-8, 40, "#9b4bdb"], [34, 52, "#1f8fe0"], [-36, 54, "#ffd23f"]] }],
              ["bunting", { x0: 10, x1: 250, y: 8, cols: ["#e23b3b", "#11a650", "#ffd23f", "#e23b3b", "#11a650", "#ffd23f", "#e23b3b", "#11a650"], flip: -1, gone: -1 }]],
        zones: { wall: { x: [130, 250], y: [130, 176], n: [2, 3] }, floor: { x: [24, 376], y: [222, 286], n: [12, 16] } } }; },
    xbeach: () => { const b = BG.beach(); b.fix = b.fix.filter(f => f[0] !== "towel"); b.fix.find(f => f[0] === "umbrella")[1].cols = ["#e23b3b", "#11a650", "#e23b3b", "#11a650", "#e23b3b"]; return b; },
  };

  /* ---------- building a scene ---------- */
  const fixObstacles = fx => { const d = FIX[fx.t]; const o = d.obstacles ? d.obstacles(fx.p) : []; const h = d.hit(fx.p); return h ? o.concat([h]) : o; };
  const free = (x, y, r, items, obstacles) => items.every(o => Math.hypot(o.x - x, o.y - y) > (o.s + r * 2) * .46) && obstacles.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r * .55);
  const inPond = (bg, x, y) => bg.pond && ((x - bg.pond.x) / bg.pond.rx) ** 2 + ((y - bg.pond.y) / bg.pond.ry) ** 2 < 1.15;
  const place = (bg, zoneName, z, size, items, obstacles) => {
    for (let k = 0; k < 60; k++) {
      const x = rnd(z.x[0], z.x[1]), y = rnd(z.y[0], z.y[1]);
      if (zoneName !== "pond" && inPond(bg, x, y)) continue;
      if (x - size / 2 < 4 || x + size / 2 > SPOT_VW - 4) continue;
      if (free(x, y, size / 2, items, obstacles)) return { x: f1(x), y: f1(y) };
    }
    return null;
  };

  function make(scene, level) {
    const bg = BG[scene.id](), items = [], fixtures = bg.fix.map(([t, p], i) => ({ t, p, i }));
    const obstacles = fixtures.flatMap(fixObstacles);
    const want = (z) => Math.round(z.n[0] + (z.n[1] - z.n[0]) * (level === 0 ? .7 : level === 1 ? .9 : 1));
    for (const [zn, z] of Object.entries(bg.zones)) {
      const pool = scene.zones[zn]; if (!pool) continue;
      const n = want(z); let used = [];
      for (let k = 0; k < n; k++) {
        const opts = pool.filter(p => !used.includes(p[0])); const pr = rand(opts.length ? opts : pool);
        const s = Math.round(pr[2] * rnd(.92, 1.1)), pos = place(bg, zn, z, s, items, obstacles);
        if (!pos) continue; used.push(pr[0]);
        items.push({ id: items.length, e: pr[0], name: pr[1], s, flip: !!(pr[3] && pr[3].includes("f") && Math.random() < .5), fl: !!(pr[3] && pr[3].includes("f")), hue: 0, zone: zn, x: pos.x, y: pos.y });
      }
    }
    // ---- choose the changes ----
    const count = level >= 2 ? 6 : 5, cands = [];
    const add = (c) => cands.push(c);
    items.forEach(it => {
      const big = it.s >= 32, small = it.s <= 25;
      add({ kind: "remove", it, hard: big ? 0 : small ? 2 : 1 });
      if (it.fl) add({ kind: "flip", it, hard: small ? 2 : 1 });
      add({ kind: "size", it, hard: small ? 2 : 1 });
      add({ kind: "move", it, hard: small ? 2 : 1 });
      add({ kind: "swap", it, hard: 1 });
    });
    Object.keys(bg.zones).filter(zn => scene.zones[zn]).forEach(zn => add({ kind: "add", zone: zn, hard: 0 }));
    fixtures.forEach(fx => FIX[fx.t].changes.forEach((ch, ci) => { if (!ch.ok || ch.ok(fx.p)) add({ kind: "fix", fx, ci, hard: ch.hard, colour: ch.colour }); }));
    // weight by difficulty: easier rounds favour bold changes, harder rounds favour subtle ones
    const pref = level === 0 ? [3, 4, 1.5] : level === 1 ? [1.6, 4, 3] : [1, 2.5, 5];
    const right = clone(items), rFix = clone(fixtures), diffs = [], usedItems = new Set(), kinds = {};
    let colours = 0, fixCount = 0;
    const takeWeighted = () => {
      const pool = cands.filter(c => !c.taken && !(c.it && usedItems.has(c.it.id)) && !(c.fx && rFix[c.fx.i].changed)
        && !(c.colour && colours >= 1) && !(c.kind === "fix" && fixCount >= 2) && (kinds[c.kind] || 0) < (c.kind === "fix" ? 2 : c.kind === "remove" ? 2 : 1));
      if (!pool.length) return null;
      const w = pool.map(c => pref[c.hard] * (c.kind === "fix" ? 1.6 : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
      return pool[pool.length - 1];
    };
    const nameOf = it => `${it.e} ${it.name}`;
    let guard = 0;
    // plan a change, check it's well apart from the others, and only then apply it
    while (diffs.length < count && guard++ < 200) {
      const c = takeWeighted(); if (!c) break; c.taken = true;
      let d = null, commit = null;
      if (c.kind === "fix") {
        const fx = rFix[c.fx.i], ch = FIX[fx.t].changes[c.ci], p2 = clone(fx.p), h = ch.apply(p2) || FIX[fx.t].hit(p2);
        if (!h) continue;
        d = { desc: ch.desc, x: h.x, y: h.y, r: Math.max(h.r, 20) };
        commit = () => { fx.p = p2; fx.changed = true; fixCount++; if (ch.colour) colours++; };
      } else if (c.kind === "add") {
        const z = bg.zones[c.zone], pr = rand(scene.zones[c.zone]), s = Math.round(pr[2] * rnd(.95, 1.08));
        const pos = place(bg, c.zone, z, s, right.filter(x => !x.gone), obstacles); if (!pos) continue;
        d = { desc: `An extra ${pr[0]} ${pr[1]} on one side`, x: pos.x, y: pos.y, r: Math.max(s * .7, 22) };
        commit = () => right.push({ id: right.length, e: pr[0], name: pr[1], s, flip: false, hue: 0, zone: c.zone, x: pos.x, y: pos.y, added: true });
      } else {
        const it = right[c.it.id], at = { x: it.x, y: it.y, r: Math.max(it.s * .7, 22) };
        if (c.kind === "remove") { d = { desc: `The ${nameOf(it)} is missing on one side`, ...at }; commit = () => { it.gone = true; }; }
        if (c.kind === "flip") { d = { desc: `The ${nameOf(it)} faces the other way`, ...at }; commit = () => { it.flip = !it.flip; }; }
        if (c.kind === "size") { const ns = Math.round(it.s * (level >= 2 ? 1.32 : 1.45)); d = { desc: `The ${nameOf(it)} is bigger`, x: it.x, y: it.y, r: Math.max(ns * .7, 22) }; commit = () => { it.s = ns; }; }
        if (c.kind === "swap") {
          const pool = scene.zones[it.zone].filter(p => p[0] !== it.e && Math.abs(p[2] - it.s) <= 10 && !right.some(o => o.e === p[0] && !o.gone));
          if (!pool.length) continue; const pr = rand(pool);
          d = { desc: `The ${nameOf(it)} became a ${pr[0]} ${pr[1]}`, ...at };
          commit = () => { it.e = pr[0]; it.name = pr[1]; it.fl = !!(pr[3] && pr[3].includes("f")); it.flip = false; };
        }
        if (c.kind === "move") {
          for (let k = 0; k < 30 && !d; k++) {
            const a = Math.random() * Math.PI * 2, dist = level >= 2 ? rnd(26, 34) : rnd(34, 46), nx = it.x + Math.cos(a) * dist, ny = it.y + Math.sin(a) * dist * .5, z = bg.zones[it.zone];
            if (nx < z.x[0] - 10 || nx > z.x[1] + 10 || ny < z.y[0] - 6 || ny > z.y[1] + 6) continue;
            if (free(nx, ny, it.s / 2, right.filter(o => o !== it && !o.gone), obstacles)) {
              d = { desc: `The ${nameOf(it)} has moved`, x: f1((it.x + nx) / 2), y: f1((it.y + ny) / 2), r: Math.max(dist * .7 + it.s * .4, 26) };
              commit = () => { it.x = f1(nx); it.y = f1(ny); };
            }
          }
          if (!d) continue;
        }
        const base = commit; commit = () => { base(); usedItems.add(c.it.id); };
      }
      // keep changes apart so one click can't match two of them
      if (diffs.some(o => Math.hypot(o.x - d.x, o.y - d.y) < Math.max(o.r, d.r) + 6)) continue;
      commit(); kinds[c.kind] = (kinds[c.kind] || 0) + 1; diffs.push(d);
    }
    return { svg: bg.svg, left: { items, fixtures }, right: { items: right, fixtures: rFix }, diffs };
  }

  function render(sc, side, id) {
    const half = sc[side];
    const fx = half.fixtures.map(f => FIX[f.t].draw(f.p)).join("");
    const props = half.items.filter(it => !it.gone).slice().sort((a, b) => (a.y + a.s / 2) - (b.y + b.s / 2)).map(it =>
      `<g transform="translate(${it.x} ${it.y})${it.flip ? " scale(-1 1)" : ""}"${it.hue ? ` filter="url(#hue-${id})"` : ""}><text font-size="${it.s}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--emoji)">${it.e}</text></g>`).join("");
    return `<svg viewBox="0 0 ${SPOT_VW} ${SPOT_VH}" class="spotsvg" id="${id}" role="img" aria-label="Scene ${side === "left" ? "A" : "B"}"><defs><filter id="hue-${id}"><feColorMatrix type="hueRotate" values="150"/></filter></defs>${sc.svg.replace(/id="(g\w+)"/g, `id="$1-${id}"`).replace(/url\(#(g\w+)\)/g, `url(#$1-${id})`)}${fx}${props}<g class="marks"></g></svg>`;
  }
  return { make, render };
})();

// Photo pairs: a = the original, b = the edited copy, both 4:3 and drawn into the same 400×300 box
// as the generated scenes, so clicks, hints and circles work the same way.
const spotImg = k => (typeof SPOT_IMAGES !== "undefined" && SPOT_IMAGES[k]) || "";
const spotPhotoSvg = (ph, side, id) => `<svg viewBox="0 0 ${SPOT_VW} ${SPOT_VH}" class="spotsvg" id="${id}" role="img" aria-label="Photo ${side === "left" ? "A" : "B"}"><image href="${spotImg(side === "left" ? ph.a : ph.b)}" width="${SPOT_VW}" height="${SPOT_VH}" preserveAspectRatio="xMidYMid slice"/><g class="marks"></g></svg>`;

GAME_DEFS.spot = {
  id: "spot", name: "Spot the Difference", icon: "🔎", color: "#1f8fe0", isNew: true,
  desc: "Two scenes, a handful of sneaky changes. Call them out!",
  tag: "Find the changes.",
  rules: ["Two scenes look the same, but <b>one has 5 sneaky changes</b> (6 in the tricky rounds).",
          "Call out what's different and where. The host clicks it to circle it. Find them all before the clock runs out!"],
  keys: [["Click", "Mark a change"], ["1–6", "Mark from host list (group mode)"], ["H", "Hint"], ["Space", "Reveal / Next"]],
  create() {
    let sc, scene, phase, found, remain, lastTick, level, n = 0, hinted = 0, missLogged;
    const marks = (d, cls) => {
      ["spotA", "spotB"].forEach(id => { const g = $(`#${id} .marks`); if (!g) return;
        g.insertAdjacentHTML("beforeend", `<g class="smark ${cls}"><circle cx="${d.x}" cy="${d.y}" r="${d.r}" class="sm-under"/><circle cx="${d.x}" cy="${d.y}" r="${d.r}" class="sm-over"/></g>`); });
    };
    const dots = () => {
      const el = $("#sdots"); if (!el) return;
      el.innerHTML = `<span class="note">Found</span>` + sc.diffs.map((_, i) => `<span class="sdot ${found.has(i) ? "on" : ""}">${found.has(i) ? "✓" : ""}</span>`).join("") + `<b>${found.size} / ${sc.diffs.length}</b>`;
    };
    const hostList = () => Host.set({ game: "Spot the Difference", answer: `${found.size} of ${sc.diffs.length} found`,
      detail: sc.diffs.map((d, i) => `${found.has(i) ? "✅" : `${i + 1}.`} ${d.desc}`).join("\n") });
    const controls = () => {
      const c = App.controlsEl;
      c.innerHTML = phase === "play"
        ? `<span class="note shint">👆 Click where the team spots a change</span><button class="btn" data-s="hint">💡 Hint <kbd>H</kbd></button><button class="btn primary big" data-s="reveal">👀 Reveal <kbd>Space</kbd></button>`
        : `<button class="btn primary big" data-s="next">Next ➜ <kbd>Space</kbd></button>`;
      $$("[data-s]", c).forEach(b => b.onclick = () => act(b.dataset.s));
    };
    const bar = () => {
      const b = $("#sbar"); if (!b) return;
      b.style.visibility = phase === "play" ? "visible" : "hidden";
      b.querySelector("i").style.width = clamp(remain / SPOT_SECS, 0, 1) * 100 + "%";
      b.classList.toggle("low", remain <= 10); $("#ssec").textContent = phase === "play" ? Math.ceil(remain) + "s" : "";
    };
    const mark = (i) => {
      if (phase !== "play" || found.has(i) || !sc.diffs[i]) return false;
      found.add(i); marks(sc.diffs[i], "found"); Sound.good(); App.result(true, 1); dots(); hostList();
      App.toast(`✅ ${sc.diffs[i].desc}`);
      if (found.size === sc.diffs.length) finish(true);
      return true;
    };
    const finish = (all) => {
      phase = "revealed";
      sc.diffs.forEach((d, i) => { if (!found.has(i)) marks(d, "missed"); });
      if (!all && found.size < sc.diffs.length && !missLogged) { missLogged = true; App.result(false); }
      $("#smsg").innerHTML = all ? `<div class="msg good">🎉 All ${sc.diffs.length} found${remain > 0 ? ` with ${Math.ceil(remain)}s to spare` : ""}!</div>`
        : `<div class="msg">${found.size} of ${sc.diffs.length} found. The orange circles show the rest.</div>`;
      if (sc.photo && sc.photo.credit) $("#smsg").insertAdjacentHTML("beforeend", `<div class="note" style="font-size:1.1rem">📷 ${esc(sc.photo.credit)}</div>`);
      Sound.chime();
      bar(); controls(); hostList();
    };
    const onClick = (e) => {
      if (phase !== "play") return;
      const svg = e.currentTarget, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      let best = -1, bd = 1e9;
      sc.diffs.forEach((d, i) => { if (found.has(i)) return; const dist = Math.hypot(d.x - p.x, d.y - p.y); if (dist <= d.r + 12 && dist < bd) { bd = dist; best = i; } });
      if (best >= 0) mark(best);
      else { Sound.click(); ["spotA", "spotB"].forEach(id => { const g = $(`#${id} .marks`); if (g) { g.insertAdjacentHTML("beforeend", `<text x="${p.x}" y="${p.y}" class="smiss" text-anchor="middle" dominant-baseline="central">✕</text>`); const t = g.lastElementChild; setTimeout(() => t.remove(), 700); } }); }
    };
    const hint = () => {
      if (phase !== "play") return;
      const left = sc.diffs.map((d, i) => i).filter(i => !found.has(i)); if (!left.length) return;
      const d = sc.diffs[rand(left)]; hinted++;
      const ox = (Math.random() - .5) * 40, oy = (Math.random() - .5) * 30;
      ["spotA", "spotB"].forEach(id => { const g = $(`#${id} .marks`); if (g) { g.insertAdjacentHTML("beforeend", `<circle cx="${d.x + ox}" cy="${d.y + oy}" r="${d.r + 46}" class="shintc"/>`); const c = g.lastElementChild; setTimeout(() => c.remove(), 2600); } });
      Sound.click(); App.toast("💡 Look around the glowing area");
    };
    const act = (a) => {
      if (a === "hint") hint();
      else if (a === "reveal" && phase === "play") finish(false);
      else if (a === "next" && phase === "revealed") App.nextRound();
    };
    return {
      mount(stage) {
        stage.innerHTML = `<div class="cat" id="scat"></div>
          <div class="spotWrap"><div class="spotPanel" id="spA"></div><div class="spotPanel" id="spB"></div></div>
          <div class="spotBar"><div id="sdots" class="sdots"></div><div style="display:flex;align-items:center;gap:.8rem"><div class="roundbar" id="sbar" style="width:22rem;margin:0"><i></i></div><b id="ssec" style="font-size:1.6rem;min-width:3.4rem"></b></div></div>
          <div id="smsg" class="smsg"></div>`;
      },
      round() {
        level = n === 0 ? 0 : n === 1 ? 1 : 2; n++;
        const photos = typeof SPOT_PHOTOS !== "undefined" ? SPOT_PHOTOS.filter(x => spotImg(x.a) && spotImg(x.b)) : [];
        if (photos.length) {
          // real photo pairs (src/content/spot-photos.js, built by tools/spot) take priority over the drawn scenes
          const ph = App.deck("spot-photo", photos, x => x.id).next();
          scene = { name: ph.name }; sc = { photo: ph, diffs: ph.diffs.map(d => ({ ...d })) };
        } else {
          scene = App.deck("spot", xmasPick(SPOT_SCENES, XMAS_SPOT_SCENES), x => x.id).next();
          let tries = 0; do { sc = SpotKit.make(scene, level); } while (sc.diffs.length < (level >= 2 ? 6 : 5) && ++tries < 12);
        }
        found = new Set(); phase = "play"; remain = SPOT_SECS; lastTick = 99; missLogged = false; hinted = 0;
        const draw = (side, id) => sc.photo ? spotPhotoSvg(sc.photo, side, id) : SpotKit.render(sc, side, id);
        $("#spA").innerHTML = draw("left", "spotA"); $("#spB").innerHTML = draw("right", "spotB");
        ["spotA", "spotB"].forEach(id => $("#" + id).addEventListener("pointerdown", onClick));
        $("#scat").textContent = sc.photo ? `${scene.name} · find ${sc.diffs.length}` : `${scene.name} · ${level === 0 ? "Warm-up" : level === 1 ? "Getting trickier" : "Tricky"} · find ${sc.diffs.length}`;
        $("#smsg").innerHTML = "";
        dots(); bar(); controls(); hostList();
        App.setStatus(`<span class="ptsbadge">1 pt each</span>`);
      },
      frame(dt) {
        if (phase !== "play") return;
        remain -= dt / 1000;
        const s = Math.ceil(remain); if (s <= 5 && s > 0 && s < lastTick) { lastTick = s; Sound.tick(); }
        if (remain <= 0) { remain = 0; App.toast("⏰ Time! Here's what you missed"); finish(false); }
        bar();
      },
      onSpace() { act(phase === "play" ? "reveal" : "next"); },
      onSkip() { App.nextRound(true); },
      onHint() { hint(); },
      onKey(k) {
        if (phase === "play" && /^[1-6]$/.test(k)) { mark(+k - 1); return true; }
        if (k === "r") { act("reveal"); return true; }
        if (k === "enter") { this.onSpace(); return true; }
        return false;
      },
      pickingNumbers: () => phase === "play" && !(App.session && App.session.teams),
      destroy() {},
    };
  },
};

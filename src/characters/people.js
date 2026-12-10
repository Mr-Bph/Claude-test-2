
/* =====================================================================
   CAST: one config object per teammate (keys match TEAM ids in content/team-streak.js).
   Parts are picked from the library in rig/rig.js. Likeness comes from 2–3 pushed traits:
   hair, facial hair, glasses and one accessory or outfit detail.
   ===================================================================== */
const PEOPLE = {
  blake: { name: "Blake", skin: "#f2c3a0",
    hair: { front: "swept", color: "#b65b30" }, brows: { color: "#a4502a", weight: 1 },
    beard: { style: "full", color: "#b65b30" }, glasses: { style: "rect", color: "#1d1b22" },
    outfit: { top: "#232227", style: "tee", pants: "#3c4b66", shoes: "#2b2a30" }, accessories: [] },
  michelle: { name: "Michelle", skin: "#f0c1a1",
    hair: { front: "curly", back: "curlyLong", color: "#5c3a27" }, brows: { color: "#4a2e20", weight: .85 },
    glasses: { style: "rect", color: "#1d1b22" },
    outfit: { top: "#26252b", style: "tee", pants: "#2e3442", shoes: "#3a3540" }, accessories: [] },
  nino: { name: "Nino", skin: "#e2b28c",
    hair: { front: "crop", color: "#231915" }, brows: { color: "#231915", weight: 1.05 },
    outfit: { top: "#2c2c31", style: "tee", pants: "#3b4a63", shoes: "#26252b" }, accessories: [] },
  sunila: { name: "Sunila", skin: "#c48a63",
    hair: { front: "bun", back: "bun", color: "#1d1411" }, brows: { color: "#1d1411", weight: .8, arch: true },
    glasses: { style: "round", color: "#c3aed8" },
    outfit: { top: "#f6f3ee", style: "trim", trim: "#17151a", pants: "#2b2a30", shoes: "#17151a" }, accessories: [] },
  karl: { name: "Karl", skin: "#eebf9b",
    hair: { front: "quiff", color: "#3b2a20" }, brows: { color: "#33241b", weight: .95 },
    beard: { style: "stubbleMo", color: "#3b2a20" }, glasses: { style: "thin", color: "#55535b" },
    outfit: { top: "#d8b98d", style: "jumper", pants: "#3c4b66", shoes: "#4a3a2c" }, accessories: [] },
  stirling: { name: "Stirling", skin: "#f1c6a7",
    hair: { front: "bald", color: "#8f8f8f" }, brows: { color: "#7d7670", weight: .95 },
    beard: { style: "long", color: "#9b9a98" },
    outfit: { top: "#1f1f23", style: "tee", pants: "#2c2f38", shoes: "#1f1f23" }, accessories: [] },
  adam: { name: "Adam", skin: "#ebbc96",
    hair: { front: "capBack", color: "#2a1f18", cap: "#707074" }, brows: { color: "#2a1f18", weight: 1 },
    beard: { style: "mo", color: "#2a1f18" },
    outfit: { top: "#1f1f23", style: "tee", pants: "#3b4a63", shoes: "#e9e6e1" }, accessories: [] },
};

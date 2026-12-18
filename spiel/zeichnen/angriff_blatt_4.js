// Entwurf: Angriff nach vorn und hinten in Blickrichtung (statt waagerecht zur Seite). Aufruf: node spiel/zeichnen/angriff_blatt_4.js
const path = require("path"), assert = require("assert");
const { schreibe } = require("./png.js");
const { B, H, palette, bogenarm, ganz, POSEN, HALTUNG, HOCH, links, stern } = require("./kampf.js");

// Alle Werte für den Arm links im Bild; rechts im Bild wird gespiegelt.
// vor: Arm liegt über der Figur (näher an der Kamera) oder dahinter. kurz/dick/mass = Verkürzung.
const PHASEN = {
  vorn: [
    { name: "Ausholen", fig: { dy: 5, kopf: [1, 1] }, arm: { aus: 138, knick: 22, kurz: .85, dick: .9, mass: .9, klinge: -112, vor: false } },
    { name: "Treffer", fig: { dy: 8, kopf: [0, 4], knie: [-4, 6] }, arm: { aus: -24, knick: -20, dx: 3, kurz: .85, dick: 1.45, mass: 1.45, klinge: 48, vor: true },
      bogen: [[17, 40], [20, 76], [54, 92]], blitz: true },
    { name: "Ausschwingen", fig: { dy: 7, kopf: [1, 3], knie: [-4, 5] }, arm: { aus: -50, knick: -8, dx: 6, kurz: .95, dick: 1.25, mass: 1.2, klinge: 12, vor: true },
      bogen: [[30, 76], [46, 92], [70, 86]] }
  ],
  hinten: [
    { name: "Ausholen", fig: { dy: 5, kopf: [-1, 0] }, arm: { aus: 122, knick: 24, kurz: .9, dick: 1.2, mass: 1.15, klinge: -112, vor: true } },
    { name: "Treffer", fig: { dy: 7, kopf: [0, -2], knie: [-5, 5] }, arm: { aus: 118, knick: 30, dx: 2, kurz: .55, dick: .8, mass: .75, klinge: -52, vor: false },
      bogen: [[12, 46], [14, 10], [52, 12]], blitz: true },
    { name: "Ausschwingen", fig: { dy: 7, kopf: [1, -1], knie: [-4, 5] }, arm: { aus: -82, knick: -14, dx: 2, kurz: 1.05, dick: .85, mass: .9, klinge: -35, vor: false },
      bogen: [[12, 30], [40, 72], [78, 62]] }
  ]
};
const BEREIT = { aus: 14, knick: -20 }; // der andere Dolch an der Hüfte

function sichel(b, [p0, p1, p2]) { // Schwungbogen: in der Mitte breit, an den Enden spitz
  const setze = (x, y, c) => { x = Math.round(x) + 48; y = Math.round(y); if (x >= 0 && y >= 0 && x < B && y < H) b[y * B + x] = c; };
  for (let t = 0; t <= 1; t += .005) {
    const q = i => (1 - t) * (1 - t) * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i], d = i => 2 * (1 - t) * (p1[i] - p0[i]) + 2 * t * (p2[i] - p1[i]);
    const l = Math.hypot(d(0), d(1)), nx = -d(1) / l, ny = d(0) / l, breit = 2.4 * Math.sin(Math.PI * t);
    for (let s = -breit; s <= breit; s += .5) setze(q(0) + nx * s, q(1) + ny * s, Math.abs(s) > breit - 1 ? "ffe296" : "ffffff");
  }
}
const ueber = (unten, oben) => oben.forEach((c, i) => { if (c) unten[i] = c; });

function bild(ansicht, phase, seite) { // seite: 0 = Arm links im Bild, 1 = rechts
  const m = seite ? -1 : 1, sx = x => seite ? 95 - x : x, a = phase.arm;
  const figur = ganz(ansicht, { ...HALTUNG[ansicht], ...phase.fig }, []);
  const b = Array(B * H).fill(null), dy = phase.fig.dy;
  const schlag = ziel => bogenarm(ziel, seite, { ...a, dx: (a.dx || 0) * m, dy, klinge: seite ? 180 - a.klinge : a.klinge, waffe: seite ? HOCH : links });
  const ruhe = ziel => bogenarm(ziel, 1 - seite, { ...BEREIT, dy, waffe: seite ? links : HOCH });
  let hand;
  const spur = () => { if (phase.bogen) sichel(b, phase.bogen.map(([x, y]) => [sx(x), y])); };
  if (!a.vor) { spur(); hand = schlag(b); }
  if (ansicht === "hinten") ruhe(b);
  ueber(b, figur);
  if (ansicht === "vorn") ruhe(b);
  if (a.vor) { spur(); hand = schlag(b); }
  ueber(b, figur.map((c, i) => Math.floor(i / B) < 48 + dy && a.aus > 0 ? c : null)); // Kopf vor dem hoch erhobenen Arm
  if (phase.blitz) { const w = (seite ? 180 - a.klinge : a.klinge) * Math.PI / 180, l = 17 * a.mass; stern(b, [Math.round(hand[0] + Math.cos(w) * l), Math.round(hand[1] + Math.sin(w) * l)], 5, "ffffff", "ffe296"); }
  return b;
}

module.exports = { PHASEN, BEREIT, bild };
if (require.main === module) {
// Zeilen: rechter Dolch und linker Dolch, je vorn und hinten (von hinten liegt die rechte Hand rechts im Bild)
const zeilen = [["vorn", 0], ["vorn", 1], ["hinten", 1], ["hinten", 0]].map(([a, s]) => [POSEN[a].Kampf, ...PHASEN[a].map(p => bild(a, p, s))]);

const Z = 4, ZB = 160, SP = zeilen[0].length;
const blatt = { w: ZB * SP * Z, h: H * zeilen.length * Z, d: Buffer.alloc(ZB * SP * Z * H * zeilen.length * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v) * blatt.w + x * Z + u) * 4); };
for (let y = 0; y < H * zeilen.length; y++) for (let x = 0; x < ZB * SP; x++) punkt(x, y, x % ZB === 0 || y % H === 0 ? "5f7f5f" : y % H === 140 ? "6f9a6f" : "7fa97f");
zeilen.forEach((z, j) => z.forEach((b, i) => b.forEach((c, k) => { if (!c) return; const x = k % B - (B - ZB) / 2, y = Math.floor(k / B);
  assert(palette.has(c), "fremde Farbe " + c); assert(x >= 0 && x < ZB, "Zeile " + j + " Spalte " + i + " außerhalb der Zelle");
  punkt(i * ZB + x, j * H + y, c); })));
schreibe(path.join(__dirname, "ninja_angriff_blatt_4.png"), blatt);
console.log("fertig:", blatt.w + "x" + blatt.h);
}

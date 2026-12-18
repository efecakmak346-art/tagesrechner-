// Animationsbilder aus den freigegebenen Teilen (design3.js). Aufruf: node spiel/zeichnen/animation.js
// Ergebnis: spiel/grafik/ninja_lauf_{unten,oben,seite}.png
// Spalten 0-3 Stehen (Atmen), 4-7 Laufen. Zeilen: Augen offen, halb, zu. Jedes Bild 96×144, doppelt groß gespeichert.
const path = require("path"), fs = require("fs"), assert = require("assert");
const { lies, schreibe } = require("./png.js");
const D = require("./design3.js");
const { W, H } = D;
const NEU = path.join(__dirname, "../grafik");

const setze = (b, x, y, c) => { b[y * W + x] = c; };

// ---------- Posen ----------
const WELLE = i => i * Math.PI / 2;
function poseGerade(i, hinten) { // vorn und hinten
  if (i < 4) return { ...D.RUHE, dy: i >= 2 ? 1 : 0, schwanz: [[0, 0], [-1, 0], [-2, -1], [-1, 0]][i],
    wehen: { amp: 1.2, phase: WELLE(i), hoch: 0 } };
  const p = i - 4;
  return {
    dy: p % 2 ? -2 : 0,                                      // Körper hebt sich im Durchschwung
    lift: [[0, 4], [0, 9], [4, 0], [9, 0]][p],               // [linker, rechter Fuß]
    arme: [[[-7, -1], [4, 1]], [[-3, 0], [2, 0]], [[4, -1], [-7, 1]], [[2, 0], [-3, 0]]][p], // [dy, dx] je Hand, gegen die Beine
    schwanz: [[-4, 0], [0, -3], [4, 0], [0, -3]][p],
    wehen: { amp: 1.2, phase: WELLE(p), hoch: hinten ? 0 : 0.5 },
    haar: [0, 0]
  };
}
function poseSeite(i) {
  if (i < 4) return { ...D.SEITE_RUHE, dy: i >= 2 ? 1 : 0, schwanz: [[0, 0], [-1, 0], [-2, -1], [-1, 0]][i],
    wehen: { amp: 1.2, phase: WELLE(i), hoch: 0 }, haar: [[0, 0], [-1, 0], [-1, -1], [0, 0]][i] };
  const p = i - 4;
  const nah = [{ dx: 11, lift: 0, knie: 0 }, { dx: -2, lift: 0, knie: 0 }, { dx: -20, lift: 3, knie: 0 }, { dx: -2, lift: 9, knie: 7 }][p];
  const fern = [{ dx: -8, lift: 3, knie: 0 }, { dx: 6, lift: 9, knie: 7 }, { dx: 23, lift: 0, knie: 0 }, { dx: 6, lift: 0, knie: 0 }][p];
  return {
    dy: p % 2 ? -2 : 0, nah, fern,
    arm: [-6, 4, 16, 6][p], fernArm: [22, 10, -6, 8][p],      // gegen das Bein auf derselben Seite
    schwanz: [[0, -3], [3, 0], [0, 3], [-3, 0]][p],
    wehen: { amp: 1.3, phase: WELLE(p), hoch: 1.2 },
    haar: [[-2, -2], [-3, -3], [-2, -2], [-1, -1]][p]
  };
}

module.exports = { poseGerade, poseSeite };
if (require.main !== module) return;
const LAUF6 = require("./lauf_blatt_6.js"); // vorn und hinten: 12 Laufbilder (Spalten 4-15), Zeilen 3-5 = Rennen

// ---------- Blinzeln: nur wo ein Gesicht zu sehen ist ----------
function blinzeln(b, ansicht, dy, augen) {
  if (!augen) return b;
  const haut = "f6c8a2", lid = "14152a";
  const augenSpalten = ansicht === "unten" ? [[47, 50], [53, 56]] : [[52, 56]];
  for (const [x0, x1] of augenSpalten) for (let x = x0; x <= x1; x++) {
    if (augen === 1) setze(b, x, 28 + dy, lid);                 // halb: Lid eine Zeile tiefer
    else {
      setze(b, x, 27 + dy, haut); setze(b, x, 28 + dy, haut);
      setze(b, x, 29 + dy, lid); setze(b, x, 30 + dy, haut);
    }
  }
  return b;
}

const BILD = {
  unten: (i, augen, rennen) => { if (i >= 4) { const o = { rennen }; return blinzeln(LAUF6.lauf("vorn", i - 4, o), "unten", LAUF6.laufPose("vorn", i - 4, o).p.dy, augen); } const p = poseGerade(i, false); return blinzeln(D.vorn(p), "unten", p.dy, augen); },
  oben: (i, augen, rennen) => i >= 4 ? LAUF6.lauf("hinten", i - 4, { rennen }) : D.hinten(poseGerade(i, true)),
  seite: (i, augen) => { const p = poseSeite(i); return blinzeln(D.rechts(p), "seite", p.dy, augen); }
};

// ---------- Ausgabe und Prüfung ----------
assert.deepStrictEqual(BILD.unten(0, 0), D.vorn(), "erstes Stehbild vorn = freigegebenes Blatt");
assert.deepStrictEqual(BILD.oben(0), D.hinten(), "erstes Stehbild hinten = freigegebenes Blatt");
assert.deepStrictEqual(BILD.seite(0, 0), D.rechts(), "erstes Stehbild Seite = freigegebenes Blatt");

const farben = new Set(["ffffff", "2b2344", "611b32"]);
for (const f of fs.readdirSync(path.join(__dirname, "../../grafik")).filter(f => f.startsWith("held_ninja_"))) {
  const p = lies(path.join(__dirname, "../../grafik", f));
  for (let i = 0; i < p.d.length; i += 4) if (p.d[i + 3] > 127) farben.add(p.d.toString("hex", i, i + 3));
}
fs.mkdirSync(NEU, { recursive: true });
for (const [name, male] of Object.entries(BILD)) {
  const sp = name === "seite" ? 8 : 16, ze = name === "seite" ? 3 : 6; // vorn/hinten: 12 Laufbilder, Zeilen 3-5 fürs Rennen
  const bild = { w: W * sp * 2, h: H * ze * 2, d: Buffer.alloc(W * sp * 2 * H * ze * 2 * 4) };
  const laufbilder = new Set(), hoehen = [];
  for (let zeile = 0; zeile < ze; zeile++) for (let i = 0; i < sp; i++) {
    const augen = zeile % 3, b = male(i, augen, zeile >= 3);
    if (!zeile && i >= 4) laufbilder.add(b.join());
    if (!zeile) hoehen.push(Math.floor(b.findIndex(c => c) / W) + "-" + Math.max(...b.map((c, k) => c === "120a18" ? Math.floor(k / W) : 0)));
    b.forEach((c, k) => {
      if (!c) return;
      assert(farben.has(c), name + ": fremde Farbe " + c);
      const x = (i * W + k % W) * 2, y = (zeile * H + Math.floor(k / W)) * 2, f = Buffer.from(c + "ff", "hex");
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) f.copy(bild.d, ((y + v) * bild.w + x + u) * 4);
    });
  }
  assert.strictEqual(laufbilder.size, sp - 4, name + ": alle Laufbilder verschieden");
  schreibe(path.join(NEU, "ninja_lauf_" + name + ".png"), bild);
  console.log(name, "Höhe Ohr-Sohle je Bild:", hoehen.join(" "));
}
console.log("fertig: spiel/grafik/ninja_lauf_unten|oben|seite.png");

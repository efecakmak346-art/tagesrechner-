// Streifen für die schrägen Richtungen: Spalten 0-3 Stehen, 4-15 Laufen (wie vorn/hinten). Blatt 8 ist freigegeben.
// node spiel/zeichnen/schraeg_lauf_9.js  ->  godot/grafik/ninja_lauf_schraeg_{unten,oben}.png
const path = require("path"), assert = require("assert");
const { schreibe } = require("./png.js");
const D = require("./design3.js"), L = require("./lauf_blatt_6.js"), A = require("./animation.js"), S = require("./schraeg_blatt_8.js");
const { W, H, kopiere, zieh } = D;

// Laufbeine: Höhe und Knie wie bei Blatt 6, dazu ein Schritt zur Seite (beide schrägen Richtungen gehen nach rechts)
function beine(ansicht, i) {
  return (b, dy) => {
    const beide = [0, 1].map(k => ({ k, q: L.BAHN[ansicht][(i + k * 6) % 12], vor: Math.cos(i * Math.PI / 6 + k * Math.PI) }));
    beide.sort((x, y) => x.q.lift - y.q.lift).forEach(({ k, q, vor }) => {
      const st = k ? D.stiefelR : D.stiefelL, v = k ? -6 : 8, dx = (k ? -3 : 3) + Math.round(6 * vor), fern = (ansicht === "vorn") === (k === 1);
      const farbe = fern ? S.dunkel : c => c;
      kopiere(b, zieh(D.obenWeg(D.richte(k ? D.beinR : D.beinL, 86, 122, null, D.schaft(st, v))), 86, 122, dy, dx, -q.lift, q.knie || 0), 0, 0, farbe);
      kopiere(b, D.stiefelR, Math.round(D.schaft(st, v) - D.schaft(D.stiefelR, 0)) + dx, -q.lift, farbe);
    });
  };
}

for (const [name, male, ansicht, hinten] of [["unten", S.schraegVorn, "vorn", false], ["oben", S.schraegHinten, "hinten", true]]) {
  const bilder = Array.from({ length: 16 }, (_, i) => i < 4 ? male(A.poseGerade(i, hinten))
    : male(L.laufPose(ansicht, i - 4).p, beine(ansicht, i - 4)));
  assert.strictEqual(new Set(bilder.slice(4).map(b => b.join())).size, 12, name + ": 12 verschiedene Laufbilder");
  const bild = { w: W * 16 * 2, h: H * 2, d: Buffer.alloc(W * 16 * 2 * H * 2 * 4) };
  bilder.forEach((t, i) => t.forEach((c, k) => {
    if (!c) return;
    const x = (i * W + k % W) * 2, y = Math.floor(k / W) * 2, f = Buffer.from(c + "ff", "hex");
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) f.copy(bild.d, ((y + v) * bild.w + x + u) * 4);
  }));
  schreibe(path.join(__dirname, "../../godot/grafik/ninja_lauf_schraeg_" + name + ".png"), bild);
}
console.log("fertig: godot/grafik/ninja_lauf_schraeg_unten|oben.png");

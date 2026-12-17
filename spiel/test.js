// Aufruf: node spiel/test.js
const assert = require("assert");
Object.assign(global, require("./engine.js"));
const { augenZeile, neuerHeld, bewegeHeld, TEMPO } = require("./held.js");

const lauf = (ein, sek, h = neuerHeld(480, 300)) => {
  for (let i = 0; i < sek * 60; i++) bewegeHeld(h, ein, 1 / 60);
  return h;
};
assert(Math.abs(lauf({ rechts: true }, 1).x - (480 + TEMPO)) < 0.01);
const schraeg = lauf({ rechts: true, unten: true }, 0.5); // schräg nicht schneller
assert(Math.abs(Math.hypot(schraeg.x - 480, schraeg.y - 300) - TEMPO / 2) < 0.01);
const l = lauf({ links: true }, 10);
assert(l.blick === "links");
assert.strictEqual(lauf({ oben: true }, 0.1, l).blick, "oben");
assert.strictEqual(lauf({ links: true, unten: true }, 0.1, l).blick, "links");
assert(!lauf({}, 0.1, l).laeuft);
assert.strictEqual(faktor(1920, 1080, 1), 2);
assert.strictEqual(faktor(400, 300, 1), 1);
// Blinzeln: alle 2 bis 5 Sekunden, Ablauf offen-halb-zu-halb-offen
for (const z of [0, 0.999]) {
  const h = neuerHeld(480, 300, () => z), starts = [], folge = [];
  let vorher = 0;
  for (let i = 0; i < 1200; i++) {
    bewegeHeld(h, {}, 1 / 60);
    const a = augenZeile(h);
    if (a && !vorher) starts.push(h.zeit);
    if (a !== vorher) folge.push(a);
    vorher = a;
  }
  const pause = starts[1] - starts[0];
  assert(pause > 2 && pause < 5.3, "Pause " + pause);
  assert.deepStrictEqual(folge.slice(0, 4), [1, 2, 1, 0]);
}
// ---------- Welt ----------
global.KACHEL = 48;
const W = require("./welt.js");
assert(W.KARTE.length === W.WELT_H && W.KARTE.every(z => z.length === W.WELT_B));
assert(W.frei(W.START.x, W.START.y), "Start ist frei");
// Jede Wand-Art hält den Helden auf, und er steht danach bündig davor
for (const zeichen of ["K", "H", "W", "R", "M", "D", "S", "B"]) {
  let ok = false;
  for (let y = 1; y < W.WELT_H && !ok; y++) for (let x = 1; x < W.WELT_B - 1 && !ok; x++) {
    if (W.KARTE[y][x] !== zeichen || W.FEST[W.kachel(x - 1, y)]) continue;
    const h = neuerHeld((x - 0.5) * 48, (y + 0.7) * 48);
    assert(W.frei(h.x, h.y));
    for (let i = 0; i < 60; i++) bewegeHeld(h, { rechts: true }, 1 / 60, W.frei);
    assert(h.x <= x * 48 - 14 + 0.01 && h.x > x * 48 - 16, zeichen + " hält nicht: " + h.x);
    ok = true;
  }
  if (!ok) { // nur von unten erreichbar
    for (let y = 0; y < W.WELT_H && !ok; y++) for (let x = 1; x < W.WELT_B && !ok; x++) if (W.KARTE[y][x] === zeichen && !W.FEST[W.kachel(x, y + 1)]) {
      const h = neuerHeld((x + 0.5) * 48, (y + 1.6) * 48);
      for (let i = 0; i < 60; i++) bewegeHeld(h, { oben: true }, 1 / 60, W.frei);
      assert(h.y >= (y + 1) * 48 + 13.99 && h.y < (y + 1) * 48 + 16, zeichen + " hält nicht: " + h.y);
      ok = true;
    }
  }
  assert(ok, "keine Stelle für " + zeichen);
}
// Alle wichtigen Orte sind zu Fuß erreichbar, und man kommt nicht aus der Welt
const offen = [[Math.floor(W.START.x / 48), Math.floor(W.START.y / 48)]], da = new Set([offen[0].join()]);
while (offen.length) {
  const [x, y] = offen.pop();
  for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (!W.FEST[W.kachel(a, b)] && !da.has(a + "," + b)) { da.add(a + "," + b); offen.push([a, b]); }
}
for (const [name, ort] of Object.entries({ Hochebene: "10,4", "Haus 1": "5,18", "Haus 2": "19,18", "Haus 3": "27,31", "Brücke": "37,20", Ostwiese: "44,12", Ruine: "29,16" }))
  assert(da.has(ort), name + " nicht erreichbar");
// Maßstab: jede Tür und jede Klippenfront mindestens 3 Kacheln hoch
for (let x = 0; x < W.WELT_B; x++) for (const z of ["D", "K"]) {
  let n = 0;
  for (let y = 0; y <= W.WELT_H; y++) {
    if (y < W.WELT_H && W.KARTE[y][x] === z) n++;
    else { assert(n === 0 || n >= 3, z + " in Spalte " + x + " nur " + n + " hoch"); n = 0; }
  }
}
assert([...da].every(p => { const [x, y] = p.split(",").map(Number); return x >= 0 && y >= 0 && x < W.WELT_B && y < W.WELT_H; }));
// Kamera: folgt, bleibt in der Welt, ganze Pixel
Object.assign(global, { WELT_B: W.WELT_B, WELT_H: W.WELT_H });
assert.deepStrictEqual(W.kamera({ x: 0, y: 0 }), { x: 0, y: 0 });
assert.deepStrictEqual(W.kamera({ x: 9999, y: 9999 }), { x: 48 * 48 - 960, y: 38 * 48 - 540 });
assert.deepStrictEqual(W.kamera({ x: 960.4, y: 700.6 }), { x: 480, y: 371 });
// Zeichenreihenfolge: wer weiter unten steht, liegt davor; das Original bleibt unverändert
const { sortiere } = require("./licht.js"), liste = [{ y: 9, n: "a" }, { y: 2, n: "b" }, { y: 5, n: "c" }];
assert.strictEqual(sortiere(liste).map(d => d.n).join(""), "bca");
assert.strictEqual(liste[0].n, "a");
console.log("alle Tests ok");

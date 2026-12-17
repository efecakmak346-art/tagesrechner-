// Aufruf: node spiel/test.js
const assert = require("assert");
Object.assign(global, require("./engine.js"));
const { augenZeile, neuerHeld, bewegeHeld, FUSS_X, FUSS_Y, TEMPO } = require("./held.js");

const lauf = (ein, sek, h = neuerHeld(480, 300)) => {
  for (let i = 0; i < sek * 60; i++) bewegeHeld(h, ein, 1 / 60);
  return h;
};
assert(Math.abs(lauf({ rechts: true }, 1).x - (480 + TEMPO)) < 0.01);
const schraeg = lauf({ rechts: true, unten: true }, 0.5); // schräg nicht schneller
assert(Math.abs(Math.hypot(schraeg.x - 480, schraeg.y - 300) - TEMPO / 2) < 0.01);
const l = lauf({ links: true }, 10);
assert(l.x === FUSS_X && l.blick === "links");
assert(lauf({ oben: true }, 10).y === FUSS_Y);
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
console.log("alle Tests ok");

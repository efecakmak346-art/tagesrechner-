// Held: Bewegung und Zeichnen der Ninja-Bilder (erzeugt von zeichnen/animation.js).
// Je Richtung ein Streifen: Spalten 0-3 Stehen, 4-7 Laufen; Zeilen: Augen offen, halb, zu.
var HELD_B = 96, HELD_H = 144, FUSS_X = 48, FUSS_Y = 140;
var TEMPO = 170; // Pixel pro Sekunde, etwa 3,5 Kacheln
// Der stehende Fuß wandert 15,5 px je Laufbild: 15.5 / TEMPO, dann rutschen die Füße nicht.
var LAUF_BILD = 15.5 / TEMPO, STEH_BILD = 0.325, BLINZELN = 0.18;

function neuerHeld(x, y, zufall) {
  zufall = zufall || Math.random;
  return { x: x, y: y, blick: "unten", laeuft: false, lauf: 0, zeit: 0, zufall: zufall, blinzelAb: 2 + zufall() * 3 };
}

// Welche Augen-Zeile: 0 offen, 1 halb, 2 zu. Ablauf: halb, zu, halb.
function augenZeile(h) {
  var d = h.zeit - h.blinzelAb;
  if (d < 0 || d >= BLINZELN) return 0;
  return d < 0.05 || d >= 0.13 ? 1 : 2;
}

// x/y ist der Punkt zwischen den Füßen.
function bewegeHeld(h, ein, dt) {
  var dx = (ein.rechts ? 1 : 0) - (ein.links ? 1 : 0);
  var dy = (ein.unten ? 1 : 0) - (ein.oben ? 1 : 0);
  var laenge = Math.sqrt(dx * dx + dy * dy);
  h.zeit += dt;
  if (h.zeit >= h.blinzelAb + BLINZELN) h.blinzelAb = h.zeit + 2 + h.zufall() * 3;
  h.laeuft = laenge > 0;
  h.lauf = h.laeuft ? h.lauf + dt : 0;
  if (!h.laeuft) return;
  if (dx) h.blick = dx < 0 ? "links" : "rechts"; // schräg zählt die Seite
  else h.blick = dy < 0 ? "oben" : "unten";
  // Ränder so, dass auch das gespiegelte Bild ganz sichtbar bleibt.
  h.x = Math.max(FUSS_X, Math.min(BREITE - FUSS_X, h.x + dx / laenge * TEMPO * dt));
  h.y = Math.max(FUSS_Y, Math.min(HOEHE - (HELD_H - FUSS_Y), h.y + dy / laenge * TEMPO * dt));
}

// Lädt die drei Streifen (links ist die gespiegelte Seite). fehler() meldet eine fehlende Datei.
function ladeHeld(fehler) {
  var bilder = {};
  ["unten", "oben", "seite"].forEach(function (name) {
    var img = new Image();
    img.onerror = function () { fehler(img.src); };
    img.src = "grafik/ninja_lauf_" + name + ".png";
    bilder[name] = img;
  });
  return bilder;
}

function zeichneHeld(ctx, h, bilder) {
  var img = bilder[h.blick === "links" || h.blick === "rechts" ? "seite" : h.blick];
  var spalte = h.laeuft ? 4 + Math.floor(h.lauf / LAUF_BILD) % 4 : Math.floor(h.zeit / STEH_BILD) % 4;
  ctx.save();
  ctx.translate(Math.round(h.x), Math.round(h.y));
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (h.blick === "links") ctx.scale(-1, 1);
  // Die Dateien sind doppelt groß (2×2-Blöcke): halbe Größe ist verlustfrei.
  if (img.complete && img.naturalWidth) {
    ctx.drawImage(img, spalte * HELD_B * 2, augenZeile(h) * HELD_H * 2, HELD_B * 2, HELD_H * 2, -FUSS_X, -FUSS_Y, HELD_B, HELD_H);
  }
  ctx.restore();
}

if (typeof module !== "undefined") {
  module.exports = { augenZeile: augenZeile, neuerHeld: neuerHeld, bewegeHeld: bewegeHeld, FUSS_X: FUSS_X, FUSS_Y: FUSS_Y, TEMPO: TEMPO };
}

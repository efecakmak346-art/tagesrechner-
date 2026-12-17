// Held: Bewegung und Zeichnen der Ninja-Bilder (erzeugt von zeichnen/animation.js).
// Je Richtung ein Streifen: Spalten 0-3 Stehen, 4-7 Laufen; Zeilen: Augen offen, halb, zu.
var HELD_B = 96, HELD_H = 144, FUSS_X = 48, FUSS_Y = 140;
var TEMPO = 170; // Pixel pro Sekunde, etwa 3,5 Kacheln
var STEH_BILD = 0.325, BLINZELN = 0.18;

var TEMPO_RENNEN = TEMPO * 1.5, AUSDAUER_WEG = .2, AUSDAUER_HER = .15, AUSDAUER_AB = .15; // Anteil pro Sekunde
var SCHRITT_PX = 15.5; // Weg je Laufbild: das Bild hängt an der Strecke, dann rutschen die Füße nie

function neuerHeld(x, y, zufall) {
  zufall = zufall || Math.random;
  return { x: x, y: y, blick: "unten", laeuft: false, strecke: 0, zeit: 0, weg: [], rennt: false, rTaste: false, ausdauer: 1, steht: 0, zufall: zufall, blinzelAb: 2 + zufall() * 3 };
}

// Welche Augen-Zeile: 0 offen, 1 halb, 2 zu. Ablauf: halb, zu, halb.
function augenZeile(h) {
  var d = h.zeit - h.blinzelAb;
  if (d < 0 || d >= BLINZELN) return 0;
  return d < 0.05 || d >= 0.13 ? 1 : 2;
}

// Blickrichtung mit Spielraum, damit sie bei schrägen Wegen nicht flackert. Genau schräg zählt die Seite.
function blickNach(alt, dx, dy) {
  var seite = alt === "links" || alt === "rechts" ? Math.abs(dx) * 1.2 >= Math.abs(dy) : Math.abs(dx) >= Math.abs(dy) - 1e-9;
  return seite && dx ? (dx < 0 ? "links" : "rechts") : (dy < 0 ? "oben" : "unten");
}

// x/y ist der Punkt zwischen den Füßen. darf(x, y): passt der Fußpunkt dorthin? (welt.js)
// Tasten gehen vor; sonst folgt der Held seinem Weg (h.weg aus pfad.js).
function bewegeHeld(h, ein, dt, darf) {
  h.zeit += dt;
  if (h.zeit >= h.blinzelAb + BLINZELN) h.blinzelAb = h.zeit + 2 + h.zufall() * 3;
  if (ein.rennen && !h.rTaste) h.rennt = !h.rennt && h.ausdauer >= AUSDAUER_AB;
  h.rTaste = !!ein.rennen;

  var dx = (ein.rechts ? 1 : 0) - (ein.links ? 1 : 0);
  var dy = (ein.unten ? 1 : 0) - (ein.oben ? 1 : 0);
  var tasten = dx || dy, weit = (h.rennt ? TEMPO_RENNEN : TEMPO) * dt;
  if (tasten) h.weg = [];
  else if (h.weg.length) {
    dx = h.weg[0].x - h.x; dy = h.weg[0].y - h.y;
    var bis = Math.hypot(dx, dy);
    if (bis <= weit) { weit = bis; h.weg.shift(); }
  }
  var laenge = Math.hypot(dx, dy), vx = h.x, vy = h.y;
  if (laenge > 0) {
    // Erst x, dann y: so gleitet man an Wänden entlang.
    schiebe(h, "x", dx / laenge * weit, darf);
    schiebe(h, "y", dy / laenge * weit, darf);
  }
  var gegangen = Math.hypot(h.x - vx, h.y - vy);
  h.laeuft = gegangen > .3;
  h.strecke = h.laeuft ? h.strecke + gegangen : 0;
  h.steht = h.laeuft || !h.weg.length ? 0 : h.steht + dt;
  if (h.steht > .3) h.weg = []; // hängt fest
  if (laenge > 0 && (h.laeuft || tasten)) h.blick = blickNach(h.blick, dx, dy);
  h.ausdauer = Math.max(0, Math.min(1, h.ausdauer + (h.rennt && h.laeuft ? -AUSDAUER_WEG : AUSDAUER_HER) * dt));
  if (h.ausdauer <= 0) h.rennt = false;
}

// Volle Strecke, sonst pixelweise kürzer, damit man bündig an der Wand steht.
function schiebe(h, achse, weg, darf) {
  for (var s = weg; Math.abs(s) > 0.001; s = Math.abs(s) > 1 ? s - Math.sign(s) : 0) {
    var x = achse === "x" ? h.x + s : h.x, y = achse === "y" ? h.y + s : h.y;
    if (!darf || darf(x, y)) { h.x = x; h.y = y; return; }
  }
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

// Welches Bild der Streifen gerade dran ist
function heldBild(h) {
  return {
    ansicht: h.blick === "links" || h.blick === "rechts" ? "seite" : h.blick,
    spalte: h.laeuft ? 4 + Math.floor(h.strecke / SCHRITT_PX) % 4 : Math.floor(h.zeit / STEH_BILD) % 4,
    zeile: augenZeile(h), spiegel: h.blick === "links"
  };
}

if (typeof module !== "undefined") {
  module.exports = { SCHRITT_PX: SCHRITT_PX, schiebe: schiebe, heldBild: heldBild, blickNach: blickNach, TEMPO_RENNEN: TEMPO_RENNEN, augenZeile: augenZeile, neuerHeld: neuerHeld, bewegeHeld: bewegeHeld, FUSS_X: FUSS_X, FUSS_Y: FUSS_Y, TEMPO: TEMPO };
}

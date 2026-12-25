// Held: Bewegung und Zeichnen der Ninja-Bilder (erzeugt von zeichnen/animation.js).
// Je Richtung ein Streifen: Spalten 0-3 Stehen, dann Laufen (seite 4 Bilder, unten/oben 12); Zeilen: Augen offen, halb, zu.
// unten/oben haben darunter noch dieselben 3 Zeilen fürs Rennen (Zeile + 3).
var HELD_B = 96, HELD_H = 144, FUSS_X = 48, FUSS_Y = 140;
var TEMPO = 170; // Pixel pro Sekunde, etwa 3,5 Kacheln
var STEH_BILD = 0.325, BLINZELN = 0.18;

var TEMPO_RENNEN = TEMPO * 1.5, AUSDAUER_WEG = .2, AUSDAUER_HER = .15, AUSDAUER_AB = .15; // Anteil pro Sekunde
var SCHRITT_PX = 15.5; // Weg je Laufbild von der Seite: das Bild hängt an der Strecke, dann rutschen die Füße nie
// Vorn/hinten: 12 Bilder auf demselben Zyklus (4 x 15,5 px), Kontakt- und Durchschwungbild länger. Gleiche Phase wie die Seite, darum kein Sprung beim Richtungswechsel.
var ZYKLUS_PX = SCHRITT_PX * 4, LAUF_GEWICHT = [1.4, 1, 1, 1.3, .9, .7, 1.4, 1, 1, 1.3, .9, .7];
function laufBild(strecke, ansicht) { // Nummer des Laufbilds (ohne die 4 Stehbilder)
  if (ansicht === "seite") return Math.floor(strecke / SCHRITT_PX) % 4;
  var p = ((strecke + (ansicht === "oben" ? ZYKLUS_PX / 2 : 0)) % ZYKLUS_PX) / ZYKLUS_PX * 12.6; // von hinten führt das andere Bein
  for (var i = 0, s = 0; i < 11; i++) { s += LAUF_GEWICHT[i]; if (p < s) return i; }
  return 11;
}

// Übergänge (zeichnen/start_stopp_blatt_7.js): Zeile 0 = Anlauf nach Weg, Zeile 1 + Laufbild = Auslauf nach Zeit.
// Der Anlauf endet bei ANLAUF_BIS im Durchschwung; die Strecke fängt deshalb im Minus an.
var ANLAUF_BIS = 16.8, ANLAUF_PX = 26, AUSLAUF = [.05, .115, .2, .29]; // Ende jedes Auslaufbilds in Sekunden
function anlaufBild(strecke) { return Math.max(0, Math.floor((strecke - ANLAUF_BIS + ANLAUF_PX) / ANLAUF_PX * 4)); } // ab 4: normales Laufen

function neuerHeld(x, y, zufall) {
  zufall = zufall || Math.random;
  return { x: x, y: y, blick: "unten", laeuft: false, strecke: 0, auslauf: 0, zeit: 0, weg: [], rennt: false, rTaste: false, ausdauer: 1, steht: 0, zufall: zufall, blinzelAb: 2 + zufall() * 3 };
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
  var lief = h.laeuft;
  h.laeuft = gegangen > .3;
  if (h.laeuft) {
    if (!lief && (!h.strecke || h.auslauf >= AUSLAUF[0])) h.strecke = h.waffe ? 0 : ANLAUF_BIS - ANLAUF_PX; // sonst nur kurz gestockt: im selben Schritt weiter
    h.strecke += gegangen;
  } else if (lief) {
    var n = h.waffe ? 4 : anlaufBild(h.strecke); // nur angetippt: der Fuß ist kaum oben, also weiter hinten im Auslauf einsteigen
    h.auslauf = n < 2 ? AUSLAUF[1 - n] : 0;
    if (n < 4) h.strecke = ANLAUF_BIS;
  } else if (h.strecke && (h.auslauf += dt) >= AUSLAUF[3]) h.strecke = 0;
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

// Lädt die Lauf- und Übergangsstreifen (links ist die gespiegelte Seite). fehler() meldet eine fehlende Datei.
function ladeHeld(fehler) {
  var bilder = {};
  ["unten", "oben", "seite", "uebergang_unten", "uebergang_oben", "uebergang_seite"].forEach(function (name) {
    var img = new Image();
    img.onerror = function () { fehler(img.src); };
    img.src = "grafik/ninja_lauf_" + name + ".png";
    bilder[name] = img;
  });
  return bilder;
}

// Welches Bild der Streifen gerade dran ist
function heldBild(h) {
  var ansicht = h.blick === "links" || h.blick === "rechts" ? "seite" : h.blick, links = h.blick === "links";
  if (h.laeuft && anlaufBild(h.strecke) < 4) return { ansicht: "uebergang_" + ansicht, spalte: anlaufBild(h.strecke), zeile: 0, spiegel: links };
  if (!h.laeuft && h.strecke) return { ansicht: "uebergang_" + ansicht, spalte: Math.max(0, AUSLAUF.findIndex(function (t) { return h.auslauf < t; })), zeile: 1 + laufBild(h.strecke, ansicht), spiegel: links };
  return {
    ansicht: ansicht,
    spalte: h.laeuft ? 4 + laufBild(h.strecke, ansicht) : Math.floor(h.zeit / STEH_BILD) % 4,
    zeile: augenZeile(h) + (h.laeuft && h.rennt && ansicht !== "seite" ? 3 : 0), spiegel: links
  };
}

if (typeof module !== "undefined") {
  module.exports = { SCHRITT_PX: SCHRITT_PX, laufBild: laufBild, LAUF_GEWICHT: LAUF_GEWICHT, schiebe: schiebe, heldBild: heldBild, blickNach: blickNach, TEMPO_RENNEN: TEMPO_RENNEN, augenZeile: augenZeile, neuerHeld: neuerHeld, bewegeHeld: bewegeHeld, FUSS_X: FUSS_X, FUSS_Y: FUSS_Y, TEMPO: TEMPO };
}

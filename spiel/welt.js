// Die Wiese: Kachelkarte (48 px), Dinge darauf, Kollision und Kamera. Gezeichnet wird in kacheln.js/licht.js.
var WELT_B = 40, WELT_H = 30;
var START = { x: 14 * 48, y: 17.5 * 48 };

// '.' Gras, 'F' Blumen, ':' Wald, 'm' Pilze, ',' Weg, 'K' Klippe, 'T' Treppe, 'W' Wasser, 'b' Brücke
function baueKarte() {
  var k = [];
  for (var y = 0; y < WELT_H; y++) k.push(new Array(WELT_B).fill("."));
  function r(z, x, y, b, h) { for (var j = y; j < y + h; j++) for (var i = x; i < x + b; i++) k[j][i] = z; }
  r(":", 32, 7, 8, 23); r(":", 35, 0, 5, 4);
  r("K", 0, 4, 40, 3); r("T", 11, 4, 2, 3);             // Klippe mit Treppe zur Hochebene
  r(",", 11, 1, 2, 3); r(",", 11, 7, 2, 12);            // Weg zur Treppe
  r(",", 1, 18, 38, 2);                                 // Hauptweg
  r(",", 5, 17, 2, 1);                                  // zur Haustür
  r("W", 27, 7, 3, 23); r("b", 27, 18, 3, 2);           // Fluss mit Brücke
  r("W", 17, 24, 6, 4); r("W", 19, 23, 3, 1);           // Teich
  [[3, 1], [4, 1], [16, 2], [22, 1], [15, 9], [16, 9], [22, 14], [2, 22], [3, 22], [14, 26], [24, 21], [25, 12]].forEach(function (p) { k[p[1]][p[0]] = "F"; });
  [[34, 9], [37, 13], [33, 22], [38, 26]].forEach(function (p) { k[p[1]][p[0]] = "m"; });
  return k;
}
var KARTE = baueKarte();
var FEST = { K: true, W: true };

// Fußabdruck je Art: [links, oben, rechts, unten] vom Fußpunkt aus. Nur dort stößt man an.
var ABDRUCK = {
  baum: [-48, -30, 48, 4], tanne: [-22, -24, 22, 4], busch: [-20, -18, 20, 2], fels: [-20, -18, 20, 2], stumpf: [-18, -16, 18, 2],
  zaun: [-24, -10, 24, 2], hecke: [-24, -22, 24, 2], haus: [-192, -240, 192, 8]
};
// Nur Krone und Dach: so viele Bildzeilen von oben (negativ: alles bis auf so viele unten). Stamm und Wand bleiben dicht.
var DURCHSICHTIG = { baum: 280, tanne: -58, haus: 232 };

function baueDinge() {
  var d = [];
  function neu(art, x, y, v) { d.push({ art: art, x: Math.round(x * 48), y: Math.round(y * 48), v: v || 0 }); }
  neu("haus", 6, 17);
  [[18, 12], [3, 27], [24, 15.5], [31, 29]].forEach(function (p) { neu("baum", p[0], p[1]); });
  [[33.5, 10], [36.5, 9], [38.5, 12], [34.5, 15], [37.5, 17], [33, 24.5], [36, 23], [38.5, 25], [35, 28.5], [38, 29.5], [32.5, 14]].forEach(function (p, i) { neu("tanne", p[0], p[1], i % 3); });
  [[14.5, 8], [15.5, 8.4], [9, 3], [19, 2.5], [25, 9], [2, 20.8], [14, 22], [25.5, 27], [31, 9]].forEach(function (p) { neu("busch", p[0], p[1]); });
  [[21, 8], [8, 26], [31, 17], [24, 3]].forEach(function (p) { neu("fels", p[0], p[1]); });
  [[34, 20.5], [15, 28]].forEach(function (p) { neu("stumpf", p[0], p[1]); });
  for (var i = 0; i < 6; i++) neu("zaun", 14.5 + i, 17, (i > 0 ? 1 : 0) + (i < 5 ? 2 : 0));
  for (i = 0; i < 6; i++) neu("hecke", 1.5 + i, 23, i);
  return d;
}
var DINGE_ORTE = baueDinge();

function kachel(x, y) { return x < 0 || y < 0 || x >= WELT_B || y >= WELT_H ? "K" : KARTE[y][x]; }
// Fürs Zeichnen: außerhalb geht der Rand weiter
function kachelBild(x, y) { return KARTE[Math.max(0, Math.min(WELT_H - 1, y))][Math.max(0, Math.min(WELT_B - 1, x))]; }

// Passt der Held mit den Füßen (28 x 16 px) bei (x, y) hin?
function frei(x, y) {
  var l = x - 14, r = x + 14, o = y - 14, u = y + 2;
  for (var j = Math.floor(o / 48); j <= Math.floor((u - .001) / 48); j++)
    for (var i = Math.floor(l / 48); i <= Math.floor((r - .001) / 48); i++) if (FEST[kachel(i, j)]) return false;
  return !DINGE_ORTE.some(function (d) { var a = ABDRUCK[d.art]; return r > d.x + a[0] && l < d.x + a[2] && u > d.y + a[1] && o < d.y + a[3]; });
}

// Kamera folgt der Körpermitte und bleibt in der Welt. vb/vh: sichtbarer Ausschnitt in Weltpixeln.
function kamera(h, vb, vh) {
  return {
    x: Math.round(Math.max(0, Math.min(WELT_B * 48 - vb, h.x - vb / 2))),
    y: Math.round(Math.max(0, Math.min(WELT_H * 48 - vh, h.y - 60 - vh / 2)))
  };
}

if (typeof module !== "undefined") module.exports = { KARTE: KARTE, FEST: FEST, ABDRUCK: ABDRUCK, DINGE_ORTE: DINGE_ORTE, START: START, WELT_B: WELT_B, WELT_H: WELT_H, frei: frei, kamera: kamera, kachel: kachel };

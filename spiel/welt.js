// Außenwelt: Kachelkarte (48 px), Kollision, Kamera und Platzhalter-Grafik (einfache Flächen).
var WELT_B = 48, WELT_H = 38;
// Zeichen -> fest (man kann nicht durch)
var FEST = { K: true, H: true, W: true, R: true, M: true, D: true, S: true, B: true }; // Klippe, Hecke, Wasser, Dach, Mauer, Tür, Steinwand, Busch
var START = { x: 11 * 48, y: 22.6 * 48 };

// Karte aus Rechtecken: '.' Gras, ',' Weg, 'T' Treppe, 'b' Brücke, sonst siehe FEST.
// Maßstab: Der Held ist fast 3 Kacheln hoch, deshalb Türen, Mauern und Klippen mindestens 3 Kacheln.
function baueKarte() {
  var k = [];
  for (var y = 0; y < WELT_H; y++) k.push(new Array(WELT_B).fill("."));
  function r(z, x, y, b, h) { for (var j = y; j < y + h; j++) for (var i = x; i < x + b; i++) k[j][i] = z; }
  function haus(x, y, b) { r("R", x, y, b, 3); r("M", x, y + 3, b, 3); r("D", x + (b >> 1), y + 3, 1, 3); r(",", x + (b >> 1), y + 6, 1, 1); }

  r("K", 0, 0, 48, 3);                                // Felsrand oben
  r("K", 0, 8, 48, 3); r("T", 10, 8, 2, 3);           // Klippe mit Treppe zur Hochebene
  r("H", 0, 3, 1, 5); r("H", 47, 3, 1, 5);
  r("H", 0, 11, 1, 27); r("H", 47, 11, 1, 27); r("H", 0, 36, 48, 2); // Rand links, rechts, unten
  r(",", 1, 20, 46, 2);                               // Hauptweg quer
  r(",", 10, 3, 2, 5); r(",", 10, 11, 2, 25);         // Weg längs bis zur Treppe
  r("W", 36, 11, 3, 25); r("b", 36, 20, 3, 2);        // Fluss mit Brücke
  haus(2, 12, 7); r(",", 5, 19, 1, 1);
  haus(16, 12, 7); r(",", 19, 19, 1, 1);
  haus(24, 25, 7); r(",", 27, 22, 1, 3);
  r("H", 14, 24, 1, 9); r("H", 14, 32, 7, 2);         // Garten mit Hecken
  r("H", 1, 24, 7, 2);
  r("W", 2, 28, 6, 5);                                // Teich
  r("S", 27, 13, 6, 2); r("S", 27, 15, 1, 3); r("S", 32, 15, 1, 3); // Ruine
  [[4, 5], [5, 5], [18, 5], [19, 5], [30, 6], [41, 4], [14, 15], [33, 26], [33, 27], [18, 28], [19, 29], [42, 14], [43, 15], [42, 30], [45, 27]]
    .forEach(function (p) { k[p[1]][p[0]] = "B"; });
  r("W", 42, 34, 5, 2);
  return k;
}
var KARTE = baueKarte();

function kachel(x, y) { return x < 0 || y < 0 || x >= WELT_B || y >= WELT_H ? "K" : KARTE[y][x]; }

// Passt der Held mit den Füßen bei (x, y) hin? Nur der Fußbereich stößt an (28×16 px).
function frei(x, y) {
  var x0 = Math.floor((x - 14) / KACHEL), x1 = Math.floor((x + 14 - 0.001) / KACHEL);
  var y0 = Math.floor((y - 14) / KACHEL), y1 = Math.floor((y + 2 - 0.001) / KACHEL);
  for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) if (FEST[kachel(i, j)]) return false;
  return true;
}

// Kamera folgt der Körpermitte und bleibt in der Welt. Ganze Pixel, sonst flimmert es.
function kamera(h) {
  return {
    x: Math.round(Math.max(0, Math.min(WELT_B * KACHEL - BREITE, h.x - BREITE / 2))),
    y: Math.round(Math.max(0, Math.min(WELT_H * KACHEL - HOEHE, h.y - 60 - HOEHE / 2)))
  };
}

// ---------- Platzhalter-Grafik (keine Pixelart): wird einmal vorab gezeichnet ----------
var FARBE = { ".": "#5a9e52", ",": "#c9b98a", T: "#a89a80", b: "#9a6b3f", K: "#8a5a3c", H: "#2f6b34", W: "#3f78c0",
  R: "#a8473c", M: "#d8c49a", D: "#5e3a22", S: "#8d8f99", B: "#3c7f3a" };

function malWelt() {
  var c = document.createElement("canvas");
  c.width = WELT_B * KACHEL; c.height = WELT_H * KACHEL;
  var g = c.getContext("2d");
  function f(farbe, x, y, b, h) { g.fillStyle = farbe; g.fillRect(x, y, b, h); }
  for (var y = 0; y < WELT_H; y++) for (var x = 0; x < WELT_B; x++) {
    var z = KARTE[y][x], px = x * KACHEL, py = y * KACHEL;
    var oben = kachel(x, y - 1) !== z, unten = kachel(x, y + 1) !== z, links = kachel(x - 1, y) !== z, rechts = kachel(x + 1, y) !== z;
    f(FARBE["."], px, py, 48, 48);
    if ((x + y) % 2) f("rgba(0,0,0,.035)", px, py, 48, 48);
    if (z === ".") continue;
    if (z === "B") {                                   // runder Busch
      f(FARBE.B, px + 12, py + 4, 24, 42); f(FARBE.B, px + 4, py + 12, 40, 28);
      f("#5fa650", px + 12, py + 10, 16, 8); f("#2a5e2a", px + 12, py + 40, 24, 6);
      continue;
    }
    f(FARBE[z], px, py, 48, 48);
    if (z === "H") { if (oben) f("#4f9648", px, py, 48, 10); if (unten) f("#1d4524", px, py + 34, 48, 14); }
    if (z === "K") { for (var i = 6; i < 48; i += 14) f("#6e452d", px + i, py, 4, 48); if (oben) f("#c29468", px, py, 48, 10); if (unten) f("#4f3220", px, py + 40, 48, 8); }
    if (z === "W") {
      f("#6fa0da", px + 8, py + 12 + (x % 2) * 14, 18, 3);
      if (oben) f("#2b5690", px, py, 48, 10);
      if (unten) f("#2b5690", px, py + 42, 48, 6);
      if (links) f("#2b5690", px, py, 6, 48);
      if (rechts) f("#2b5690", px + 42, py, 6, 48);
    }
    if (z === "R") { for (var j = 8; j < 48; j += 12) f("#8c3830", px, py + j, 48, 3); if (oben) f("#c8645a", px, py, 48, 6); if (unten) f("#6a2a24", px, py + 40, 48, 8); }
    if (z === "M") { if (unten) f("#a8926a", px, py + 40, 48, 8); if (kachel(x, y - 2) === "R" && kachel(x, y - 1) === "M" && x % 2 === 0) f("#4a6a8a", px + 12, py + 14, 24, 22); }
    if (z === "D") { if (oben) f("#3c2414", px, py, 48, 6); if (!oben) f("#d8b04a", px + 34, py + 8, 6, 6); }
    if (z === "S") { f("#6d6f7a", px, py + 22, 48, 3); f("#6d6f7a", px + (y % 2 ? 14 : 34), py, 3, 22); if (oben) f("#b4b6c0", px, py, 48, 8); }
    if (z === "T") for (var s = 0; s < 48; s += 12) f("#7a6e58", px, py + s, 48, 3);
    if (z === "b") { for (var p = 0; p < 48; p += 12) f("#7a522e", px + p, py, 2, 48); if (oben) f("#5a3a1e", px, py, 48, 6); if (unten) f("#5a3a1e", px, py + 42, 48, 6); }
  }
  return c;
}

if (typeof module !== "undefined") module.exports = { KARTE: KARTE, FEST: FEST, START: START, WELT_B: WELT_B, WELT_H: WELT_H, frei: frei, kamera: kamera, kachel: kachel };

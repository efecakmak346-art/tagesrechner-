// Kachel-Maler für Wiese und Wald (Draufsicht, 48 px, 1 Bildpixel = 1 Spielpixel wie beim Ninja).
// Farben und Formregeln aus der Szene der Tracking-App (index.html): scShade, clump(), pine(), Facetten.
// Alles nur mit fillRect, Zufall nur aus der Position: jedes Mal dasselbe Bild, ohne Kantenglättung.

// ---------- Farben ----------
var PALETTE = {}; // alle benutzten Farben, für den Selbsttest
function mische(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
// wie scShade in der App: Schatten ins Violette, Licht ins Warme
function ton(c, t) {
  if (t < 0) { var k = -t; return mische([c[0] * (1 - .36 * k), c[1] * (1 - .40 * k), c[2] * (1 - .26 * k)], [44, 30, 104], .2 * k); }
  var l = mische(c, [255, 224, 150], .3 * t); return [l[0] * (1 + .05 * t), l[1] * (1 + .05 * t), l[2] * (1 + .03 * t)];
}
function css(c) {
  var s = "#" + c.map(function (v) { return ("0" + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join("");
  PALETTE[s] = true;
  return s;
}
// 0 tief, 1 Schatten, 2 Mitte, 3 Licht, 4 Glanz
function rampe(c) { return [css(ton(c, -.9)), css(ton(c, -.45)), css(c), css(ton(c, .55)), css(ton(c, 1.1))]; }

var GRAS = rampe([58, 128, 60]), HALM = rampe([78, 156, 70]), WALD = rampe([42, 92, 54]), MOOS = rampe([74, 134, 72]), LAUBERDE = rampe([70, 52, 36]),
  WEG = rampe([188, 158, 104]), ERDE = rampe([124, 90, 62]), FELS = rampe([112, 110, 122]), STEIN = rampe([104, 100, 112]),
  WASSER = rampe([48, 120, 176]), SCHAUM = rampe([196, 228, 244]), LAUB = rampe([60, 140, 70]), LAUB2 = rampe([48, 122, 58]),
  TANNE = rampe([30, 88, 54]), STAMM = rampe([98, 68, 46]), HOLZ = rampe([150, 108, 68]), DACH = rampe([184, 62, 56]), PUTZ = rampe([214, 196, 160]),
  GLAS = rampe([70, 104, 150]), GOLD = rampe([226, 180, 70]);
var BLUETEN = [[250, 230, 90], [240, 120, 170], [255, 255, 255], [150, 170, 255], [255, 150, 90]].map(rampe);
var PILZ = rampe([230, 70, 60]), PILZW = rampe([224, 214, 196]);
var KONTUR = css([30, 22, 44]);

// ---------- Helfer ----------
function streu(x, y, s) { // Zufallszahl 0..1 aus der Position
  var n = Math.imul((x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1274126177 ^ 0x9e3779b9, 0x85ebca6b);
  n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
function rgb(s) { return [1, 3, 5].map(function (i) { return parseInt(s.slice(i, i + 2), 16); }); }
function welle(wx, wy) { // weiches Rauschen 0..1
  var a = Math.floor(wx / 26), b = Math.floor(wy / 26), u = wx / 26 - a, v = wy / 26 - b;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (streu(a, b, 50) * (1 - u) + streu(a + 1, b, 50) * u) * (1 - v) + (streu(a, b + 1, 50) * (1 - u) + streu(a + 1, b + 1, 50) * u) * v;
}
function leinwand(b, h) { var c = document.createElement("canvas"); c.width = b; c.height = h; return c; }
function stift(g) { return function (farbe, x, y, b, h) { g.fillStyle = farbe; g.fillRect(x, y, b === undefined ? 1 : b, h === undefined ? 1 : h); }; }
function scheibe(f, cx, cy, r, farbe) { // Pixel-Kreis ohne weiche Kante (wie scDisc)
  for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r + r * .6 - y * y)); f(farbe, cx - w, cy + y, 2 * w + 1, 1); }
}
// Büschel: Schatten unten rechts, Mitte, Licht oben links (wie clump() in der App)
function bueschel(f, x, y, r, c) {
  scheibe(f, x, y, r, c[1]);
  scheibe(f, x - Math.round(r * .12), y - Math.round(r * .2), Math.round(r * .82), c[2]);
  scheibe(f, x - Math.round(r * .32), y - Math.round(r * .42), Math.round(r * .46), c[3]);
  f(c[4], x - Math.round(r * .55), y - Math.round(r * .68), Math.max(2, Math.round(r * .35)), 1);
  for (var i = 0; i < r; i++) { // Blattzacken
    var a = streu(x + i, y, 3), b = streu(x, y + i, 4), px = x - r + Math.round(a * 2 * r), py = y - r + Math.round(b * 2 * r);
    if ((px - x) * (px - x) + (py - y) * (py - y) < r * r * .7) f(px + py < x + y ? c[3] : c[1], px, py, 2, 1);
  }
}
// 1 px dunkle Kontur rund um alles Gezeichnete (wie beim Ninja)
function umrande(c) {
  var g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data, f = stift(g);
  function voll(x, y) { return x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 0; }
  for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++)
    if (!voll(x, y) && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) f(KONTUR, x, y);
  return c;
}

// ---------- Boden ----------
function halm(f, c, x, y, h) { f(c[2], x, y - h, 1, h + 1); f(c[1], x - 1, y - h + 2, 1, h - 1); f(c[3], x + 1, y - h + 1, 1, h); f(c[4], x, y - h - 1); }

var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Wie sehr ist der Pixel Wald? Zwischen den Kachelmitten weich gemischt und mit Rauschen ausgefranst.
function waldAnteil(karte, wx, wy) {
  var a = Math.floor((wx - 24) / 48), b = Math.floor((wy - 24) / 48), u = (wx - 24) / 48 - a, v = (wy - 24) / 48 - b;
  function w(i, j) { return ":m".indexOf(karte(i, j)) >= 0 ? 1 : 0; }
  return (w(a, b) * (1 - u) + w(a + 1, b) * u) * (1 - v) + (w(a, b + 1) * (1 - u) + w(a + 1, b + 1) * u) * v + (welle(wx * 1.6, wy * 1.6) - .5) * .7;
}
function grasBoden(f, karte, x, y) {
  var i, j, px, py, wald = ":m".indexOf(karte(x, y)) >= 0;
  for (j = 0; j < 48; j += 2) for (i = 0; i < 48; i += 2) {
    var wx = x * 48 + i, wy = y * 48 + j, c = waldAnteil(karte, wx, wy) > .5 ? WALD : GRAS;
    var v = welle(wx / 5, wy / 5) * .65 + welle(wx, wy) * .35; // große Gruppen + kleine Flecken
    var t = (v - .5) * 3.4 + (BAYER[((j >> 1) & 3) * 4 + ((i >> 1) & 3)] / 16 - .5) * .7;
    f(t < -.75 ? c[1] : t < -.2 ? css(mische(rgb(c[2]), rgb(c[1]), .5)) : t < .35 ? c[2] : t < .85 ? css(mische(rgb(c[2]), rgb(c[3]), .35)) : css(mische(rgb(c[2]), rgb(c[3]), .65)), i, j, 2, 2);
  }
  var cc = wald ? WALD : GRAS, halme = wald ? MOOS : HALM;
  for (i = 0; i < 16; i++) { px = Math.floor(streu(x, y, i) * 45); py = Math.floor(streu(x, y, i + 40) * 47); f(i % 3 ? cc[1] : cc[3], px, py, 2 + (i % 2), 1); }
  if (wald) for (i = 0; i < 8; i++) { // Laub und Nadeln
    px = Math.floor(streu(x, y, i + 80) * 43); py = Math.floor(streu(x, y, i + 90) * 45);
    f(LAUBERDE[2], px, py, 3, 2); f(LAUBERDE[3], px, py); f(LAUBERDE[0], px + 1, py + 2, 3, 1);
  }
  var n = 1 + Math.floor(streu(x, y, 118) * 4);
  for (i = 0; i < n; i++) halm(f, halme, 4 + Math.floor(streu(x, y, i + 120) * 40), 9 + Math.floor(streu(x, y, i + 130) * 37), 4 + (i % 3));
  px = 6 + Math.floor(streu(x, y, 140) * 34); py = 8 + Math.floor(streu(x, y, 141) * 32);
  var was = streu(x, y, 142);
  if (was < .14) { f(FELS[0], px, py + 3, 7, 2); f(FELS[2], px, py, 6, 3); f(FELS[3], px + 1, py - 1, 4, 2); f(FELS[4], px + 1, py - 1, 2, 1); } // Steinchen
  else if (was < .3) for (i = 0; i < 4; i++) { var kx = px + [0, 5, 2, 7][i], ky = py + [0, 1, 5, 6][i]; f(halme[0], kx, ky + 2, 3, 1); f(halme[2], kx - 1, ky, 2, 2); f(halme[3], kx + 1, ky, 2, 2); } // Klee
  else if (was < .38 && wald) { f(MOOS[1], px - 3, py + 2, 14, 4); f(MOOS[2], px - 2, py, 11, 4); f(MOOS[3], px, py - 1, 6, 3); } // Moos
  // nasser, dunkler Rand am Wasser
  var nachbarn = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  nachbarn.forEach(function (d) {
    if ("Wb".indexOf(karte(x + d[0], y + d[1])) < 0) return;
    for (var j = 0; j < 48; j++) for (var i = 0; i < 48; i++) {
      var dx = d[0] < 0 ? i : d[0] > 0 ? 47 - i : 0, dy = d[1] < 0 ? j : d[1] > 0 ? 47 - j : 0, a = Math.hypot(dx, dy) + streu((x * 48 + i) >> 2, (y * 48 + j) >> 2, 52) * 5;
      if (a < 6) f(cc[0], i, j); else if (a < 12 && (a < 9 || (i + j) % 2 === 0)) f(cc[1], i, j);
    }
  });
}
function blumen(f, x, y) {
  for (var i = 0; i < 5; i++) {
    var px = 5 + Math.floor(streu(x, y, i + 200) * 38), py = 6 + Math.floor(streu(x, y, i + 210) * 36), c = BLUETEN[Math.floor(streu(x, y, i + 220) * 5)];
    f(GRAS[1], px, py + 2, 1, 4); f(c[2], px - 2, py, 5, 1); f(c[2], px - 1, py - 1, 3, 3); f(c[3], px - 1, py - 1, 2, 1); f(c[1], px, py + 2, 2, 1); f(GOLD[2], px, py);
  }
}
function pilze(f, x, y) {
  for (var i = 0; i < 2; i++) {
    var px = 8 + i * 18 + Math.floor(streu(x, y, i + 230) * 8), py = 14 + Math.floor(streu(x, y, i + 240) * 22), r = i ? 4 : 6;
    f(PILZW[1], px - 2, py, 5, r); f(PILZW[3], px - 2, py, 2, r);
    f(PILZ[1], px - r, py - 2, 2 * r + 1, 3); f(PILZ[2], px - r + 1, py - 4, 2 * r - 1, 3); f(PILZ[3], px - r + 2, py - 5, r, 2);
    f(PILZW[4], px - 2, py - 4, 2, 1); f(PILZW[3], px + 2, py - 2, 2, 1); f(KONTUR, px - r, py + 1, 2 * r + 1, 1);
  }
}

// Wie tief ragt der Nachbar an Kanten-Pixel (i) herein? Läuft über Kachelgrenzen hinweg gleich weiter.
function zacke(w, seite, basis) { return basis + Math.floor(streu(w >> 2, seite, 7) * 4) + (streu(w, seite, 8) > .7 ? 1 : 0); }

// Abstand-Maske: true, wenn Pixel (i,j) zum Rand gehört (Außenecken rund, Innenecken gefüllt)
function randTest(gleich, x, y, breite) {
  var o = !gleich(x, y - 1), u = !gleich(x, y + 1), l = !gleich(x - 1, y), r = !gleich(x + 1, y), R = 16;
  return function (i, j) {
    var wx = x * 48 + i, wy = y * 48 + j, to = zacke(wx, y * 2, breite), tu = zacke(wx, y * 2 + 1, breite), tl = zacke(wy, x * 2 + 9999, breite), tr = zacke(wy, x * 2 + 10000, breite);
    if (o && j < to || u && j >= 48 - tu || l && i < tl || r && i >= 48 - tr) return true;
    var ecken = [[o && l, i, j], [o && r, 47 - i, j], [u && l, i, 47 - j], [u && r, 47 - i, 47 - j]];
    for (var e = 0; e < 4; e++) if (ecken[e][0] && ecken[e][1] < R && ecken[e][2] < R && Math.hypot(R - ecken[e][1], R - ecken[e][2]) > R - breite) return true;
    var innen = [[!o && !l && !gleich(x - 1, y - 1), i, j], [!o && !r && !gleich(x + 1, y - 1), 47 - i, j], [!u && !l && !gleich(x - 1, y + 1), i, 47 - j], [!u && !r && !gleich(x + 1, y + 1), 47 - i, 47 - j]];
    for (e = 0; e < 4; e++) if (innen[e][0] && Math.hypot(innen[e][1], innen[e][2]) < breite + 1) return true;
    return false;
  };
}

function weg(f, karte, x, y) {
  var i, px, py, wald = waldig(karte, x, y);
  f(WEG[2], 0, 0, 48, 48);
  for (i = 0; i < 22; i++) { px = Math.floor(streu(x, y, i + 300) * 45); py = Math.floor(streu(x, y, i + 320) * 47); f(i % 3 ? WEG[1] : WEG[3], px, py, 2 + (i % 2), 1); }
  for (i = 0; i < 3; i++) { // Steinchen, Licht oben links
    px = 6 + Math.floor(streu(x, y, i + 340) * 34); py = 6 + Math.floor(streu(x, y, i + 350) * 34);
    f(ERDE[2], px, py + 1, 5, 3); f(WEG[3], px, py, 4, 3); f(WEG[4], px, py, 2, 1);
  }
  if (streu(x, y, 360) > .78) { // Trittspuren
    for (i = 0; i < 2; i++) { px = 12 + i * 15 + Math.floor(streu(x, y, 361) * 8); py = 10 + i * 13 + Math.floor(streu(x, y, 362) * 8);
      f(ERDE[3], px, py, 5, 8); f(ERDE[2], px, py, 5, 2); f(WEG[4], px, py + 8, 5, 1); f(ERDE[3], px + 1, py + 10, 3, 4); f(WEG[4], px + 1, py + 14, 3, 1); }
  }
  var c = wald ? WALD : GRAS;
  var rand = randTest(function (a, b) { return ",Tb".indexOf(karte(a, b)) >= 0; }, x, y, 6);
  function r(i, j) { return i >= 0 && j >= 0 && i < 48 && j < 48 ? rand(i, j) : rand(Math.max(0, Math.min(47, i)), Math.max(0, Math.min(47, j))); }
  for (var j = 0; j < 48; j++) for (i = 0; i < 48; i++) {
    if (r(i, j)) f(streu(x * 48 + i, y * 48 + j, 11) > .86 ? c[1] : r(i, j + 2) ? c[2] : c[3], i, j); // helle Lippe am unteren Rand
    else if (r(i, j - 6)) f(r(i, j - 1) ? ERDE[0] : r(i, j - 4) ? ERDE[(x * 48 + i) % 9 < 2 ? 1 : 2] : ERDE[1], i, j); // Böschung oben
    else if (r(i, j - 10)) f(WEG[1], i, j);
    else if (r(i - 3, j)) f(r(i - 1, j) ? ERDE[2] : WEG[1], i, j);
    else if (r(i + 2, j) || r(i, j + 2)) f(WEG[3], i, j);
  }
}

function wasser(f, karte, x, y) {
  var i, j, px, py, nass = function (a, b) { return "Wb".indexOf(karte(a, b)) >= 0; };
  var nachbar = [];
  for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) if ((di || dj) && !nass(x + di, y + dj)) nachbar.push([di, dj]);
  for (j = 0; j < 48; j += 2) for (i = 0; i < 48; i += 2) {
    var ab = 60;
    nachbar.forEach(function (d) { var dx = d[0] < 0 ? i : d[0] > 0 ? 47 - i : 0, dy = d[1] < 0 ? j : d[1] > 0 ? 47 - j : 0; ab = Math.min(ab, Math.hypot(dx, dy)); });
    var t = ab / 20 + (welle((x * 48 + i) * 1.3, (y * 48 + j) * 1.3) - .5) * 1.1 + (BAYER[((j >> 1) & 3) * 4 + ((i >> 1) & 3)] / 16 - .5) * .6;
    f(t < .7 ? css(mische(rgb(WASSER[2]), rgb(WASSER[3]), .45)) : t < 1.4 ? WASSER[2] : t < 2.2 ? css(mische(rgb(WASSER[2]), rgb(WASSER[1]), .55)) : WASSER[1], i, j, 2, 2);
  }
  for (i = 0; i < 5; i++) { // Wellen: heller Kamm, dunkle Unterseite
    px = 2 + Math.floor(streu(x, y, i + 400) * 32); py = 4 + i * 9 + Math.floor(streu(x, y, i + 410) * 5);
    var w = 7 + Math.floor(streu(x, y, i + 420) * 8);
    f(WASSER[3], px + 2, py, w - 4, 1); f(WASSER[3], px, py + 1, 3, 1); f(WASSER[3], px + w - 3, py + 1, 3, 1); f(WASSER[1], px + 2, py + 2, w - 4, 1);
  }
  if (streu(x, y, 430) > .6) { px = 8 + Math.floor(streu(x, y, 431) * 30); py = 8 + Math.floor(streu(x, y, 432) * 30); f(SCHAUM[3], px, py, 3, 1); f(SCHAUM[4], px + 1, py - 1); }
  var land = randTest(nass, x, y, 4), c = waldig(karte, x, y) ? WALD : GRAS;
  var ufer = !nass(x, y - 1); // oben sieht man die Böschung von vorn
  for (j = 0; j < 48; j++) for (i = 0; i < 48; i++) {
    var wx = x * 48 + i, tief = 12 + Math.floor(streu(wx >> 3, y, 12) * 3);
    if (land(i, j)) f(streu(wx, y * 48 + j, 11) > .86 ? c[1] : c[2], i, j);
    else if (ufer && j < tief + 5) {
      if (j >= tief + 2) f(WASSER[0], i, j);
      else if (j >= tief) f(SCHAUM[streu(wx >> 1, j, 13) > .4 ? 2 : 3], i, j);
      else f(ERDE[(wx + (j >> 2) * 5) % 11 === 0 ? 0 : (wx + (j >> 2) * 5) % 11 < 4 ? 3 : (j > tief - 4 ? 1 : 2)], i, j);
    }
    else if (land(i, j - 1)) f(c[0], i, j);
    else if (land(i - 1, j) || land(i + 1, j) || land(i, j + 1)) f(FELS[land(i - 1, j) ? 1 : 3], i, j);
    else if (land(i - 3, j) || land(i + 3, j) || land(i, j + 3) || land(i, j - 3)) { if (streu(wx >> 1, (y * 48 + j) >> 1, 14) > .35) f(SCHAUM[2], i, j); }
    else if (land(i - 7, j) || land(i, j - 7)) f(WASSER[1], i, j);
  }
}

// Klippe: senkrechte Felsrippen mit gestrichelten Facetten (wie fillRidge), oben Grasüberhang, unten Geröll
function klippe(f, karte, x, y) {
  var i, j, oben = karte(x, y - 1) !== "K" && karte(x, y - 1) !== "T", unten = karte(x, y + 1) !== "K" && karte(x, y + 1) !== "T";
  // Felsbrocken in versetzten Reihen: Licht oben links, Schatten unten rechts, gestrichelte Facetten
  f(ERDE[0], 0, 0, 48, 48);
  var wy0 = y * 48, wx0 = x * 48;
  for (var r = Math.floor(wy0 / 19); r * 19 < wy0 + 48; r++) for (var s = Math.floor(wx0 / 27) - 2; s * 27 < wx0 + 48; s++) {
    var bx = s * 27 + Math.floor(streu(s, r, 15) * 9) + (r & 1) * 13 - wx0, bw = 27 - 2 + Math.floor(streu(s + 1, r, 15) * 9) - Math.floor(streu(s, r, 15) * 9);
    var by = r * 19 + Math.floor(streu(s, r, 16) * 4) - wy0, bh = 18, k = streu(s, r, 17) > .5 ? 2 : 1;
    f(ERDE[k], bx + 2, by, bw - 4, bh); f(ERDE[k], bx, by + 3, bw, bh - 6);
    f(ERDE[k + 1], bx + 2, by, bw - 6, 3); f(ERDE[k + 1], bx, by + 3, 3, bh - 9); f(ERDE[4], bx + 3, by, Math.max(2, (bw >> 1) - 4), 1);
    f(ERDE[k - 1], bx + bw - 4, by + 4, 3, bh - 6); f(ERDE[k - 1], bx + 4, by + bh - 4, bw - 6, 3);
    for (j = 0; j < 3; j++) { var px = bx + 4 + Math.floor(streu(s, r, 20 + j) * (bw - 10)), py = by + 4 + Math.floor(streu(s, r, 30 + j) * 8); f(ERDE[k - 1], px, py, 1, 4); f(ERDE[k + 1], px - 1, py, 1, 3); }
  }
  if (oben) for (i = 0; i < 48; i++) {
    var d = 12 + Math.floor(streu((x * 48 + i) >> 2, y, 16) * 6), c = waldig(karte, x, y - 1) ? WALD : GRAS;
    f(c[2], i, 0, 1, d - 6); f(c[3], i, d - 6, 1, 3); f(c[4], i, d - 4); f(c[1], i, d - 3, 1, 2); f(c[0], i, d - 1);
    f(ERDE[4], i, d, 1, 3); f(ERDE[0], i, d + 3, 1, 5); f(ERDE[1], i, d + 8, 1, 3); // Kante und Schatten der Grasnarbe
  }
  if (unten) for (i = 0; i < 48; i++) {
    var g = 37 + Math.floor(streu((x * 48 + i) >> 3, y, 17) * 6);
    f(ERDE[1], i, g - 8, 1, 3); f(ERDE[0], i, g - 5, 1, 5); f(FELS[3], i, g); f(FELS[2], i, g + 1, 1, 3); f(FELS[1], i, g + 4, 1, 44 - g); f(KONTUR, i, 46, 1, 2);
    if (streu(x * 48 + i, y, 18) > .86) f(FELS[0], i, g, 1, 46 - g);
    if (streu((x * 48 + i) >> 2, y, 19) > .7) f(MOOS[2], i, g - 1, 1, 2);
  }
  if (karte(x - 1, y) !== "K" && karte(x - 1, y) !== "T") { f(ERDE[4], 0, 0, 2, 48); }
  if (karte(x + 1, y) !== "K" && karte(x + 1, y) !== "T") { f(ERDE[0], 44, 0, 4, 48); }
}

function treppe(f, karte, x, y) {
  f(STEIN[2], 0, 0, 48, 48);
  for (var s = 0; s < 48; s += 12) {
    f(STEIN[4], 0, s, 48, 1); f(STEIN[3], 0, s + 1, 48, 5); f(STEIN[2], 0, s + 6, 48, 2); f(STEIN[1], 0, s + 8, 48, 3); f(STEIN[0], 0, s + 11, 48, 1);
    var fuge = 6 + Math.floor(streu(x, y * 4 + s, 19) * 34);
    f(STEIN[1], fuge, s + 1, 1, 7); f(STEIN[0], fuge + 1, s + 8, 1, 3);
  }
  if (karte(x - 1, y) !== "T") { f(FELS[0], 0, 0, 7, 48); f(FELS[3], 1, 0, 2, 48); f(FELS[2], 3, 0, 3, 48); }
  if (karte(x + 1, y) !== "T") { f(FELS[0], 41, 0, 7, 48); f(FELS[2], 42, 0, 2, 48); f(FELS[1], 44, 0, 3, 48); }
}

function bruecke(f, karte, x, y) {
  wasser(f, karte, x, y);
  var o = karte(x, y - 1) !== "b", u = karte(x, y + 1) !== "b", y0 = o ? 8 : 0, y1 = u ? 38 : 48, i;
  for (i = 0; i < 48; i += 12) {
    f(HOLZ[2], i, y0, 12, y1 - y0); f(HOLZ[3], i, y0, 2, y1 - y0); f(HOLZ[1], i + 9, y0, 2, y1 - y0); f(HOLZ[0], i + 11, y0, 1, y1 - y0);
    f(HOLZ[1], i + 4, y0 + 8 + (i % 7), 1, 9);
    if (o) f(STAMM[0], i + 5, y0 + 3, 2, 2);
    if (u) f(STAMM[0], i + 5, y1 - 5, 2, 2);
  }
  if (o) { f(STAMM[0], 0, 2, 48, 7); f(STAMM[3], 0, 3, 48, 2); f(STAMM[2], 0, 5, 48, 3); f(STAMM[0], 4, 0, 10, 14); f(STAMM[3], 5, 1, 3, 12); f(STAMM[2], 8, 1, 5, 12); }
  if (u) { f(STAMM[0], 0, 36, 48, 8); f(STAMM[3], 0, 37, 48, 2); f(STAMM[2], 0, 39, 48, 4); f(STAMM[0], 4, 33, 10, 15); f(STAMM[3], 5, 34, 3, 13); f(STAMM[2], 8, 34, 5, 13); f(WASSER[0], 0, 44, 48, 2); }
}

function waldig(karte, x, y) {
  for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) if (":m".indexOf(karte(x + i, y + j)) >= 0) return true;
  return false;
}

// Zeichnet die Boden-Kachel an Feld (x, y). karte(x, y) liefert das Zeichen.
function maleKachel(g, karte, x, y, px, py) {
  var c = leinwand(48, 48), f = stift(c.getContext("2d")), z = karte(x, y);
  if (z === ",") weg(f, karte, x, y);
  else if (z === "W") wasser(f, karte, x, y);
  else if (z === "K") klippe(f, karte, x, y);
  else if (z === "T") treppe(f, karte, x, y);
  else if (z === "b") bruecke(f, karte, x, y);
  else {
    grasBoden(f, karte, x, y);
    if (z === "F") blumen(f, x, y);
    if (z === "m") pilze(f, x, y);
  }
  g.drawImage(c, px, py);
}

// ---------- Aufrechte Dinge (mit Kontur). Fußpunkt = Mitte unten ----------
function ding(b, h, male, fussY, schatten) {
  var o = leinwand(b, h);
  male(stift(o.getContext("2d"))); umrande(o);
  o.fussX = b / 2; o.fussY = fussY; o.schatten = schatten || [];
  return o;
}

var DINGE = {
  busch: function () { return ding(48, 48, function (f) {
    bueschel(f, 14, 31, 12, LAUB2); bueschel(f, 34, 31, 12, LAUB2); bueschel(f, 24, 21, 15, LAUB); bueschel(f, 17, 33, 10, LAUB); bueschel(f, 31, 34, 10, LAUB2);
  }, 44, [[8, 0, 24, 9]]); },
  fels: function () { return ding(48, 48, function (f) {
    var z = [[20, 14], [17, 22], [14, 30], [11, 34], [9, 38], [7, 40], [6, 40], [5, 42]];
    for (var y = 14; y < 44; y++) {
      var n = (y - 14) >> 2, l = z[Math.min(7, n)][0] - 2, r = z[Math.min(7, n)][1] + 2;
      if (y > 40) { l += y - 40; r -= y - 40; }
      var m = l + Math.round((r - l) * (.62 - (y - 14) / 130));
      f(FELS[2], l, y, m - l, 1); f(FELS[1], m, y, r - m, 1); f(FELS[3], l, y, Math.max(2, (m - l) >> 2), 1);
      if (y > 36) f(FELS[0], m + 3, y, Math.max(0, r - m - 3), 1);
    }
    f(FELS[3], 18, 17, 9, 4); f(FELS[4], 19, 15, 6, 2); f(FELS[0], 27, 22, 1, 9); f(FELS[3], 26, 23, 1, 7); f(FELS[0], 13, 31, 8, 1); f(MOOS[2], 8, 40, 9, 3); f(MOOS[3], 9, 39, 5, 2);
  }, 43, [[9, 0, 25, 9]]); },
  stumpf: function () { return ding(48, 48, function (f) {
    f(STAMM[2], 10, 22, 28, 18); f(STAMM[3], 11, 22, 5, 18); f(STAMM[1], 29, 22, 9, 18); f(STAMM[0], 19, 27, 1, 12); f(STAMM[0], 26, 30, 1, 10);
    f(STAMM[2], 6, 38, 8, 5); f(STAMM[1], 34, 38, 9, 5);
    for (var r = 14, t = 3; r > 0; r -= 3, t = t === 3 ? 2 : 3) for (var y = -(r >> 1); y <= r >> 1; y++) {
      var w = Math.round(r * Math.sqrt(1 - y * y / ((r / 2 + .5) * (r / 2 + .5))));
      f(r === 14 ? STAMM[3] : HOLZ[t], 24 - w, 22 + y, 2 * w, 1);
    }
  }, 43, [[8, 0, 22, 8]]); },
  zaun: function (links, rechts) { return ding(48, 80, function (f) {
    function latte(x, b, y) { f(HOLZ[3], x, y - 2, b, 3); f(HOLZ[2], x, y, b, 7); f(HOLZ[1], x, y + 5, b, 3); }
    if (links) { latte(0, 20, 34); latte(0, 20, 54); }
    if (rechts) { latte(28, 20, 34); latte(28, 20, 54); }
    f(HOLZ[2], 16, 18, 16, 58); f(HOLZ[3], 16, 18, 5, 58); f(HOLZ[1], 26, 18, 6, 58); f(HOLZ[0], 30, 18, 2, 58);
    f(HOLZ[4], 16, 12, 16, 7); f(HOLZ[3], 18, 9, 12, 3); f(HOLZ[0], 16, 19, 16, 2); f(STAMM[0], 22, 36, 3, 3); f(STAMM[0], 22, 56, 3, 3);
  }, 75, [[12, 0, 24, 7]]); },
  baum: function () { return ding(336, 448, function (f) {
    var i, y;
    for (y = 250; y < 436; y++) { // runder, dicker Stamm mit Wurzeln
      var w = 30 + Math.max(0, y - 400) * .9 + Math.max(0, 285 - y) * .5, l = Math.round(168 - w), b = Math.round(2 * w);
      f(STAMM[2], l, y, b); f(STAMM[3], l + Math.round(b * .1), y, Math.round(b * .26)); f(STAMM[4], l + Math.round(b * .18), y, 3);
      f(STAMM[1], l + Math.round(b * .62), y, Math.round(b * .38)); f(STAMM[0], l + b - 6, y, 6);
    }
    for (i = 0; i < 26; i++) { var bx = 142 + Math.floor(streu(i, 1, 60) * 50), by = 270 + Math.floor(streu(i, 2, 60) * 140), h = 12 + Math.floor(streu(i, 3, 60) * 24); f(STAMM[0], bx, by, 2, h); f(STAMM[3], bx - 2, by, 2, h - 4); }
    [[96, 430, 46], [196, 434, 44], [150, 438, 30]].forEach(function (r) { f(STAMM[2], r[0], r[1], r[2], 9); f(STAMM[3], r[0], r[1], r[2], 3); f(STAMM[0], r[0], r[1] + 7, r[2], 3); });
    f(STAMM[0], 130, 250, 76, 40); f(STAMM[1], 140, 290, 56, 10);
    [[92, 222, 56, LAUB2], [244, 218, 58, LAUB2], [168, 240, 62, LAUB2], [66, 160, 56, LAUB], [268, 156, 58, LAUB2], [168, 168, 72, LAUB], [112, 112, 64, LAUB], [224, 108, 66, LAUB], [168, 68, 62, LAUB]].forEach(function (k) { bueschel(f, k[0], k[1], k[2], k[3]); });
    for (i = 0; i < 90; i++) { // Blattgruppen: nach unten rechts dunkler
      var a = streu(i, 1, 61) * 6.283, r = Math.sqrt(streu(i, 2, 61)), x = Math.round(168 + Math.cos(a) * r * 134), yy = Math.round(150 + Math.sin(a) * r * 108);
      var dunkel = (x - 168) / 134 + (yy - 150) / 108;
      bueschel(f, x, yy, 13 + Math.floor(streu(i, 3, 61) * 9), dunkel > .45 ? [LAUB2[0], LAUB2[0], LAUB2[1], LAUB2[2], LAUB2[3]] : dunkel > -.2 ? LAUB2 : LAUB);
    }
  }, 440, [[60, 4, 150, 54], [20, 0, 62, 20]]); },
  tanne: function (art) { art = art || 0;
    var H = [420, 448, 412][art], B = [208, 224, 188][art];
    return ding(B, H, function (f) {
    var m = B / 2, j, x, i, sockel = H - 66;
    for (j = sockel; j < H - 8; j++) { var w = 17 + Math.max(0, j - (H - 22)); f(STAMM[2], m - w, j, 2 * w); f(STAMM[3], m - w + 3, j, Math.round(w * .5)); f(STAMM[1], m + Math.round(w * .25), j, Math.round(w * .75)); }
    f(STAMM[0], m - 17, sockel, 34, 14);
    for (var n = 0; n < 6; n++) { // Etagen von unten nach oben
      var breit = (m - 6) * (1 - n * .125), hoch = (H - 70) * .3 * (1 - n * .04), y0 = Math.round(sockel + 8 - hoch - n * (H - 70) * .148);
      y0 = Math.max(2, y0);
      for (j = 0; j < hoch; j++) {
        var wb = Math.max(2, Math.round(breit * Math.pow((j + 1) / hoch, .9))) - (j > hoch - 16 ? Math.floor(streu(n + art, j >> 1, 21) * 6) : 0);
        f(TANNE[2], m - wb, y0 + j, 2 * wb); f(TANNE[3], m - wb, y0 + j, Math.round(wb * .6)); f(TANNE[1], m + Math.round(wb * .3), y0 + j, wb - Math.round(wb * .3)); f(TANNE[0], m + Math.round(wb * .8), y0 + j, wb - Math.round(wb * .8));
      }
      for (x = m - breit + 2; x < m + breit - 8; x += 9) {
        var h = 4 + Math.floor(streu(x | 0, n + art, 22) * 9), yz = Math.round(y0 + hoch - 5);
        f(x < m ? TANNE[2] : TANNE[1], x, yz, 9, 4); f(TANNE[1], x + 2, yz + 4, 5, h - 2); f(TANNE[0], x + 3, yz + h + 2, 3, 3);
      }
      for (i = 0; i < 40; i++) { var t = streu(n, i + art * 50, 23), px = Math.round(m + (streu(n, i, 24 + art) * 2 - 1) * breit * t * .85), py = Math.round(y0 + t * (hoch - 16)) + 4; f(px < m ? TANNE[4] : TANNE[0], px, py, 2, 6); f(px < m ? TANNE[3] : TANNE[1], px - 2, py + 5, 2, 4); }
      if (n < 5) f(TANNE[0], m - breit * .5, y0 + Math.round(hoch * .1), breit, 3);
    }
  }, H - 10, [[B * .24, 4, B * .46, 34], [10, 0, 30, 11]]); },
  haus: function () { return ding(456, 480, function (f) {
    var x, y, i;
    // Wand
    f(PUTZ[2], 36, 214, 384, 244); f(PUTZ[1], 36, 214, 384, 34); f(PUTZ[0], 36, 214, 384, 14);
    for (i = 0; i < 160; i++) f(i % 2 ? PUTZ[1] : PUTZ[3], 40 + Math.floor(streu(i, 1, 31) * 374), 250 + Math.floor(streu(i, 2, 31) * 180), 3, 1);
    [36, 126, 318, 406].forEach(function (bx) { f(STAMM[2], bx, 214, 14, 224); f(STAMM[3], bx, 214, 4, 224); f(STAMM[1], bx + 9, 214, 5, 224); });
    for (y = 436; y < 458; y += 11) for (x = 36 - (y % 2) * 14; x < 420; x += 30) {
      var a = Math.max(36, x), b = Math.min(420, x + 29) - a;
      f(STEIN[2], a, y, b, 10); f(STEIN[3], a, y, b, 3); f(STEIN[0], a, y + 10, b, 1); f(STEIN[1], a + b - 3, y, 3, 10);
    }
    // Fenster mit tiefer Laibung und Blumenkasten
    [60, 344].forEach(function (fx) {
      f(STAMM[0], fx - 4, 296, 60, 72); f(GLAS[2], fx + 2, 304, 50, 60); f(GLAS[0], fx + 2, 304, 50, 7); f(GLAS[0], fx + 2, 304, 6, 60); f(GLAS[3], fx + 8, 311, 18, 24); f(GLAS[4], fx + 11, 314, 4, 16); f(GLAS[1], fx + 30, 338, 22, 26);
      f(STAMM[2], fx + 25, 304, 5, 60); f(STAMM[2], fx + 2, 333, 50, 5); f(HOLZ[3], fx - 8, 292, 68, 5);
      f(HOLZ[2], fx - 8, 366, 68, 7); f(HOLZ[1], fx - 6, 373, 64, 12); f(HOLZ[0], fx - 6, 385, 64, 4);
      for (i = 0; i < 9; i++) { bueschel(f, fx - 2 + i * 7, 366, 6, LAUB); f(BLUETEN[(i * 3) % 5][2], fx - 4 + i * 7, 359 + (i % 3) * 2, 4, 4); }
    });
    // Tür: 180 px, 1,3-mal so hoch wie der Ninja, in einer Nische
    f(STAMM[0], 184, 262, 88, 196); f(HOLZ[1], 190, 272, 76, 186); f(HOLZ[0], 190, 272, 76, 26);
    for (x = 192; x < 264; x += 15) { f(HOLZ[2], x, 298, 13, 160); f(HOLZ[3], x, 298, 3, 160); f(HOLZ[0], x + 13, 298, 2, 160); }
    [320, 420].forEach(function (yy) { f(FELS[0], 190, yy, 76, 9); f(FELS[3], 190, yy, 76, 3); });
    f(GOLD[1], 248, 370, 9, 13); f(GOLD[3], 248, 370, 4, 4);
    // Stufen: helle Trittflächen, dunkle Vorderseiten
    [[174, 108, 454], [164, 128, 462], [154, 148, 470]].forEach(function (st) { f(STEIN[3], st[0], st[2], st[1], 4); f(STEIN[4], st[0], st[2], st[1], 1); f(STEIN[1], st[0], st[2] + 4, st[1], 4); });
    // Vordach mit Pfosten
    [166, 278].forEach(function (px) { f(STAMM[2], px, 270, 12, 188); f(STAMM[3], px, 270, 4, 188); f(STAMM[1], px + 8, 270, 4, 188); f(STEIN[2], px - 3, 450, 18, 8); });
    f(PUTZ[0], 160, 272, 136, 8);
    for (i = 0; i < 4; i++) for (x = 152 - i * 4 + (i % 2) * 8; x < 298 + i * 4; x += 16) { var vr = Math.min(304 + i * 4, x + 16); f(DACH[x > 240 ? 1 : 2], x, 228 + i * 9, vr - x, 9); f(DACH[x > 240 ? 2 : 3], x, 228 + i * 9, vr - x - 5, 3); f(DACH[0], x, 235 + i * 9, vr - x, 2); }
    f(STAMM[0], 140, 264, 176, 9); f(HOLZ[2], 140, 264, 176, 4); f(HOLZ[3], 140, 264, 176, 1);
    // Dachfläche: von schräg oben, oben heller, Licht von links
    for (var reihe = 0; reihe < 15; reihe++) {
      var yr = 40 + reihe * 12, ein = Math.max(0, 62 - reihe * 6);
      for (x = -20 + (reihe % 2) * 11; x < 456; x += 22) {
        var l = Math.max(8 + ein, x), r = Math.min(448 - ein, x + 22);
        if (r <= l) continue;
        var t = x > 310 ? 1 : reihe < 4 && x < 200 ? 3 : 2;
        f(DACH[t], l, yr, r - l, 12); f(DACH[t + 1], l, yr, Math.max(1, r - l - 7), 3); f(DACH[0], l, yr + 10, r - l, 2); f(DACH[t - 1], r - 2, yr, 2, 11);
      }
    }
    f(STAMM[0], 66, 30, 324, 13); f(HOLZ[4], 66, 30, 324, 3); f(HOLZ[2], 66, 33, 324, 7);
    f(STAMM[0], 6, 218, 444, 12); f(HOLZ[2], 6, 218, 444, 7); f(HOLZ[3], 6, 218, 444, 2);
    // Schornstein
    f(STEIN[2], 330, 8, 46, 82); f(STEIN[3], 330, 8, 12, 82); f(STEIN[1], 362, 8, 14, 82); f(STEIN[4], 325, 2, 56, 6); f(STEIN[2], 325, 8, 56, 8);
    for (y = 24; y < 86; y += 13) { f(STEIN[0], 330, y, 46, 2); f(STEIN[0], 342 + (y % 26), y, 2, 13); }
  }, 470, [[0, -6, 0, 0]]); }
};

// Hecke: helle Blätter oben, dunkle Vorderseite dort, wo darunter nichts anschließt
// s: Spalte der Kachel, damit nebeneinander nicht dasselbe Muster steht
function hecke(links, rechts, oben, unten, s) {
  s = s || 0;
  return ding(50, 66, function (f) {
    var x0 = links ? 0 : 4, x1 = rechts ? 50 : 46, y0 = oben ? 0 : 6, i;
    var y1 = oben ? y0 : y0 + 12; // oben offen: die Büschel bilden den Umriss
    f(LAUB2[1], x0, y1, x1 - x0, (unten ? 66 : 60) - y1);
    for (i = 0; i < 26; i++) { // kleine Büschel, unregelmäßig
      var bx = x0 + 5 + Math.floor(streu(i, s, 40) * (x1 - x0 - 10)), by = y0 + 6 + Math.floor(i / 26 * 32) + (oben ? 0 : 4);
      bueschel(f, bx, by, 4 + Math.floor(streu(i, s, 42) * 4), streu(i, s, 45) > .3 ? LAUB : LAUB2);
    }
    if (!unten) { f(LAUB2[1], x0, 44, x1 - x0, 17); for (i = 0; i < 22; i++) f(i % 3 ? LAUB2[0] : LAUB2[2], x0 + Math.floor(streu(i, s + 3, 41) * (x1 - x0 - 3)), 46 + Math.floor(streu(i, s + 9, 41) * 13), 3, 2); }
  });
}

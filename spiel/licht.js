// Tiefe: Schatten, Spiegelung, Lichtflecken, Randlicht, Dunst und Zeichnen von hinten nach vorn.
// Kachel-Blatt und Spiel benutzen dieselbe Funktion zeichneSzene().
var UMGEBUNG = { farbe: null, schleier: 1 }; // farbe: später Wetter/Tageszeit; schleier: Stärke von Dunst und Licht (0 bis 2)

// Wer weiter unten steht (größeres y = Fußpunkt), wird später gezeichnet und liegt davor.
function sortiere(liste) { return liste.slice().sort(function (a, b) { return a.y - b.y; }); }

// Pixel-Ellipse ohne weiche Kante
function ellipse(g, farbe, cx, cy, rx, ry) {
  g.fillStyle = farbe;
  for (var y = -ry; y < ry; y += 2) {
    var w = Math.round(rx * Math.sqrt(1 - Math.pow((y + 1) / ry, 2)));
    g.fillRect(Math.round(cx - w), Math.round(cy + y), 2 * w, 2);
  }
}
// Schatten auf einer weißen Schicht mit "darken": Überlappungen addieren sich nicht.
function schattenForm(g, cx, cy, rx, ry) {
  ellipse(g, "#c6bbdc", cx, cy, Math.round(rx), Math.round(ry));
  ellipse(g, "#9d8fc0", cx, cy, Math.round(rx * .82), Math.round(ry * .8));
}
var HELD_SCHATTEN = [[12, 0, 34, 11], [2, -1, 24, 8]];

// Ninja mit warmem Randlicht oben links (Bilddatei bleibt unverändert, ohne getImageData)
function heldMitLicht(img, spalte, zeile, spiegel, zb) {
  zb = zb || 96; // Zellbreite: 96 beim Laufen, 192 bei den Kampfbildern
  function bild() { var c = leinwand(zb, 144), g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; }
  var q = bild(); // erst spiegeln, dann beleuchten: das Licht bleibt links
  if (spiegel) { q[1].translate(zb, 0); q[1].scale(-1, 1); }
  q[1].drawImage(img, spalte * zb * 2, zeile * 288, zb * 2, 288, 0, 0, zb, 144);
  var a = bild(), kante = bild();
  kante[1].drawImage(q[0], 0, 0);
  kante[1].globalCompositeOperation = "source-in"; kante[1].fillStyle = "#ffe6a8"; kante[1].fillRect(0, 0, zb, 144);
  kante[1].globalCompositeOperation = "destination-out"; kante[1].drawImage(q[0], 1, 1);
  a[1].drawImage(q[0], 0, 0);
  a[1].globalAlpha = .55; a[1].drawImage(kante[0], 0, 0);
  a[0].fussX = zb / 2; a[0].fussY = 140; a[0].schatten = HELD_SCHATTEN;
  return a[0];
}

function zeichneDing(g, d) { g.drawImage(d.bild, Math.round(d.x - d.bild.fussX), Math.round(d.y - d.bild.fussY)); }

// Spiegelbild im Wasser: kopfüber unter dem Fußpunkt, zeilenweise wellig, nur auf Wasser sichtbar
function spiegelung(g, karte, b, h, liste) {
  var s = leinwand(b, h), t = s.getContext("2d"), m = leinwand(b, h), u = m.getContext("2d");
  liste.forEach(function (d) {
    var img = d.bild, x = Math.round(d.x - img.fussX), y = Math.round(d.y);
    for (var z = 0; z < img.fussY; z += 3) t.drawImage(img, 0, img.fussY - z - 3, img.width, 3, x + Math.round(Math.sin((y + z) / 5) * 2), y + z, img.width, 3);
  });
  for (var j = 0; j * 48 < h; j++) for (var i = 0; i * 48 < b; i++) if (karte(i, j) === "W") {
    var oben = karte(i, j - 1) === "W" || karte(i, j - 1) === "b" ? 0 : 18;
    u.fillRect(i * 48 + (karte(i - 1, j) === "W" ? 0 : 6), j * 48 + oben, 48 - (karte(i - 1, j) === "W" ? 0 : 6) - (karte(i + 1, j) === "W" ? 0 : 6), 48 - oben);
  }
  t.globalCompositeOperation = "destination-in"; t.drawImage(m, 0, 0);
  g.globalAlpha = .36; g.drawImage(s, 0, 0); g.globalAlpha = 1;
}

function kartenSchatten(t, karte, b, h) {
  for (var j = 0; j * 48 < h; j++) for (var i = 0; i * 48 < b; i++) {
    if (karte(i, j) === "K" || karte(i, j) === "T" || karte(i, j - 1) !== "K") continue;
    for (var x = 0; x < 48; x += 2) { // Klippe wirft Schatten nach unten rechts
      var tief = 22 + Math.floor(streu((i * 48 + x) >> 3, j, 70) * 6);
      t.fillStyle = "#9d8fc0"; t.fillRect(i * 48 + x, j * 48, 2, tief);
      t.fillStyle = "#c6bbdc"; t.fillRect(i * 48 + x, j * 48 + tief, 2, 8);
    }
  }
}

// Lichtflecken unter Baumkronen und im Wald
function lichtflecken(g, stellen) {
  g.globalCompositeOperation = "lighter";
  stellen.forEach(function (p, n) {
    for (var i = 0; i < p[3]; i++) {
      var x = p[0] + (streu(n, i, 71) - .5) * p[2] * 2, y = p[1] + (streu(n, i, 72) - .5) * p[2], r = 5 + Math.floor(streu(n, i, 73) * 11);
      ellipse(g, "rgba(120,100,30,.13)", x, y, r * 2, r); ellipse(g, "rgba(120,100,30,.12)", x, y, r, Math.round(r / 2) * 1);
    }
  });
  g.globalCompositeOperation = "source-over";
}

// Dunst in der Ferne (oben) und warmes Licht von oben links. Steht still, Stärke: UMGEBUNG.schleier
function atmosphaere(g, b, h) {
  var i, s = UMGEBUNG.schleier;
  g.globalAlpha = Math.min(1, s);
  for (i = 0; i < 12; i++) { g.fillStyle = "rgba(176,204,236," + (.2 * (1 - i / 12) * Math.max(1, s)).toFixed(3) + ")"; g.fillRect(0, i * h / 30, b, Math.ceil(h / 30)); }
  g.globalCompositeOperation = "soft-light";
  var v = g.createLinearGradient(0, 0, b, h);
  v.addColorStop(0, "rgba(255,214,140,.75)"); v.addColorStop(.55, "rgba(255,214,140,0)"); v.addColorStop(1, "rgba(60,40,120,.6)");
  g.fillStyle = v; g.fillRect(0, 0, b, h);
  g.globalAlpha = 1;
  if (UMGEBUNG.farbe) { g.globalCompositeOperation = "multiply"; g.fillStyle = UMGEBUNG.farbe; g.fillRect(0, 0, b, h); }
  g.globalCompositeOperation = "source-over";
}

// Feste Schatten (Klippe, Dinge, Haus) auf eine weiße Schicht
function schattenSchicht(karte, b, h, liste) {
  var s = leinwand(b, h), t = s.getContext("2d");
  t.fillStyle = "#fff"; t.fillRect(0, 0, b, h);
  t.globalCompositeOperation = "darken";
  kartenSchatten(t, karte, b, h);
  liste.forEach(function (d) { d.bild.schatten.forEach(function (e) { if (e[2]) schattenForm(t, d.x + e[0], d.y + e[1], e[2], e[3]); }); });
  // Haus: Schatten als Schräge rechts neben der Wand
  liste.forEach(function (d) { if (d.haus) { t.fillStyle = "#9d8fc0"; for (var z = 0; z < 210; z += 2) t.fillRect(d.x + 192, d.y - 222 + z, Math.min(54, z * .5), 2); t.fillRect(d.x - 180, d.y - 14, 400, 18); } });
  return s;
}

// karte(x,y) -> Zeichen; dinge: [{bild, x, y}] mit y = Fußpunkt; licht: [[x, y, radius, anzahl]]
function zeichneSzene(ziel, karte, b, h, dinge, licht, px, py) {
  var c = leinwand(b, h), g = c.getContext("2d"), liste = sortiere(dinge);
  g.imageSmoothingEnabled = false;
  for (var j = 0; j * 48 < h; j++) for (var i = 0; i * 48 < b; i++) maleKachel(g, karte, i, j, i * 48, j * 48);
  spiegelung(g, karte, b, h, liste);
  g.globalCompositeOperation = "multiply"; g.drawImage(schattenSchicht(karte, b, h, liste), 0, 0); g.globalCompositeOperation = "source-over";
  lichtflecken(g, licht || []);
  liste.forEach(function (d) { zeichneDing(g, d); });
  atmosphaere(g, b, h);
  ziel.drawImage(c, px, py);
}

if (typeof module !== "undefined") module.exports = { sortiere: sortiere };

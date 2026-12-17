// Start: Welt vorab zeichnen ("backen"), dann je Bild nur den sichtbaren Ausschnitt zusammensetzen.
var wahl = new URLSearchParams(location.search);
function zahl(name, standard, min, max) { var v = parseFloat(wahl.get(name)); return isFinite(v) ? Math.max(min, Math.min(max, v)) : standard; }
// Einstellbar: index.html?b=1280&h=720&zoom=0.75&schleier=0.5
BREITE = zahl("b", 960, 320, 2560); HOEHE = zahl("h", 540, 180, 1440);
var ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2], zoom = zahl("zoom", 1, 0.5, 2);
UMGEBUNG.schleier = zahl("schleier", 1, 0, 2);

var canvas = document.getElementById("bild");
canvas.width = BREITE; canvas.height = HOEHE;
var held = neuerHeld(START.x, START.y), fehlt = null, welt = null, gitter = null, maus = null, neuPlanen = 0;
var messung = { backen: 0, bild: 0 };
var weltB = WELT_B * 48, weltH = WELT_H * 48;

// ---------- Welt backen ----------
function bildFuer(d) {
  if (d.art === "zaun") return DINGE.zaun((d.v & 1) > 0, (d.v & 2) > 0);
  if (d.art === "hecke") { var c = hecke(d.v > 0, d.v < 5, false, false, d.v); c.fussX = 24; c.fussY = 62; c.schatten = [[10, 0, 30, 9]]; return c; }
  return DINGE[d.art](d.v);
}
function backe(fertig) {
  var start = performance.now(), boden = leinwand(weltB, weltH), g = boden.getContext("2d"), n = 0, i = 0, vorrat = {}, dinge = [];
  var alle = WELT_B * WELT_H, ctx = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  function teil() { // in Häppchen, damit man den Fortschritt sieht
    var bis = performance.now() + 30;
    for (; n < alle && performance.now() < bis; n++) maleKachel(g, kachelBild, n % WELT_B, Math.floor(n / WELT_B), (n % WELT_B) * 48, Math.floor(n / WELT_B) * 48);
    for (; n === alle && i < DINGE_ORTE.length && performance.now() < bis; i++) {
      var d = DINGE_ORTE[i], k = d.art + ":" + d.v;
      vorrat[k] = vorrat[k] || bildFuer(d);
      dinge.push({ bild: vorrat[k], x: d.x, y: d.y, haus: d.art === "haus", durchsichtig: DURCHSICHTIG[d.art] < 0 ? vorrat[k].height + DURCHSICHTIG[d.art] : DURCHSICHTIG[d.art] || 0 });
    }
    ctx.fillStyle = "#17141f"; ctx.fillRect(0, 0, BREITE, HOEHE);
    ctx.fillStyle = "#f2e9d8"; ctx.font = "20px monospace";
    ctx.fillText("Die Wiese entsteht … " + Math.round(n / alle * 100) + " %", BREITE / 2 - 140, HOEHE / 2);
    if (n < alle || i < DINGE_ORTE.length) return requestAnimationFrame(teil);

    dinge = sortiere(dinge);
    spiegelung(g, kachelBild, weltB, weltH, dinge);
    var licht = leinwand(weltB, weltH);
    lichtflecken(licht.getContext("2d"), dinge.filter(function (d) { return d.bild === vorrat["baum:0"]; })
      .map(function (d) { return [d.x, d.y - 10, 140, 24]; }).concat([[36 * 48, 13 * 48, 150, 16], [36 * 48, 26 * 48, 150, 16]]));
    var wasser = leinwand(weltB, weltH), wg = wasser.getContext("2d");
    for (var y = 0; y < WELT_H; y++) for (var x = 0; x < WELT_B; x++) if (KARTE[y][x] === "W") {
      var oben = "Wb".indexOf(kachelBild(x, y - 1)) >= 0 ? 0 : 18;
      wg.fillRect(x * 48, y * 48 + oben, 48, 48 - oben);
    }
    welt = { boden: boden, schatten: schattenSchicht(kachelBild, weltB, weltH, dinge), licht: licht, wasser: wasser, dinge: dinge };
    gitter = baueGitter(frei, weltB, weltH);
    messung.backen = Math.round(performance.now() - start);
    console.log("Welt gebacken in " + messung.backen + " ms");
    fertig();
  }
  teil();
}

// ---------- Ninja: jedes Bild einmal mit Randlicht vorbereiten ----------
var roh = ladeHeld(function (datei) { fehlt = datei; }), heldBilder = {};
function ninja(b) {
  var k = b.ansicht + b.spalte + "," + b.zeile + (b.spiegel ? "s" : "");
  return heldBilder[k] = heldBilder[k] || heldMitLicht(roh[b.ansicht], b.spalte, b.zeile, b.spiegel);
}

// ---------- Zeichnen ----------
var sicht = leinwand(1, 1), sichtSchatten = leinwand(1, 1), spiegel = leinwand(96, 150), verdeckt = leinwand(96, 144), cam = { x: 0, y: 0 };
function passend(c, b, h) { if (c.width !== b || c.height !== h) { c.width = b; c.height = h; } var g = c.getContext("2d"); g.imageSmoothingEnabled = false; return g; }

function zeichne(ctx) {
  var t0 = performance.now(), vb = Math.ceil(BREITE / zoom), vh = Math.ceil(HOEHE / zoom);
  cam = kamera(held, vb, vh);
  var r = zoom % 1 === 0 ? 1 : (zoom * 2) % 1 === 0 ? 2 : 4; // sonst blinken dünne Linien beim Verkleinern
  cam.x -= cam.x % r; cam.y -= cam.y % r;
  var g = passend(sicht, vb, vh), s = passend(sichtSchatten, vb, vh), bild = ninja(heldBild(held));
  var hx = Math.round(held.x), hy = Math.round(held.y), hl = hx - 48, ho = hy - 140;
  g.fillStyle = "#17141f"; g.fillRect(0, 0, vb, vh);
  g.drawImage(welt.boden, -cam.x, -cam.y);

  // Spiegelbild des Ninja, nur auf dem Wasser
  var sp = spiegel.getContext("2d");
  sp.clearRect(0, 0, 96, 150);
  for (var z = 0; z < 140; z += 3) sp.drawImage(bild, 0, 137 - z, 96, 3, Math.round(Math.sin((hy + z) / 5) * 2), z, 96, 3);
  sp.globalCompositeOperation = "destination-in"; sp.drawImage(welt.wasser, -hl, -hy); sp.globalCompositeOperation = "source-over";
  g.globalAlpha = .36; g.drawImage(spiegel, hl - cam.x, hy - cam.y); g.globalAlpha = 1;

  // Schatten: feste Schicht plus Ninja, überlappend nicht doppelt dunkel
  s.globalCompositeOperation = "source-over"; s.fillStyle = "#fff"; s.fillRect(0, 0, vb, vh);
  s.drawImage(welt.schatten, -cam.x, -cam.y);
  s.globalCompositeOperation = "darken";
  HELD_SCHATTEN.forEach(function (e) { schattenForm(s, hx - cam.x + e[0], hy - cam.y + e[1], e[2], e[3]); });
  g.globalCompositeOperation = "multiply"; g.drawImage(sichtSchatten, 0, 0);
  g.globalCompositeOperation = "lighter"; g.drawImage(welt.licht, -cam.x, -cam.y);
  g.globalCompositeOperation = "source-over";

  // Von hinten nach vorn: wer weiter unten steht, liegt davor
  var davor = [], gemalt = false;
  function maleNinja() { g.drawImage(bild, hl - cam.x, ho - cam.y); gemalt = true; }
  welt.dinge.forEach(function (d) {
    var l = d.x - d.bild.fussX, o = d.y - d.bild.fussY;
    if (l > cam.x + vb || l + d.bild.width < cam.x || o > cam.y + vh || o + d.bild.height < cam.y) return;
    if (!gemalt && d.y > hy) maleNinja();
    g.drawImage(d.bild, l - cam.x, o - cam.y);
    if (d.y > hy && d.durchsichtig && l < hl + 96 && l + d.bild.width > hl && o < ho + 144 && o + d.bild.height > ho) davor.push([d.bild, l, o, d.durchsichtig]);
  });
  if (!gemalt) maleNinja();

  // Wo Krone oder Dach den Ninja verdecken, und nur dort, scheint er durch
  if (davor.length) {
    var v = verdeckt.getContext("2d");
    v.globalCompositeOperation = "source-over"; v.clearRect(0, 0, 96, 144);
    davor.forEach(function (d) { v.drawImage(d[0], 0, 0, d[0].width, d[3], d[1] - hl, d[2] - ho, d[0].width, d[3]); });
    v.globalCompositeOperation = "source-in"; v.drawImage(bild, 0, 0);
    g.globalAlpha = .6; g.drawImage(verdeckt, hl - cam.x, ho - cam.y); g.globalAlpha = 1;
  }
  atmosphaere(g, vb, vh);
  ctx.drawImage(sicht, 0, 0, vb, vh, 0, 0, Math.round(vb * zoom), Math.round(vh * zoom));
  anzeige(ctx);
  messung.bild = messung.bild * .95 + (performance.now() - t0) * .05;
}

// Platzhalter, bis in Schritt 3 die richtige Anzeige kommt
function anzeige(ctx) {
  var x = BREITE / 2 - 100, y = HOEHE - 22;
  ctx.fillStyle = "#17141f"; ctx.fillRect(x - 2, y - 2, 204, 12);
  ctx.fillStyle = held.rennt ? "#f2c14e" : "#8a7a52"; ctx.fillRect(x, y, Math.round(200 * held.ausdauer), 8);
  ctx.font = "14px monospace"; ctx.fillStyle = "#f2e9d8";
  ctx.fillText("Klick/WASD: laufen   R: rennen (" + (held.rennt ? "an" : "aus") + ")   +/-: Zoom " + zoom, 12, 20);
  if (fehlt) ctx.fillText("Bild fehlt: " + fehlt, 12, 40);
}

// ---------- Maus und Zoom ----------
function mausOrt(e) {
  var r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
}
function geheZuMaus() { held.weg = findePfad(gitter, held, { x: maus.x / zoom + cam.x, y: maus.y / zoom + cam.y }); }
canvas.addEventListener("mousedown", function (e) { if (e.button !== 0 || !gitter) return; e.preventDefault(); maus = mausOrt(e); neuPlanen = .12; geheZuMaus(); });
addEventListener("mousemove", function (e) { if (maus) maus = mausOrt(e); });
addEventListener("mouseup", function (e) { if (e.button === 0) maus = null; });
addEventListener("blur", function () { maus = null; });
canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return; // Browser-Zoom in Ruhe lassen
  var neu = e.key === "+" ? 1 : e.key === "-" ? -1 : 0;
  if (!neu) return;
  var i = ZOOMS.indexOf(zoom);
  zoom = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, (i < 0 ? 2 : i) + neu))];
});

var bereit = 0;
function los() {
  if (++bereit < 4) return; // Welt und 3 Ninja-Streifen
  starte(canvas, function (ein, dt) {
    if (maus && (neuPlanen -= dt) <= 0) { neuPlanen = .12; geheZuMaus(); } // gedrückt halten
    bewegeHeld(held, ein, dt, frei);
  }, zeichne);
}
["unten", "oben", "seite"].forEach(function (n) { roh[n].addEventListener("load", los); });
backe(los);

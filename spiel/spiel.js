// Start: Welt vorab zeichnen ("backen"), dann je Bild nur den sichtbaren Ausschnitt zusammensetzen.
var wahl = new URLSearchParams(location.search);
function zahl(name, standard, min, max) { var v = parseFloat(wahl.get(name)); return isFinite(v) ? Math.max(min, Math.min(max, v)) : standard; }
// Einstellbar: index.html?b=1280&h=720&zoom=0.75&schleier=0.5
BREITE = zahl("b", 960, 320, 2560); HOEHE = zahl("h", 540, 180, 1440);
var ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2], zoom = zahl("zoom", 1, 0.5, 2);
UMGEBUNG.schleier = zahl("schleier", 1, 0, 2);

var canvas = document.getElementById("bild");
canvas.width = BREITE; canvas.height = HOEHE;
var held = neuerHeld(START.x, START.y), welt = null, gitter = null, maus = null, neuPlanen = 0;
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
// Ohne alle Bilder startet das Spiel nicht: dann sagen, was fehlt, statt bei 100 % stehen zu bleiben
function bildFehlt(datei) { document.body.style.color = "#f2e9d8"; document.body.textContent = "Bild fehlt: " + datei + " – bitte die ZIP-Datei ganz entpacken."; }
var roh = ladeHeld(bildFehlt), heldBilder = {};
function ninja(b) { // b.blatt: Kampfbild (192 breit), sonst Laufstreifen
  var quelle = b.blatt ? "kampf_" + b.blatt : b.ansicht, k = quelle + b.spalte + "," + b.zeile + (b.spiegel ? "s" : "");
  return heldBilder[k] = heldBilder[k] || heldMitLicht(roh[quelle], b.spalte, b.zeile, b.spiegel, b.blatt ? 192 : 96);
}
["unten", "oben", "seite", "seite_links"].forEach(function (n) { roh["kampf_" + n] = new Image(); roh["kampf_" + n].onerror = function () { bildFehlt(this.src); }; roh["kampf_" + n].src = "grafik/ninja_kampf_" + n + ".png"; });

// ---------- Kampf ----------
var klickRing = null, lage, maus_ziel = false, altGedrueckt = false, beuteSchilder = [];
held.besitz = neuerBesitz(); ruesteStufen(held); ruesteHeld(held); rechneBonus(held); held.heim = { x: START.x, y: START.y };
waehleStil(wahl.get("hud"));
function neuesSpiel() {
  lage = neueLage();
  lage.beimTod = function (g) { lasseFallen(lage, g, frei); gibErfahrung(held, GEGNER_ARTEN[g.art].ep, lage); };
}
neuesSpiel();
// Skelett-Gruppen; ?gruppen=neu stellt zum Ausprobieren andere Gegner aus der App auf
(wahl.get("gruppen") === "neu" ? [[23, 15.5, 3, "schleim"], [19, 27, 3, "pilz"], [35, 20.5, 4, "fledermaus"], [20, 11, 2, "geist"]] : [[23, 15.5, 4, "skelett"], [19, 27, 3, "skelett"], [35, 20.5, 5, "skelett"]])
  .forEach(function (p) { neueGruppe(lage, p[3], p[0] * 48, p[1] * 48, p[2], frei); });
var gegnerRoh = {}, gegnerBilder = {};
Object.keys(GEGNER_ARTEN).forEach(function (art) { gegnerRoh[art] = new Image(); gegnerRoh[art].onerror = function () { bildFehlt(this.src); }; gegnerRoh[art].src = "grafik/gegner_" + GEGNER_ARTEN[art].bild + ".png"; });

function gegnerBild(art) { return gegnerBilder[art] = gegnerBilder[art] || wesenBild(gegnerRoh[art]); }
// ?gang=wippen|beine|huepfen|schweben und ?tod=fallen|zerfallen|aufloesen überschreiben die Vorgabe je Art
function maleGegner(g, o) {
  var a = GEGNER_ARTEN[o.art];
  g.save();
  g.translate(Math.round(o.x - cam.x), Math.round(o.y - cam.y));
  if (a.groesse) g.scale(a.groesse, a.groesse);
  maleWesen(g, gegnerBild(o.art), o, lage.zeit, GANG_ARTEN[wahl.get("gang")] ? wahl.get("gang") : a.gang, TOD_ARTEN[wahl.get("tod")] ? wahl.get("tod") : a.tod, a.ausholen);
  g.restore();
}
// Funken, Schadenszahlen und der Lebensbalken des Ziels
function maleKampfAnzeige(g) {
  function sx(x) { return Math.round((x - cam.x) * zoom); }
  function sy(y) { return Math.round((y - cam.y) * zoom); }
  var ziel = held.ziel || maus && gegnerBei(lage, maus.x / zoom + cam.x, maus.y / zoom + cam.y) || zeiger && gegnerBei(lage, zeiger.x / zoom + cam.x, zeiger.y / zoom + cam.y);
  g.textAlign = "center";
  lage.gegner.forEach(function (o) {
    if (o.tot || o !== ziel && o.leben === o.max) return;
    var x = sx(o.x), y = sy(o.y - 122), b = o === ziel ? 70 : 40;
    g.fillStyle = "#17141f"; g.fillRect(x - b / 2 - 2, y - 2, b + 4, 9);
    g.fillStyle = "#c8323c"; g.fillRect(x - b / 2, y, Math.round(b * o.leben / o.max), 5);
    if (o === ziel) schrift(g, GEGNER_ARTEN[o.art].name, x, y - 7, "#f2e9d8", 14);
  });
  lage.zahlen.forEach(function (z) { g.globalAlpha = Math.min(1, (.9 - z.t) * 3); schrift(g, z.wert, sx(z.x), sy(z.y - z.t * 40), z.farbe, z.gross ? 26 : 17); });
  g.globalAlpha = 1; g.textAlign = "left";
}
function schrift(g, text, x, y, farbe, px) {
  g.font = "bold " + px + "px monospace";
  g.fillStyle = "#17141f"; g.fillText(text, Math.round(x) + 2, Math.round(y) + 2);
  g.fillStyle = farbe; g.fillText(text, Math.round(x), Math.round(y));
}

// ---------- Zeichnen ----------
var sicht = leinwand(1, 1), sichtSchatten = leinwand(1, 1), spiegel = leinwand(192, 150), verdeckt = leinwand(192, 144), cam = { x: 0, y: 0 };
function passend(c, b, h) { if (c.width !== b || c.height !== h) { c.width = b; c.height = h; } var g = c.getContext("2d"); g.imageSmoothingEnabled = false; return g; }

function zeichne(ctx) {
  var t0 = performance.now(), vb = Math.ceil(BREITE / zoom), vh = Math.ceil(HOEHE / zoom);
  cam = kamera(held, vb, vh);
  var r = zoom % 1 === 0 ? 1 : (zoom * 2) % 1 === 0 ? 2 : 4; // sonst blinken dünne Linien beim Verkleinern
  cam.x -= cam.x % r; cam.y -= cam.y % r;
  if (lage.wackeln > 0) { cam.x += Math.random() < .5 ? -r * 2 : r * 2; cam.y += Math.random() < .5 ? -r : r; }
  var g = passend(sicht, vb, vh), s = passend(sichtSchatten, vb, vh), bild = ninja(kampfBild(held) || heldBild(held));
  var bb = bild.width, hx = Math.round(held.x), hy = Math.round(held.y), hl = hx - bild.fussX, ho = hy - bild.fussY;
  g.fillStyle = "#17141f"; g.fillRect(0, 0, vb, vh);
  g.drawImage(welt.boden, -cam.x, -cam.y);

  // Spiegelbild des Ninja, nur auf dem Wasser
  var sp = spiegel.getContext("2d");
  sp.clearRect(0, 0, 192, 150);
  for (var z = 0; z < 140; z += 3) sp.drawImage(bild, 0, 137 - z, bb, 3, Math.round(Math.sin((hy + z) / 5) * 2), z, bb, 3);
  sp.globalCompositeOperation = "destination-in"; sp.drawImage(welt.wasser, -hl, -hy); sp.globalCompositeOperation = "source-over";
  g.globalAlpha = .36; g.drawImage(spiegel, hl - cam.x, hy - cam.y); g.globalAlpha = 1;

  // Schatten: feste Schicht plus Ninja, überlappend nicht doppelt dunkel
  s.globalCompositeOperation = "source-over"; s.fillStyle = "#fff"; s.fillRect(0, 0, vb, vh);
  s.drawImage(welt.schatten, -cam.x, -cam.y);
  s.globalCompositeOperation = "darken";
  HELD_SCHATTEN.forEach(function (e) { schattenForm(s, hx - cam.x + e[0], hy - cam.y + e[1], e[2], e[3]); });
  lage.gegner.forEach(function (o) { if (!o.tot) schattenForm(s, o.x - cam.x + 4, o.y - cam.y, 26, 9); });
  g.globalCompositeOperation = "multiply"; g.drawImage(sichtSchatten, 0, 0);
  g.globalCompositeOperation = "lighter"; g.drawImage(welt.licht, -cam.x, -cam.y);
  g.globalCompositeOperation = "source-over";

  // Von hinten nach vorn: wer weiter unten steht, liegt davor
  var davor = [];
  var figuren = sortiere([{ y: hy, male: function () { g.drawImage(bild, hl - cam.x, ho - cam.y); } }]
    .concat(lage.gegner.map(function (o) { return { y: o.tot ? o.y - 30 : o.y, male: function () { maleGegner(g, o); } }; })));
  var naechste = 0;
  function maleFiguren(bis) { while (naechste < figuren.length && figuren[naechste].y < bis) figuren[naechste++].male(); }
  welt.dinge.forEach(function (d) {
    var l = d.x - d.bild.fussX, o = d.y - d.bild.fussY;
    if (l > cam.x + vb || l + d.bild.width < cam.x || o > cam.y + vh || o + d.bild.height < cam.y) return;
    maleFiguren(d.y);
    g.drawImage(d.bild, l - cam.x, o - cam.y);
    if (d.y > hy && d.durchsichtig && l < hl + bb && l + d.bild.width > hl && o < ho + 144 && o + d.bild.height > ho) davor.push([d.bild, l, o, d.durchsichtig]);
  });
  maleFiguren(Infinity);
  // Steht ein Gegner davor, bleibt der Ninja schwach sichtbar
  if (!held.tot && lage.gegner.some(function (o) { return !o.tot && o.y > hy && o.y < hy + 110 && Math.abs(o.x - hx) < 60; })) { g.globalAlpha = .45; g.drawImage(bild, hl - cam.x, ho - cam.y); g.globalAlpha = 1; }

  // Gegner hinter Krone oder Dach schimmern durch, sonst wird man von Unsichtbaren getroffen
  lage.gegner.forEach(function (o) {
    if (o.tot || !welt.dinge.some(function (d) { var l = d.x - d.bild.fussX, o2 = d.y - d.bild.fussY; return d.durchsichtig && d.y > o.y && Math.abs(o.x - d.x) < d.bild.width / 2 && o.y - 100 < o2 + d.durchsichtig && o.y > o2; })) return;
    g.globalAlpha = .45; maleGegner(g, o); g.globalAlpha = 1;
  });

  // Wo Krone oder Dach den Ninja verdecken, und nur dort, scheint er durch
  if (davor.length) {
    var v = verdeckt.getContext("2d");
    v.globalCompositeOperation = "source-over"; v.clearRect(0, 0, 192, 144);
    davor.forEach(function (d) { v.drawImage(d[0], 0, 0, d[0].width, d[3], d[1] - hl, d[2] - ho, d[0].width, d[3]); });
    v.globalCompositeOperation = "source-in"; v.drawImage(bild, 0, 0);
    g.globalAlpha = .6; g.drawImage(verdeckt, hl - cam.x, ho - cam.y); g.globalAlpha = 1;
  }
  atmosphaere(g, vb, vh);
  maleBeute(g);
  if (klickRing) {
    var alter = (performance.now() - klickRing.t) / 350;
    if (alter >= 1) klickRing = null;
    else { g.strokeStyle = "rgba(255,226,150," + (1 - alter) + ")"; g.lineWidth = 3; g.beginPath(); g.ellipse(klickRing.x - cam.x, klickRing.y - cam.y, 18 - alter * 12, 9 - alter * 6, 0, 0, 7); g.stroke(); }
  }
  if (zeiger) canvas.style.cursor = gegnerBei(lage, zeiger.x / zoom + cam.x, zeiger.y / zoom + cam.y) ? "crosshair" : beuteBei(zeiger.x, zeiger.y) || hudFelder.some(function (f) { return f.art !== "flaeche" && zeiger.x >= f.x && zeiger.y >= f.y && zeiger.x < f.x + f.b && zeiger.y < f.y + f.h; }) ? "pointer" : "default";
  lage.funken.forEach(function (f) { var x = Math.round(f.x - cam.x), y = Math.round(f.y - cam.y), s = f.t < .2 ? 5 : 3; g.fillStyle = "#17141f"; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = f.farbe; g.fillRect(x, y, s, s); });
  if (lage.aufstieg) { // Lichtring und aufsteigende Funken beim Stufenaufstieg
    var t = lage.aufstieg, ax = held.x - cam.x, ay = held.y - cam.y;
    g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgba(255,210,90," + (1 - t) + ")"; g.lineWidth = 5;
    g.beginPath(); g.ellipse(ax, ay, 20 + t * 110, 10 + t * 50, 0, 0, 7); g.stroke();
    g.fillStyle = "rgba(255,230,150," + (1 - t) + ")";
    for (var i = 0; i < 14; i++) g.fillRect(Math.round(ax + Math.sin(i * 2.4) * 34), Math.round(ay - t * (90 + i * 9) - (i * 13) % 40), 4, 10);
    g.globalCompositeOperation = "source-over";
  }
  if (lage.wirbel) { g.strokeStyle = "#ffe296"; g.lineWidth = 4; g.beginPath(); g.ellipse(lage.wirbel.x - cam.x, lage.wirbel.y - 40 - cam.y, 70 + lage.wirbel.t * 160, 36 + lage.wirbel.t * 80, 0, lage.wirbel.t * 25, lage.wirbel.t * 25 + 4.5); g.stroke(); }
  ctx.drawImage(sicht, 0, 0, vb, vh, 0, 0, Math.round(vb * zoom), Math.round(vh * zoom));
  maleSchilder(ctx);
  maleKampfAnzeige(ctx);
  anzeige(ctx);
  messung.bild = messung.bild * .95 + (performance.now() - t0) * .05;
}

function anzeige(ctx) {
  maleHud(ctx, held, BREITE, HOEHE);
  if (held.tot > .8) { // sagt, dass es gleich weitergeht
    ctx.textAlign = "center"; var rest = Math.max(1, Math.ceil(WIEDER_DA - held.tot));
    if (held.akt.rolle === "tod") schrift(ctx, "Du bist gefallen", BREITE / 2, HOEHE / 2 - 120, "#f27a5a", 30);
    schrift(ctx, "Weiter am Startpunkt in " + rest + " …", BREITE / 2, HOEHE / 2 - 90, "#f2e9d8", 16); ctx.textAlign = "left";
  }
  maleFenster(ctx, held, BREITE, HOEHE, zeiger);
  if (karteOffen) maleKarte(ctx, held, lage, BREITE, HOEHE);
  if (pause) maleMenue(ctx, BREITE, HOEHE);
  if (pause || karteOffen || offen.inventar || offen.werte || offen.baum) return; // Hilfe nicht über die Fenster schreiben
  ctx.textAlign = "left"; schrift(ctx, "Esc: Menü und Tasten" + (held.rennt ? "   ·   Rennen an (R)" : "") + (zoom !== 1 ? "   ·   Zoom " + zoom : ""), 12, 20, "#f2e9d8", 12);
}

// Sachen am Boden mit Namen (Gold und Tränke nur mit Alt)
function maleBeute(g) {
  lage.beute.forEach(function (b) {
    var x = Math.round(b.x - cam.x), y = Math.round(b.y - cam.y), spring = b.t < .3 ? -Math.round(Math.sin(b.t / .3 * Math.PI) * 26) : 0;
    if (b.art === "gold") for (var i = 0; i < Math.min(9, 3 + b.menge / 2); i++) { g.fillStyle = "#17141f"; g.fillRect(x - 10 + i * 7 % 19 - 1, y - 4 - (i % 3) * 3 + spring - 1, 7, 6); g.fillStyle = i % 2 ? "#f2d24e" : "#c89b30"; g.fillRect(x - 10 + i * 7 % 19, y - 4 - (i % 3) * 3 + spring, 5, 4); }
    else malDing(g, b.ding, x - 12, y - 20 + spring, 24, 24);
  });
}
function maleSchilder(g) {
  g.textAlign = "center";
  beuteSchilder = [];
  lage.beute.forEach(function (b) {
    var x = Math.round((b.x - cam.x) * zoom), y = Math.round((b.y - cam.y) * zoom);
    var zeige = altGedrueckt || b.art === "ding" && b.ding.art !== "trank";
    if (!zeige) return;
    var name = b.art === "gold" ? b.menge + " Gold" : b.ding.name;
    g.font = "bold 12px monospace";
    var br = g.measureText(name).width + 10, oben = y - Math.round(40 * zoom);
    while (beuteSchilder.some(function (s) { return Math.abs(s.x - x) < (s.b + br) / 2 && Math.abs(s.y - oben) < 15; })) oben -= 16; // Schilder stapeln
    beuteSchilder.push({ x: x, y: oben, b: br, was: b });
    g.fillStyle = "rgba(14,12,20,.8)"; g.fillRect(x - br / 2, oben - 11, br, 15);
    g.fillStyle = b.art === "gold" ? "#f2d24e" : SELTEN[b.ding.selten].farbe; g.fillText(name, x, oben);
  });
  g.textAlign = "left";
}
// Liegt unter dem Zeiger etwas zum Aufheben? (Bildschirm-Koordinaten)
function beuteBei(x, y) {
  var s = beuteSchilder.filter(function (s) { return Math.abs(x - s.x) <= s.b / 2 && y >= s.y - 12 && y <= s.y + 5; })[0];
  return s ? s.was : lage.beute.filter(function (b) { return b.art === "ding" && Math.abs(x - (b.x - cam.x) * zoom) < 16 && Math.abs(y - (b.y - cam.y - 8) * zoom) < 16; })[0] || null;
}

// ---------- Maus und Zoom ----------
function mausOrt(e) {
  var r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
}
var zeiger = null;
function geheZuMaus() { if (!held.tot) held.weg = findePfad(gitter, held, { x: maus.x / zoom + cam.x, y: maus.y / zoom + cam.y }); }
canvas.addEventListener("mousedown", function (e) {
  if (e.button !== 0 && e.button !== 2 || !gitter) return;
  e.preventDefault(); weckeTon();
  var p = zeiger = mausOrt(e), rechts = e.button === 2;
  if (hudKlick(held, lage, p.x, p.y, rechts) || held.tot || pause) return;
  var z = gegnerBei(lage, p.x / zoom + cam.x, p.y / zoom + cam.y);
  if (rechts) {
    var f = held.rechts && FERTIGKEITEN[held.rechts];
    if (!nutzeFertigkeit(held, lage, z, frei) && !held.akt) melde(!f ? "Erst eine aktive Fertigkeit lernen (T)" : held.mana < f.mana ? "Zu wenig Mana" : !z && held.rechts !== "wirbel" ? "Auf einen Gegner zielen" : "Zu weit weg");
    return;
  }
  if (e.shiftKey) return schlageHier(p.x / zoom + cam.x, p.y / zoom + cam.y); // Shift: nie loslaufen
  maus = p; neuPlanen = .12; held.schlag = null;
  maus_ziel = !!z; held.ziel = z; held.weg = []; held.hol = null;
  var sache = !z && beuteBei(p.x, p.y);
  if (sache && sache.art === "ding") { held.hol = sache; maus = null; held.weg = findePfad(gitter, held, sache); }
  else if (!z) { geheZuMaus(); klickRing = { x: p.x / zoom + cam.x, y: p.y / zoom + cam.y, t: performance.now() }; }
});
addEventListener("mousemove", function (e) { zeiger = mausOrt(e); if (maus) maus = zeiger; });
addEventListener("mouseup", function (e) { if (e.button === 0) maus = null; });
addEventListener("blur", function () { maus = null; });
canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return; // Browser-Zoom in Ruhe lassen
  var neu = e.key === "+" ? 1 : e.key === "-" ? -1 : 0;
  if (!neu) return;
  zoome(neu);
});
function zoome(neu) {
  var i = ZOOMS.indexOf(zoom);
  zoom = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, (i < 0 ? 2 : i) + neu))];
}
var radZeit = -1e9; // ein Stupser am Touchpad schickt viele Ereignisse: höchstens eine Stufe je 150 ms
addEventListener("wheel", function (e) {
  if (e.ctrlKey || !e.deltaY || e.timeStamp - radZeit < 150) return; // Strg+Rad bleibt der Browser-Zoom
  radZeit = e.timeStamp; zoome(e.deltaY < 0 ? 1 : -1);
}, { passive: true });

// Gürtel, Fenster und Testtasten
addEventListener("keyup", function (e) { if (e.key === "Alt") { e.preventDefault(); altGedrueckt = false; } });
addEventListener("blur", function () { altGedrueckt = false; });
addEventListener("keydown", function (e) {
  if (e.key === "Alt") { e.preventDefault(); altGedrueckt = true; return; }
  // F-Tasten und Tab gehören dem Spiel: F5 würde neu laden, F1/F3 öffnen Hilfe/Suche
  if (/^(F[1-8]|Tab)$/.test(e.code) && !e.ctrlKey && !e.metaKey) e.preventDefault();
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  weckeTon();
  if (e.code === "Escape") { // erst Fenster schließen, sonst Pause
    if (karteOffen || offen.inventar || offen.werte || offen.baum) karteOffen = offen.inventar = offen.werte = offen.baum = false; else { pause = !pause; neuSicher = false; }
    return;
  }
  if (e.code === "KeyM") tonAn = !tonAn;
  if (pause) return;
  var nr = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(e.code), fk = ["F1", "F2", "F3"].indexOf(e.code);
  if (nr >= 0) trinkeAusGuertel(held, nr);
  if (fk >= 0 && held.faehig[AKTIVE[fk]]) held.rechts = AKTIVE[fk];
  if (e.code === "Tab") karteOffen = !karteOffen;
  if (e.code === "KeyI") offen.inventar = !offen.inventar;
  if (e.code === "KeyC") { offen.werte = !offen.werte; offen.baum = false; }
  if (e.code === "KeyT") { offen.baum = !offen.baum; offen.werte = false; }
  if (e.code === "KeyN") gibErfahrung(held, epBis(held.stufe) - held.ep, lage);
  if (e.code === "KeyH" && !held.tot) heldSchaden(held, lage, 14);
  if (e.code === "KeyK" && !held.tot) stirb(held, "tod");
  if (e.code === "KeyP" && !held.tot) stirb(held, "abgang");
  if (e.code === "KeyG" && !held.tot && !held.akt) { // Test: Schlag ohne Gegner, jede Taste dreht um 90° (oben, rechts, unten, links)
    held.blick = { oben: "rechts", rechts: "unten", unten: "links", links: "oben" }[held.blick] || "oben"; held.weg = []; held.ziel = null; held.waffe = true; held.ruhe = 0;
    starteAkt(held, held.linkerDolch ? "angriffB" : "angriffA"); held.linkerDolch = !held.linkerDolch;
  }
});

function melde(text) { lage.zahlen.push({ x: held.x, y: held.y - 140, wert: text, farbe: "#9ec6e8", t: 0, gehoert: true }); }
// Shift + Klick: stehen bleiben und in die Richtung schlagen
function schlageHier(x, y) {
  if (held.akt || held.tot) return;
  var d = Math.hypot(x - held.x, y - held.y) || 1, vx = held.x + (x - held.x) / d * 50, vy = held.y + (y - held.y) / d * 50;
  held.weg = []; held.ziel = gegnerBei(lage, vx, vy - 40) || lage.gegner.filter(function (o) { return !o.tot && Math.hypot(o.x - vx, o.y - vy) < 60; })[0] || null;
  held.blick = blickNach(held.blick, x - held.x, y - held.y); held.waffe = true; held.ruhe = 0;
  starteAkt(held, held.linkerDolch ? "angriffB" : "angriffA"); held.linkerDolch = !held.linkerDolch;
}
function takt(ein, dt) {
  if (pause || wahl.get("stopp") !== "0" && haelt_an(lage, dt)) return;
  merkeGesehen(held);
  if (held.tot || held.akt) neuPlanen = Math.min(neuPlanen, 0);
  if (maus && !maus_ziel && (neuPlanen -= dt) <= 0) { neuPlanen = .12; geheZuMaus(); } // gedrückt halten
  ein.haelt = !!(maus && maus_ziel);
  if (ein.haelt && !held.ziel && !held.tot) { // Ziel tot oder verloren: nächstes unter dem Zeiger
    held.ziel = gegnerBei(lage, maus.x / zoom + cam.x, maus.y / zoom + cam.y);
  }
  heldTakt(held, lage, ein, dt, frei, gitter);
  schrittStaub();
  gegnerTakt(lage, held, dt, frei, gitter);
  beuteTakt(lage, held, dt);
  klingen(lage, held);
  effektTakt(lage, dt);
}

// Beim Rennen bei jedem Aufsetzen ein paar Körnchen (Weg) oder Halme (Gras, Wald); gleiche Teilchen wie die Funken
var letzterSchritt = -1;
function schrittStaub() {
  var nr = held.laeuft && held.rennt && !held.tot ? Math.floor(held.strecke / (ZYKLUS_PX / 2)) : -1;
  if (nr >= 0 && letzterSchritt >= 0 && nr !== letzterSchritt) {
    var zeile = KARTE[Math.floor(held.y / 48)], z = zeile ? zeile[Math.floor(held.x / 48)] : ".", weg = z === "," || z === "T" || z === "b";
    for (var i = 0; i < 4; i++) lage.funken.push({ x: held.x + (lage.zufall() - .5) * 14, y: held.y - 2, vx: (lage.zufall() - .5) * 70 - (held.blick === "links" ? -20 : held.blick === "rechts" ? 20 : 0), vy: -40 - lage.zufall() * 60, farbe: weg ? ["#c9b48a", "#ddcba0"][i % 2] : ["#6fae55", "#8cc46a"][i % 2], t: .1 });
  }
  letzterSchritt = nr;
}

// Für Bildschirmfotos ohne Maus: index.html?demo=kampf&t=2 rechnet t Sekunden vor
function demo() {
  var art = wahl.get("demo");
  if (!art) return;
  neuesSpiel(); held.blick = wahl.get("blick") || "unten";
  if (art === "kampf") { neueGruppe(lage, "skelett", held.x + 90, held.y + 20, 4, frei); held.ziel = lage.gegner[0]; }
  if (art === "trank") trinke(held, "rot");
  if (art === "lauf" || art === "rennen") { held.rennt = art === "rennen"; held.waffe = wahl.get("waffe") === "1"; var vx = { links: -1, rechts: 1 }[held.blick] || 0, vy = { oben: -1, unten: 1 }[held.blick] || 0; for (var w = 1; w < 40; w++) held.weg.push({ x: held.x + vx * w * 48, y: held.y + vy * w * 48 }); }
  if (art === "tod" || art === "abgang") stirb(held, art);
  cam = kamera(held, BREITE / zoom, HOEHE / zoom);
  if (art === "fenster" || art === "beute") {
    var z = function () { return .4; };
    [0, 1, 2, 3].forEach(function (s, i) { legeHin(lage, held.x - 150 + i * 100, held.y + 40, { art: "ding", ding: neuesDing(z, s) }); });
    legeHin(lage, held.x + 60, held.y - 30, { art: "gold", menge: 14 });
    altGedrueckt = art === "beute";
    if (art === "fenster") {
      [neuesDing(z, 1, "kopf"), neuesDing(z, 2, "koerper"), neuesDing(z, 3), neuesDing(z, 0, "schuhe"), neuesDing(z, 1, "ring"), trankDing("rot", 2), trankDing("blau", 1)].forEach(function (d) { nimm(held.besitz, d); });
      held.besitz.an.waffe = neuesDing(z, 2, "waffe"); held.besitz.an.guertel = neuesDing(z, 1, "guertel");
      held.stufe = 4; held.punkte = 7; held.fpunkte = 3; held.ep = 130; held.besitz.gold = 245; lerne(held, "doppelschnitt"); lerne(held, "klingen"); lerne(held, "wirbel");
      (wahl.get("auf") || "inventar,werte").split(",").forEach(function (n) { offen[n] = true; });
      var zx = parseFloat(wahl.get("mx")), zy = parseFloat(wahl.get("my")); if (isFinite(zx)) zeiger = { x: zx, y: zy };
    }
  }
  for (var i = 0, n = zahl("t", 1, 0, 20) * 60; i < n; i++) takt({ haelt: true }, 1 / 60);
  if (art === "lauf" || art === "rennen") held.weg = held.weg.slice(0); // läuft im Spiel weiter, damit die Vorführung in Bewegung bleibt
}

// Spielstand: nicht in Vorführung und Selbsttest, damit sie deinen Stand nie überschreiben
var speichern = !wahl.has("demo") && !wahl.has("selbsttest");
function sichere() { if (speichern && !held.tot) try { held.karte = karteAlsText(); localStorage.setItem(SPEICHER, spielstand(held)); } catch (e) { speichern = false; } }
function lade() {
  if (!speichern || wahl.has("neu")) return;
  try { if (ladeSpielstand(held, localStorage.getItem(SPEICHER), frei)) { rechneBonus(held); karteAusText(held.karte); var w = werte(held); held.leben = w.leben; held.mana = w.mana; } } catch (e) { speichern = false; }
}
lade();
setInterval(sichere, 3000);
addEventListener("pagehide", sichere);

var bereit = 0;
function los() {
  if (++bereit < 1 + Object.keys(roh).length + Object.keys(gegnerRoh).length) return; // Welt und alle Bilder
  demo();
  starte(canvas, takt, zeichne);
}
Object.keys(roh).forEach(function (n) { roh[n].addEventListener("load", los); });
Object.keys(gegnerRoh).forEach(function (n) { gegnerRoh[n].addEventListener("load", los); });
backe(los);

// Anzeige und Fenster. Kugeln und Rahmen werden halb so groß gemalt und verdoppelt (Pixel-Optik), Schrift in voller Größe.
// Drei Optiken zum Aussuchen: index.html?hud=a|b|c (a ist nur vorläufig).
var HUD_STILE = {
  a: { name: "Stein und Messing", rand: "#c89b4a", randDunkel: "#6e4f24", grund: "#2b2733", feld: "#17141f", text: "#f2e9d8", titel: "#f2c14e", rund: true },
  b: { name: "Holz und Pergament", rand: "#a86c3c", randDunkel: "#5c3720", grund: "#d9c39a", feld: "#8a6a48", text: "#2e1c12", titel: "#7a2a1c", rund: true },
  c: { name: "Lack und Zinnober", rand: "#d8462f", randDunkel: "#6a1c1c", grund: "#141018", feld: "#26202c", text: "#f2e9d8", titel: "#f27a4a", rund: false }
};
// 12x12-Zeichen: 1 Umriss, 2 Farbe, 3 Licht
var SYMBOLE = {
  trank: ["............", ".....11.....", "....1331....", ".....11.....", ".....11.....", "....1221....", "...132221...", "..13222221..", "..12222221..", "..12222221..", "...122221...", "....1111...."],
  kopf: ["............", "............", "....1111....", "..11322211..", ".1332222221.", ".1322222221.", "122222222221", "122111111221", "1221....1221", ".11......11.", "............", "............"],
  koerper: ["............", ".111....111.", "1332111122 1", "132222222221", "112222222211", ".1232222221.", "..12222221..", "..12222221..", "..11111111..", "..12222221..", "..11111111..", "............"],
  haende: ["............", "...1.1.1....", "..13131311..", "..12121212..", "..12222222..", "1.12222221..", "121222221...", ".1222222 1..", "..122221....", "..111111....", "..133221....", "..111111...."],
  guertel: ["............", "............", "............", "111111111111", "133223322221", "122213312221", "122213312221", "122221122221", "111111111111", "............", "............", "............"],
  schuhe: ["............", "..11111.....", "..13221.....", "..13221.....", "..12221.....", "..12221.....", "..1222211...", "..12222221..", ".1222222221.", ".1111111111.", "............", "............"],
  waffe: ["..........11", ".........131", "........1321", ".......1321.", "......1321..", ".....1321...", "..1.1321....", "..11221.....", "...1221.....", "..12111.....", ".121..1.....", "111........."],
  ring: ["............", "....1111....", "...133221...", "....1111....", "...122221...", "..121..121..", ".121....121.", ".121....121.", "..121..121..", "...122221...", "....1111....", "............"]
};
var hudStil = HUD_STILE.a, hudFelder = [], offen = { inventar: false, werte: false, baum: false }, hudBild = null;

function waehleStil(n) { hudStil = HUD_STILE[n] || HUD_STILE.a; }
function symbol(g, art, x, y, px, farbe) {
  var m = SYMBOLE[art];
  for (var j = 0; j < 12; j++) for (var i = 0; i < 12; i++) {
    var z = m[j].charAt(i);
    if (z === "." || z === " ") continue;
    g.fillStyle = z === "1" ? "#17141f" : farbe; g.fillRect(x + i * px, y + j * px, px, px);
    if (z === "3") { g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + i * px, y + j * px, px, px); }
  }
}
var FARBE_DING = ["#b8b4a8", "#5a8ae0", "#e0bc3c", "#b07a3c"];
function malDing(g, ding, x, y, b, h) {
  var px = Math.max(1, Math.floor(Math.min(b, h) / 12));
  symbol(g, ding.art === "trank" ? "trank" : ding.feld, x + Math.floor((b - 12 * px) / 2), y + Math.floor((h - 12 * px) / 2), px, ding.art === "trank" ? ding.farbe === "rot" ? "#c8323c" : "#3c6ad0" : FARBE_DING[ding.selten]);
}
// Kasten mit zweifarbigem Rand (Koordinaten in voller Größe)
function kasten(g, x, y, b, h, grund) {
  g.fillStyle = hudStil.randDunkel; g.fillRect(x - 4, y - 4, b + 8, h + 8);
  g.fillStyle = hudStil.rand; g.fillRect(x - 2, y - 2, b + 4, h + 4);
  g.fillStyle = grund || hudStil.grund; g.fillRect(x, y, b, h);
  if (hudStil.rund) { g.fillStyle = hudStil.randDunkel; [[x - 4, y - 4], [x + b - 2, y - 4], [x - 4, y + h - 2], [x + b - 2, y + h - 2]].forEach(function (p) { g.fillRect(p[0], p[1], 6, 6); }); }
}
function txt(g, s, x, y, farbe, px, mitte) {
  g.font = "bold " + (px || 14) + "px monospace"; g.textAlign = mitte ? "center" : "left";
  g.fillStyle = farbe || hudStil.text; g.fillText(s, x, y); g.textAlign = "left";
}
function klickFeld(x, y, b, h, was) { hudFelder.push(Object.assign({ x: x, y: y, b: b, h: h }, was)); }

// Kugel: Flüssigkeit von unten, Licht oben links. Bei "Lack" ein Sechseck statt Kreis.
function kugel(g, cx, cy, r, anteil, farbe, hell, dunkel) {
  for (var y = -r - 3; y < r + 3; y++) {
    var q = 1 - (y + .5) * (y + .5) / ((r + 3) * (r + 3)); if (q <= 0) continue;
    var aussen = hudStil.rund ? Math.round((r + 3) * Math.sqrt(q)) : Math.round(Math.min(r + 3, (r + 3) * 1.5 - Math.abs(y) * .9));
    g.fillStyle = y < 0 ? hudStil.rand : hudStil.randDunkel; g.fillRect(cx - aussen, cy + y, 2 * aussen, 1);
    var innen = aussen - 3; if (innen <= 0 || Math.abs(y) >= r) continue;
    g.fillStyle = hudStil.feld; g.fillRect(cx - innen, cy + y, 2 * innen, 1);
    var spiegel = r - anteil * 2 * r;
    if (y >= spiegel && anteil > 0) {
      g.fillStyle = y < spiegel + 2 ? hell : farbe; g.fillRect(cx - innen, cy + y, 2 * innen, 1);
      if (y > r * .35) { g.fillStyle = dunkel; g.fillRect(cx - innen, cy + y, 2 * innen, 1); }
      g.fillStyle = dunkel; g.fillRect(cx + Math.round(innen * .6), cy + y, innen - Math.round(innen * .6), 1);
    }
  }
  g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(cx - r / 2, cy - r / 2 - 2, 6, 3); g.fillRect(cx - r / 2 - 3, cy - r / 2 + 2, 3, 6);
}

// ---------- Untere Leiste ----------
function maleHud(ctx, h, b, hoehe) {
  hudFelder = [];
  var w = werte(h), kb = Math.ceil(b / 2), kh = Math.ceil(hoehe / 2);
  if (!hudBild || hudBild.width !== kb || hudBild.height !== kh) hudBild = leinwand(kb, kh);
  var g = hudBild.getContext("2d");
  g.clearRect(0, 0, kb, kh);
  kugel(g, 36, kh - 36, 30, Math.max(0, h.leben / w.leben), "#c8323c", "#f27a5a", "rgba(40,0,20,.35)");
  kugel(g, kb - 36, kh - 36, 30, Math.max(0, h.mana / w.mana), "#3c6ad0", "#9ec6e8", "rgba(0,0,50,.35)");
  ctx.imageSmoothingEnabled = false; ctx.drawImage(hudBild, 0, 0, kb * 2, kh * 2);
  txt(ctx, Math.ceil(h.leben) + "/" + w.leben, 72, hoehe - 68, "#f2e9d8", 14, true);
  txt(ctx, Math.floor(h.mana) + "/" + w.mana, b - 72, hoehe - 68, "#f2e9d8", 14, true);

  var mx = Math.round(b / 2), y = hoehe - 52;
  kasten(ctx, mx - 190, y - 6, 380, 52);
  // Linke Taste, Gürtel, rechte Taste
  kasten(ctx, mx - 180, y, 40, 40, hudStil.feld); symbol(ctx, "waffe", mx - 172, y + 8, 2, "#b8b4a8"); txt(ctx, "L", mx - 177, y + 12, "#f2e9d8", 11);
  for (var i = 0; i < 4; i++) {
    var x = mx - 94 + i * 48, d = h.besitz.guertel[i];
    kasten(ctx, x, y, 40, 40, hudStil.feld); klickFeld(x, y, 40, 40, { art: "guertel", i: i });
    if (d) malDing(ctx, d, x + 2, y + 2, 36, 36);
    txt(ctx, i + 1, x + 3, y + 12, "#f2e9d8", 11);
  }
  kasten(ctx, mx + 140, y, 40, 40, hudStil.feld); klickFeld(mx + 140, y, 40, 40, { art: "wechsel" });
  txt(ctx, "R", mx + 143, y + 12, "#f2e9d8", 11);
  if (h.rechts) { txt(ctx, FERTIGKEITEN[h.rechts].name.slice(0, 3), mx + 160, y + 30, h.mana >= FERTIGKEITEN[h.rechts].mana ? "#ffd23c" : "#8a8290", 15, true); }
  // Erfahrung und Ausdauer
  ctx.fillStyle = "#17141f"; ctx.fillRect(mx - 190, hoehe - 70, 380, 8);
  ctx.fillStyle = "#b07ae0"; ctx.fillRect(mx - 188, hoehe - 68, Math.round(376 * h.ep / epBis(h.stufe)), 4);
  ctx.fillStyle = "#17141f"; ctx.fillRect(mx - 100, hoehe - 80, 200, 6);
  ctx.fillStyle = h.rennt ? "#f2c14e" : "#8a7a52"; ctx.fillRect(mx - 99, hoehe - 79, Math.round(198 * h.ausdauer), 4);
  txt(ctx, "Stufe " + h.stufe, mx - 190, hoehe - 74, "#f2e9d8", 12);
  txt(ctx, h.besitz.gold + " Gold", mx + 130, hoehe - 74, "#f2d24e", 12);
  if (h.punkte || h.fpunkte) txt(ctx, (h.punkte ? "C: Punkte!  " : "") + (h.fpunkte ? "T: Fertigkeit!" : ""), mx, hoehe - 88, "#ffd23c", 13, true);
}

// ---------- Fenster ----------
var AN_PLATZ = { kopf: [152, 0, 56, 56], waffe: [40, 20, 40, 100], koerper: [152, 64, 56, 80], ring: [260, 20, 36, 36], haende: [40, 130, 56, 56], guertel: [152, 152, 56, 28], schuhe: [260, 130, 56, 56] };
function maleFenster(ctx, h, b, hoehe, maus) {
  var hinweis = null, unter = function (x, y, bb, hh) { return maus && maus.x >= x && maus.y >= y && maus.x < x + bb && maus.y < y + hh; };
  if (offen.inventar) {
    var x0 = b - 366, y0 = 16;
    kasten(ctx, x0, y0, 350, 404); klickFeld(x0, y0, 350, 404, { art: "flaeche" });
    txt(ctx, "Inventar   (I)", x0 + 175, y0 + 20, hudStil.titel, 16, true);
    Object.keys(AN_PLATZ).forEach(function (feld) {
      var p = AN_PLATZ[feld], x = x0 + p[0] - 8, y = y0 + 36 + p[1], d = h.besitz.an[feld];
      kasten(ctx, x, y, p[2], p[3], hudStil.feld); klickFeld(x, y, p[2], p[3], { art: "an", feld: feld });
      if (d) { malDing(ctx, d, x, y, p[2], p[3]); if (unter(x, y, p[2], p[3])) hinweis = d; } else txt(ctx, FELDER[feld], x + p[2] / 2, y + p[3] / 2 + 4, "#8a8290", 10, true);
    });
    var gx = x0 + 15, gy = y0 + 250, z = 32;
    kasten(ctx, gx, gy, INV_B * z, INV_H * z, hudStil.feld);
    ctx.fillStyle = hudStil.randDunkel;
    for (var i = 1; i < INV_B; i++) ctx.fillRect(gx + i * z, gy, 1, INV_H * z);
    for (i = 1; i < INV_H; i++) ctx.fillRect(gx, gy + i * z, INV_B * z, 1);
    h.besitz.inventar.forEach(function (e) {
      var x = gx + e.x * z, y = gy + e.y * z, bb = e.ding.b * z, hh = e.ding.h * z;
      ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x + 1, y + 1, bb - 2, hh - 2);
      malDing(ctx, e.ding, x, y, bb, hh); klickFeld(x, y, bb, hh, { art: "inventar", eintrag: e });
      if (unter(x, y, bb, hh)) hinweis = e.ding;
    });
    txt(ctx, "Klick: anlegen/trinken · Rechtsklick: fallen lassen", x0 + 175, y0 + 394, hudStil.text, 11, true);
  }
  if (offen.werte) {
    var w = werte(h), zeilen = [["Leben", w.leben], ["Mana", w.mana], ["Schaden", w.schadenMin + "–" + w.schadenMax], ["Rüstung", w.ruestung], ["Kritisch", Math.round(w.krit * 100) + " %"], ["Tempo", Math.round(w.tempo * 100) + " %"], ["Erholung", w.regen.toFixed(1) + " /s"]];
    kasten(ctx, 16, 56, 300, 364); klickFeld(16, 56, 300, 364, { art: "flaeche" });
    txt(ctx, "Ninja · Stufe " + h.stufe + "   (C)", 166, 78, hudStil.titel, 16, true);
    txt(ctx, "Erfahrung " + h.ep + " / " + epBis(h.stufe), 30, 102);
    txt(ctx, "Punkte zu verteilen: " + h.punkte, 30, 126, h.punkte ? hudStil.titel : hudStil.text);
    Object.keys(ATTRIBUTE).forEach(function (k, i) {
      var y = 152 + i * 28;
      txt(ctx, ATTRIBUTE[k], 30, y); txt(ctx, h.attr[k], 190, y);
      if (h.punkte) { kasten(ctx, 236, y - 15, 20, 20, hudStil.feld); txt(ctx, "+", 246, y, "#ffd23c", 16, true); klickFeld(236, y - 15, 20, 20, { art: "attr", name: k }); }
    });
    zeilen.forEach(function (z, i) { txt(ctx, z[0], 30, 280 + i * 20); txt(ctx, z[1], 190, 280 + i * 20); });
  }
  if (offen.baum) {
    var bx = offen.inventar ? Math.max(8, b - 366 - 468) : Math.round(b / 2) - 230, by = 40; // neben dem Inventar, nicht darüber
    kasten(ctx, bx, by, 460, 300); klickFeld(bx, by, 460, 300, { art: "flaeche" });
    txt(ctx, "Fertigkeiten des Ninjas   (T)", bx + 230, by + 22, hudStil.titel, 16, true);
    txt(ctx, "Punkte: " + h.fpunkte + "   ·   untere Reihe ab Stufe 3", bx + 230, by + 42, hudStil.text, 12, true);
    Object.keys(FERTIGKEITEN).forEach(function (k) {
      var f = FERTIGKEITEN[k], x = bx + 18 + f.spalte * 148, y = by + 60 + f.reihe * 108, rang = h.faehig[k] || 0;
      if (f.braucht) { ctx.fillStyle = h.faehig[f.braucht] ? hudStil.rand : "#6a6470"; ctx.fillRect(x + 62, y - 36, 6, 36); }
      kasten(ctx, x, y, 130, 72, hudStil.feld);
      txt(ctx, f.name, x + 65, y + 20, rang ? "#ffd23c" : "#f2e9d8", 12, true);
      txt(ctx, f.art === "aktiv" ? "aktiv · " + f.mana + " Mana" : "passiv", x + 65, y + 38, "#b8b0c0", 11, true);
      txt(ctx, "Rang " + rang + "/5", x + 65, y + 56, "#f2e9d8", 11, true);
      if (lernbar(h, k)) { txt(ctx, "+", x + 116, y + 62, "#ffd23c", 20, true); }
      klickFeld(x, y, 130, 72, { art: "lerne", name: k });
      if (unter(x, y, 130, 72)) hinweis = { name: f.name, selten: 2, text: [f.text] };
    });
    txt(ctx, "Klick: lernen · Rechtsklick: auf die rechte Maustaste (auch F1–F3)", bx + 230, by + 292, hudStil.text, 11, true);
  }
  if (hinweis) maleHinweis(ctx, hinweis, maus, b);
}
function maleHinweis(ctx, d, maus, b) {
  var zeilen = d.text || (d.art === "trank" ? ["Füllt " + Math.round(TRANK_STUFEN[d.stufe].anteil * 100) + " % auf"] : [SELTEN[d.selten].name + " · " + FELDER[d.feld]].concat(werteText(d)));
  ctx.font = "bold 13px monospace";
  var breit = Math.max.apply(null, [d.name].concat(zeilen).map(function (s) { return ctx.measureText(s).width; })) + 20, hoch = 30 + zeilen.length * 18;
  var x = Math.max(6, Math.min(b - breit - 6, maus.x - breit / 2)), y = Math.max(6, maus.y - hoch - 12);
  ctx.fillStyle = "rgba(14,12,20,.95)"; ctx.fillRect(x, y, breit, hoch);
  txt(ctx, d.name, x + breit / 2, y + 18, SELTEN[d.selten].farbe, 13, true);
  zeilen.forEach(function (s, i) { txt(ctx, s, x + breit / 2, y + 38 + i * 18, "#f2e9d8", 13, true); });
}
// Liefert true, wenn der Klick auf der Anzeige lag (dann läuft der Held nicht los)
function hudKlick(h, lage, x, y, rechts) {
  for (var i = hudFelder.length - 1; i >= 0; i--) {
    var f = hudFelder[i];
    if (x < f.x || y < f.y || x >= f.x + f.b || y >= f.y + f.h) continue;
    if (f.art === "menue") menueWahl(f.name);
    if (f.art === "guertel") trinkeAusGuertel(h, f.i);
    if (f.art === "wechsel") wechsleRechts(h, 1);
    if (f.art === "attr") verteile(h, f.name);
    if (f.art === "lerne") { if (!rechts) lerne(h, f.name); else if (h.faehig[f.name] && FERTIGKEITEN[f.name].art === "aktiv") h.rechts = f.name; }
    if (f.art === "an" && !rechts && legeAb(h.besitz, f.feld)) rechneBonus(h);
    if (f.art === "inventar") {
      var e = f.eintrag, n = h.besitz.inventar.indexOf(e);
      if (rechts) { h.besitz.inventar.splice(n, 1); legeHin(lage, h.x, h.y + 26, { art: "ding", ding: e.ding }); }
      else if (e.ding.art === "trank") { if (trinke(h, e.ding.farbe, TRANK_STUFEN[e.ding.stufe].anteil)) h.besitz.inventar.splice(n, 1); }
      else if (legeAn(h.besitz, e)) rechneBonus(h);
    }
    return true;
  }
  return false;
}
function trinkeAusGuertel(h, i) {
  var d = h.besitz.guertel[i];
  if (!d || !trinke(h, d.farbe, TRANK_STUFEN[d.stufe].anteil)) return;
  h.besitz.guertel[i] = null;
  var nach = h.besitz.inventar.filter(function (e) { return e.ding.art === "trank"; })[0]; // Gürtel aus dem Inventar nachfüllen
  if (nach) { h.besitz.guertel[i] = nach.ding; h.besitz.inventar.splice(h.besitz.inventar.indexOf(nach), 1); }
}
function wechsleRechts(h, um) {
  var gelernt = AKTIVE.filter(function (n) { return h.faehig[n]; });
  if (gelernt.length) h.rechts = gelernt[(gelernt.indexOf(h.rechts) + um + gelernt.length) % gelernt.length];
}

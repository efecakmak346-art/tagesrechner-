// Kampfregeln ohne Zeichnen (mit node testbar): Held-Zustände, Gegner, Schaden. Zeiten in Sekunden.
// Braucht: held.js (bewegeHeld, blickNach), pfad.js (findePfad, sichtfrei), animdaten.js (ANIM).
var REICHWEITE = 90, WAFFE_WEG = 4, WIEDER_DA = 5, GRUPPE_NEU = 25;
var GEGNER_ARTEN = {
  skelett: { name: "Skelett", bild: "skelett", leben: 40, schaden: [3, 6], tempo: 85, sicht: 250, reich: 82, ausholen: .45, erholen: .4, pause: 1, funken: "#e8dcb8", ep: 12, gang: "wippen", tod: "fallen" },
  // Vorschläge (nur mit ?gruppen=neu im Spiel)
  schleim: { name: "Schleim", bild: "schleim", leben: 30, schaden: [2, 5], tempo: 60, sicht: 220, reich: 64, ausholen: .6, erholen: .5, pause: 1.2, funken: "#8ae07a", ep: 9, gang: "huepfen", tod: "aufloesen", groesse: .8 },
  pilz: { name: "Pilz", bild: "pilz", leben: 55, schaden: [4, 7], tempo: 55, sicht: 200, reich: 70, ausholen: .7, erholen: .5, pause: 1.4, funken: "#f27a5a", ep: 15, gang: "beine", tod: "fallen" },
  fledermaus: { name: "Fledermaus", bild: "fledermaus", leben: 18, schaden: [2, 4], tempo: 140, sicht: 300, reich: 64, ausholen: .3, erholen: .3, pause: .8, funken: "#b07ae0", ep: 8, gang: "schweben", tod: "zerfallen", groesse: .65 },
  geist: { name: "Geist", bild: "geist", leben: 45, schaden: [5, 9], tempo: 70, sicht: 260, reich: 72, ausholen: .55, erholen: .5, pause: 1.3, funken: "#cfe8ff", ep: 18, gang: "schweben", tod: "aufloesen" }
};

// true, solange nach einem Treffer alles kurz steht
function haelt_an(lage, dt) { if (!(lage.stopp > 0)) return false; lage.stopp -= dt; return true; }
function neueLage(zufall) {
  return { gegner: [], beute: [], zahlen: [], funken: [], wackeln: 0, gruppen: [], zufall: zufall || Math.random, beimTod: null, zeit: 0 };
}

// Ergänzt den Helden aus held.js um Kampfwerte
function ruesteHeld(h) {
  h.akt = null; h.hol = null; h.trank = 0; h.schlag = null; h.waffe = false; h.ruhe = 99; h.ziel = null; h.tot = 0; h.schutz = 0; h.linkerDolch = false; h.neuWeg = 0;
  h.bonus = {}; // Stufen, Ausrüstung und Fertigkeiten tragen hier ein
  h.leben = werte(h).leben; h.mana = werte(h).mana;
  return h;
}
function werte(h) {
  var b = h.bonus;
  return {
    leben: 100 + (b.leben || 0), mana: 50 + (b.mana || 0), schadenMin: 8 + (b.schaden || 0), schadenMax: 13 + (b.schaden || 0),
    krit: .1 + (b.krit || 0), ruestung: b.ruestung || 0, tempo: 1 + (b.tempo || 0), regen: 1 + (b.regen || 0), manaRegen: 1 + (b.manaRegen || 0)
  };
}
function wurf(lage, von, bis) { return Math.round(von + lage.zufall() * (bis - von)); }

// ---------- Animationen ----------
function dauern(name, blick) { var a = ANIM.ablauf[name]; return name === "abgang" && blick === "unten" ? a.msUnten : a.ms; }
function starteAkt(h, name) {
  var rueck = name === "wegstecken";
  h.akt = { name: rueck ? "ziehen" : name, rolle: name, t: 0, rueck: rueck, getan: false, bild: 0 };
  if (rueck) h.akt.bild = dauern("ziehen", h.blick).length - 1;
}
// Welches Bild zur verstrichenen Zeit gehört; null: Ablauf ist zu Ende
function bildNr(ms, t) {
  for (var i = 0, s = 0; i < ms.length; i++) { s += ms[i] / 1000; if (t < s) return i; }
  return null;
}
// Blatt, Zeile, Spalte und Spiegelung für das Zeichnen
function animBild(name, blick, spalte) {
  var spiegel = blick === "links", blatt = spiegel || blick === "rechts" ? "seite" : blick;
  if (spiegel && ANIM.reihen.seite_links[name]) blatt = "seite_links";
  if (!ANIM.reihen[blatt][name]) blatt = "seite";
  var r = ANIM.reihen[blatt][name];
  return { blatt: blatt, zeile: r[0], spalte: Math.min(spalte, r[1] - 1), spiegel: spiegel };
}
// null: normales Gehen/Stehen mit freien Händen (heldBild aus held.js)
function kampfBild(h) {
  if (h.akt) return animBild(h.akt.name, h.blick, h.akt.bild);
  if (!h.waffe) return null;
  if (h.laeuft) return animBild("kampfLauf", h.blick, laufBild(h.strecke, h.blick === "links" || h.blick === "rechts" ? "seite" : h.blick));
  return animBild("kampfStand", h.blick, Math.floor(h.zeit / .22) % 4);
}

// ---------- Held ----------
function abstand(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function schaueZu(h, z) { h.blick = blickNach(h.blick, z.x - h.x, z.y - h.y); }

// ein: Richtungstasten und ein.haelt (Maus auf dem Ziel gedrückt)
function heldTakt(h, lage, ein, dt, darf, gitter) {
  var w = werte(h);
  h.ruhe += dt; h.schutz -= dt;
  if (h.ziel && h.ziel.tot) h.ziel = null;
  if (h.tot) {
    h.tot += dt; h.zeit += dt; h.laeuft = false;
    var ms = dauern(h.akt.name, h.blick), nr = bildNr(ms, h.akt.t += dt);
    h.akt.bild = nr === null ? ms.length - 1 : nr;
    if (h.tot > WIEDER_DA) wiederbeleben(h);
    return;
  }
  h.leben = Math.min(w.leben, h.leben + w.regen * dt);
  h.mana = Math.min(w.mana, h.mana + w.manaRegen * dt);
  var will = ein.links || ein.rechts || ein.oben || ein.unten || h.weg.length && !h.ziel;

  if (h.akt) {
    var a = h.akt, angriff = a.rolle === "angriffA" || a.rolle === "angriffB";
    h.zeit += dt; h.laeuft = false; h.strecke = 0;
    a.t += dt * (angriff ? w.tempo : 1);
    var liste = dauern(a.name, h.blick), i = bildNr(liste, a.t), treffer = ANIM.ablauf[a.name].treffer;
    if (angriff && !a.getan && (i === null || i >= treffer)) { a.getan = true; schlage(h, lage); }
    if (/^trinken/.test(a.rolle) && !a.getan && (i === null || i >= 3)) { a.getan = true; wirkeTrank(h, a.rolle); }
    a.bild = i === null ? liste.length - 1 : a.rueck ? liste.length - 1 - i : i;
    // Weglaufen bricht das Ausschwingen und das Wegstecken ab
    if (will && (angriff && a.getan || a.rolle === "wegstecken")) { if (a.rueck) h.waffe = false; h.akt = null; return; }
    if (i !== null) return;
    h.akt = null;
    if (a.rolle === "ziehen") h.waffe = true;
    if (a.rolle === "wegstecken") h.waffe = false;
    if (angriff && !ein.haelt) h.ziel = null;
    return;
  }

  var z = h.ziel;
  if (z) {
    if (abstand(h, z) <= REICHWEITE && (!darf || sichtfrei(darf, h, z))) {
      h.weg = []; h.laeuft = false; h.zeit += dt; h.ruhe = 0; schaueZu(h, z);
      if (!h.waffe) starteAkt(h, "ziehen");
      else { starteAkt(h, h.linkerDolch ? "angriffB" : "angriffA"); h.linkerDolch = !h.linkerDolch; }
      return;
    }
    if ((h.neuWeg -= dt) <= 0 || !h.weg.length) { h.neuWeg = .2; h.weg = gitter ? findePfad(gitter, h, z) : [{ x: z.x, y: z.y }]; }
  }
  bewegeHeld(h, ein, dt, darf);
  if (h.waffe && h.ruhe > WAFFE_WEG && !z) { if (h.laeuft) h.waffe = false; else starteAkt(h, "wegstecken"); }
}

function schlage(h, lage) {
  var z = h.ziel, f = h.schlag || { faktor: 1 };
  h.ruhe = 0; h.schlag = null;
  function triff(z) {
    var w = werte(h), krit = lage.zufall() < w.krit, s = Math.round(wurf(lage, w.schadenMin, w.schadenMax) * f.faktor * (krit ? 2 : 1));
    gegnerSchaden(lage, z, s, krit, h);
  }
  if (f.rund) { lage.wirbel = { x: h.x, y: h.y, t: 0 }; return lage.gegner.filter(function (o) { return !o.tot && abstand(h, o) <= REICHWEITE + 30; }).forEach(triff); }
  if (z && !z.tot && abstand(h, z) <= REICHWEITE + 24) triff(z);
}

function trinke(h, farbe, anteil) {
  if (h.tot || h.akt && /^trinken/.test(h.akt.rolle)) return false; // Trinken geht vor: Schlag und Zucken werden abgebrochen
  h.trank = anteil || 0; h.schlag = null; h.akt = null; h.weg = []; h.ziel = null; h.waffe = false;
  starteAkt(h, farbe === "blau" ? "trinkenBlau" : "trinkenRot");
  return true;
}
function wirkeTrank(h, rolle) {
  var w = werte(h);
  if (rolle === "trinkenBlau") h.mana = Math.min(w.mana, h.mana + w.mana * (h.trank || .5)); else h.leben = Math.min(w.leben, h.leben + w.leben * (h.trank || .45));
}

// Schaden am Helden. Zucken nur bei harten Treffern oder mit Abstand, sonst käme er umringt nie zum Zug.
function heldSchaden(h, lage, wieviel) {
  if (h.tot) return;
  var w = werte(h), s = Math.max(1, Math.round(wieviel * 100 / (100 + w.ruestung * 4)));
  h.leben -= s; h.ruhe = 0;
  // hinter dem Rücken, damit sie nicht auf Name und Zahlen des Gegners liegt
  lage.zahlen.push({ x: h.x + (h.blick === "links" ? 36 : -36), y: h.y - 120, wert: s, farbe: "#ff6a5a", t: 0 });
  if (h.leben <= 0) return stirb(h, "tod");
  var trinkt = h.akt && /^trinken/.test(h.akt.rolle);
  if (!trinkt && (s >= w.leben * .12 || h.schutz <= 0)) { starteAkt(h, "treffer"); h.schutz = 2.5; h.waffe = true; h.ruhe = 0; } // die Trefferbilder zeigen die Dolche
}
function stirb(h, art) {
  h.leben = 0; h.tot = .001; h.ziel = null; h.weg = []; h.laeuft = false; h.waffe = false;
  starteAkt(h, art === "abgang" ? "abgang" : "tod");
}
function wiederbeleben(h) {
  var w = werte(h);
  h.tot = 0; h.akt = null; h.leben = w.leben; h.mana = w.mana; h.ruhe = 99; h.blick = "unten";
  if (h.heim) { h.x = h.heim.x; h.y = h.heim.y; }
}

// ---------- Gegner ----------
function neuerGegner(art, x, y, platz) {
  var a = GEGNER_ARTEN[art];
  return { art: art, x: x, y: y, heimX: x, heimY: y, leben: a.leben, max: a.leben, zustand: "ruht", t: 0, pause: 0, blink: 0, tot: false, platz: platz, weg: [], neuWeg: 0, gruppe: null, spiegel: false, geht: 0 };
}
// Stellt eine Gruppe auf; nimmt freie Plätze in der Nähe der Mitte
function neueGruppe(lage, art, mx, my, anzahl, darf) {
  var gruppe = { art: art, x: mx, y: my, anzahl: anzahl, leer: 0, darf: darf };
  lage.gruppen.push(gruppe);
  fuelleGruppe(lage, gruppe);
  return gruppe;
}
function fuelleGruppe(lage, gruppe) {
  for (var k = 0, n = 0; n < gruppe.anzahl && k < 60; k++) {
    var w = k * 2.4, r = 30 + k * 9, x = gruppe.x + Math.cos(w) * r, y = gruppe.y + Math.sin(w) * r * .7;
    if (gruppe.darf && !gruppe.darf(x, y)) continue;
    var g = neuerGegner(gruppe.art, x, y, n / gruppe.anzahl * Math.PI * 2);
    g.gruppe = gruppe; lage.gegner.push(g); n++;
  }
}

function gegnerSchaden(lage, g, s, krit, h) {
  if (g.tot) return;
  var a = GEGNER_ARTEN[g.art];
  g.leben -= s; g.blink = .12;
  lage.zahlen.push({ x: g.x + wurf(lage, -12, 12), y: g.y - 142, wert: s, farbe: krit ? "#ffd23c" : "#ffffff", gross: krit, t: 0 });
  for (var i = 0; i < (krit ? 12 : 7); i++) lage.funken.push({ x: g.x, y: g.y - 60, vx: (lage.zufall() - .5) * 260, vy: -lage.zufall() * 200, farbe: a.funken, t: 0 });
  if (krit) lage.wackeln = .18;
  lage.stopp = krit ? .09 : .045; // kurzes Einfrieren: der Schlag "sitzt"
  wecke(lage, g);
  if (g.leben <= 0) {
    g.leben = 0; g.tot = true; g.zustand = "tot"; g.t = 0; lage.wackeln = .18;
    if (lage.beimTod) lage.beimTod(g);
    return;
  }
  g.zustand = "getroffen"; g.t = 0;
  var d = abstand(g, h) || 1, x = g.x + (g.x - h.x) / d * 8, y = g.y + (g.y - h.y) / d * 8; // Rückstoß
  if (!g.gruppe || !g.gruppe.darf || g.gruppe.darf(x, y)) { g.x = x; g.y = y; }
}
// Sieht einer den Helden, kommt die ganze Gruppe
function wecke(lage, g) {
  lage.gegner.forEach(function (o) { if (!o.tot && o.zustand === "ruht" && (o === g || g.gruppe && o.gruppe === g.gruppe)) { o.zustand = "jagt"; o.t = 0; o.pause = lage.zufall() * .5; } });
}

function gegnerTakt(lage, h, dt, darf, gitter) {
  lage.zeit += dt;
  lage.gegner.forEach(function (g) {
    var a = GEGNER_ARTEN[g.art];
    g.t += dt; g.blink -= dt; g.pause -= dt; g.geht -= dt;
    if (g.tot) return;
    var d = abstand(g, h);
    if (g.zustand === "ruht") { if (d < a.sicht && !h.tot && (!darf || sichtfrei(darf, g, h))) wecke(lage, g); return; }
    if (h.tot || d > a.sicht * 2.2) g.zustand = "heim";
    if (g.zustand === "heim") {
      if (!h.tot && d < a.sicht) g.zustand = "jagt";
      else if (laufeZu(g, g.heimX, g.heimY, a.tempo * .6, dt, darf, gitter)) g.zustand = "ruht";
      return;
    }
    if (d < 300) h.ruhe = 0; // solange einer in der Nähe jagt, bleibt die Waffe draußen
    if (Math.abs(h.x - g.x) > 16) g.spiegel = h.x < g.x; // erst ab etwas Abstand umdrehen, sonst flattert das Bild
    if (g.zustand === "getroffen") { if (g.t > .25) g.zustand = "jagt"; return; }
    if (g.zustand === "holt_aus") {
      if (g.t < a.ausholen) return;
      if (d <= a.reich + 18) heldSchaden(h, lage, wurf(lage, a.schaden[0], a.schaden[1]));
      g.zustand = "erholt"; g.t = 0; return;
    }
    if (g.zustand === "erholt") { if (g.t > a.erholen) { g.zustand = "jagt"; g.pause = a.pause * (.7 + lage.zufall() * .6); } return; }
    if (d <= a.reich && g.pause <= 0) { g.zustand = "holt_aus"; g.t = 0; return; }
    // Jeder hat seinen Platz im Ring um den Helden
    // Unten nur seitlich: wer direkt davor steht, verdeckt den Ninja ganz
    var c = Math.cos(g.platz), s = Math.sin(g.platz);
    if (s > 0) c = (c < 0 ? -1 : 1) * Math.max(.85, Math.abs(c));
    var zx = h.x + c * a.reich * .95, zy = h.y + (s > 0 ? s * a.reich * .25 : s * a.reich * .7);
    if (darf && !darf(zx, zy)) { zx = h.x; zy = h.y; }
    if (Math.hypot(zx - g.x, zy - g.y) > 14) laufeZu(g, zx, zy, a.tempo, dt, darf, gitter, true);
  });
  haltAbstand(lage, darf);
  lage.gegner = lage.gegner.filter(function (g) { return !g.tot || g.t < 9; }); // Wrack bleibt kurz liegen
  lage.gruppen.forEach(function (gr) {
    if (lage.gegner.some(function (g) { return g.gruppe === gr; })) return;
    if ((gr.leer += dt) > GRUPPE_NEU && Math.hypot(gr.x - h.x, gr.y - h.y) > 450) { gr.leer = 0; fuelleGruppe(lage, gr); }
  });
}
function laufeZu(g, x, y, tempo, dt, darf, gitter, imRing) {
  var ziel = { x: x, y: y };
  if (darf && gitter && !sichtfrei(darf, g, ziel)) {
    if ((g.neuWeg -= dt) <= 0) { g.neuWeg = .6 + g.platz / 20; g.weg = findePfad(gitter, g, ziel); }
    if (g.weg.length) { if (abstand(g, g.weg[0]) < 8) g.weg.shift(); ziel = g.weg[0] || ziel; }
  }
  var dx = ziel.x - g.x, dy = ziel.y - g.y, d = Math.hypot(dx, dy);
  if (d < 4) return true;
  var s = Math.min(tempo * dt, d);
  schiebe(g, "x", dx / d * s, darf); schiebe(g, "y", dy / d * s, darf);
  g.geht = .1;
  if (!imRing && Math.abs(dx) > 2) g.spiegel = dx < 0; // im Ring schaut er zum Helden (oben gesetzt)
  return false;
}
function haltAbstand(lage, darf) {
  var l = lage.gegner.filter(function (g) { return !g.tot; });
  for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
    var a = l[i], b = l[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.5, d = Math.hypot(dx, dy);
    if (d >= 60) continue;
    var ux = d ? dx / d : 1, uy = d ? dy / d : 0, s = (60 - d) / 2;
    schiebe(a, "x", -ux * s, darf); schiebe(a, "y", -uy * s, darf); schiebe(b, "x", ux * s, darf); schiebe(b, "y", uy * s, darf);
  }
}

// Zahlen, Funken und Wackeln klingen ab
function effektTakt(lage, dt) {
  if (lage.wirbel && (lage.wirbel.t += dt) > .25) lage.wirbel = null;
  if (lage.aufstieg && (lage.aufstieg += dt) > 1) lage.aufstieg = 0;
  lage.wackeln = Math.max(0, lage.wackeln - dt);
  lage.zahlen = lage.zahlen.filter(function (z) { z.t += dt; return z.t < .9; });
  lage.funken = lage.funken.filter(function (f) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; return f.t < .4; });
}

// Gegner unter dem Mauszeiger (ganzes Bild zählt, nicht nur die Füße); der vorderste gewinnt
function gegnerBei(lage, x, y) {
  var beste = null;
  lage.gegner.forEach(function (g) { if (!g.tot && Math.abs(x - g.x) < 42 && y < g.y + 8 && y > g.y - 112 && (!beste || g.y > beste.y)) beste = g; });
  return beste;
}

if (typeof module !== "undefined") module.exports = {
  haelt_an: haelt_an, neueLage: neueLage, ruesteHeld: ruesteHeld, werte: werte, heldTakt: heldTakt, gegnerTakt: gegnerTakt, effektTakt: effektTakt, neueGruppe: neueGruppe, neuerGegner: neuerGegner,
  gegnerSchaden: gegnerSchaden, heldSchaden: heldSchaden, stirb: stirb, trinke: trinke, kampfBild: kampfBild, animBild: animBild, gegnerBei: gegnerBei, starteAkt: starteAkt, REICHWEITE: REICHWEITE
};

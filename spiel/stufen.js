// Erfahrung, Stufen, Attribute und die sechs Fertigkeiten des Ninjas (ohne Zeichnen).
var ATTRIBUTE = { staerke: "Stärke", geschick: "Geschick", vitalitaet: "Vitalität", energie: "Energie" };
// art: "aktiv" liegt auf der rechten Maustaste, "passiv" wirkt immer. braucht: Vorgänger im Baum
var FERTIGKEITEN = {
  doppelschnitt: { name: "Doppelschnitt", art: "aktiv", mana: 6, spalte: 0, reihe: 0, text: "Ein harter Schlag: 160 % Schaden, +25 % je Rang." },
  klingen: { name: "Scharfe Klingen", art: "passiv", spalte: 1, reihe: 0, text: "+2 Schaden je Rang." },
  leichtfuss: { name: "Leichtfuß", art: "passiv", spalte: 2, reihe: 0, text: "+6 % Angriffstempo je Rang." },
  wirbel: { name: "Wirbel", art: "aktiv", mana: 12, spalte: 0, reihe: 1, braucht: "doppelschnitt", text: "Trifft alle in der Nähe: 100 % Schaden, +15 % je Rang." },
  sprung: { name: "Schattensprung", art: "aktiv", mana: 10, spalte: 1, reihe: 1, braucht: "klingen", text: "Springt zum Ziel und schlägt zu: 130 %, +20 % je Rang." },
  zaehigkeit: { name: "Zähigkeit", art: "passiv", spalte: 2, reihe: 1, braucht: "leichtfuss", text: "+14 Leben je Rang." }
};
var AKTIVE = ["doppelschnitt", "wirbel", "sprung"];

function ruesteStufen(h) {
  h.stufe = 1; h.ep = 0; h.punkte = 0; h.fpunkte = 1; h.attr = { staerke: 0, geschick: 0, vitalitaet: 0, energie: 0 }; h.faehig = {}; h.rechts = null; h.schlag = null;
  return h;
}
function epBis(stufe) { return Math.round(40 * Math.pow(stufe, 1.5)); }

// Ausrüstung, Attribute und passive Fertigkeiten zu h.bonus zusammenzählen
function rechneBonus(h) {
  var b = {}, a = h.attr, f = h.faehig;
  function dazu(k, v) { b[k] = (b[k] || 0) + v; }
  Object.keys(h.besitz.an).forEach(function (feld) { var w = h.besitz.an[feld].werte; Object.keys(w).forEach(function (k) { dazu(k, w[k]); }); });
  dazu("schaden", Math.floor(a.staerke / 2) + 2 * (f.klingen || 0));
  dazu("krit", a.geschick * .005);
  dazu("tempo", a.geschick * .005 + .06 * (f.leichtfuss || 0));
  dazu("leben", a.vitalitaet * 4 + 14 * (f.zaehigkeit || 0));
  dazu("mana", a.energie * 3);
  h.bonus = b;
  var w = werte(h);
  h.leben = Math.min(h.leben, w.leben); h.mana = Math.min(h.mana, w.mana);
}

function gibErfahrung(h, ep, lage) {
  h.ep += ep;
  while (h.ep >= epBis(h.stufe)) {
    h.ep -= epBis(h.stufe); h.stufe++; h.punkte += 5; h.fpunkte++;
    var w = werte(h); h.leben = w.leben; h.mana = w.mana;
    lage.aufstieg = .001;
    lage.zahlen.push({ x: h.x, y: h.y - 140, wert: "Stufe " + h.stufe + "!", farbe: "#ffd23c", gross: true, t: -.6 });
  }
}
function verteile(h, attr) {
  if (h.punkte < 1 || !(attr in ATTRIBUTE)) return false;
  h.punkte--; h.attr[attr]++; rechneBonus(h);
  return true;
}
function lernbar(h, name) {
  var f = FERTIGKEITEN[name];
  return h.fpunkte > 0 && (h.faehig[name] || 0) < 5 && (!f.braucht || !!h.faehig[f.braucht]) && (!f.reihe || h.stufe >= 3);
}
function lerne(h, name) {
  if (!lernbar(h, name)) return false;
  h.fpunkte--; h.faehig[name] = (h.faehig[name] || 0) + 1;
  if (FERTIGKEITEN[name].art === "aktiv" && !h.rechts) h.rechts = name;
  rechneBonus(h);
  return true;
}

// Rechte Maustaste. ziel: Gegner oder null. Gibt false zurück, wenn es gerade nicht geht.
function nutzeFertigkeit(h, lage, ziel, darf) {
  var name = h.rechts, rang = name && h.faehig[name], f = rang && FERTIGKEITEN[name];
  if (!f || h.tot || h.akt || h.mana < f.mana) return false;
  if (name !== "wirbel" && !ziel) return false;
  if (name === "sprung") {
    var d = Math.hypot(ziel.x - h.x, ziel.y - h.y);
    if (d > 320) return false;
    if (d > 60) {
      var x = ziel.x - (ziel.x - h.x) / d * 56, y = ziel.y - (ziel.y - h.y) / d * 56;
      if (darf && !darf(x, y)) return false;
      h.x = x; h.y = y;
    }
  } else if (name === "doppelschnitt" && Math.hypot(ziel.x - h.x, ziel.y - h.y) > REICHWEITE) return false;
  h.mana -= f.mana;
  h.schlag = { faktor: name === "doppelschnitt" ? 1.6 + .25 * (rang - 1) : name === "wirbel" ? 1 + .15 * (rang - 1) : 1.3 + .2 * (rang - 1), rund: name === "wirbel" };
  h.weg = []; h.waffe = true; h.ziel = ziel;
  if (ziel) h.blick = blickNach(h.blick, ziel.x - h.x, ziel.y - h.y);
  starteAkt(h, h.linkerDolch ? "angriffB" : "angriffA"); h.linkerDolch = !h.linkerDolch;
  return true;
}

if (typeof module !== "undefined") module.exports = { ruesteStufen: ruesteStufen, epBis: epBis, rechneBonus: rechneBonus, gibErfahrung: gibErfahrung, verteile: verteile, lernbar: lernbar, lerne: lerne, nutzeFertigkeit: nutzeFertigkeit, FERTIGKEITEN: FERTIGKEITEN };

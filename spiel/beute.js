// Gold, Tränke, Ausrüstung, Inventar und Gürtel (ohne Zeichnen). Alle Namen sind eigene Erfindungen.
var INV_B = 10, INV_H = 4;
var SELTEN = [{ name: "normal", farbe: "#f2f2ee" }, { name: "magisch", farbe: "#6a9cf0" }, { name: "selten", farbe: "#f2d24e" }, { name: "einzigartig", farbe: "#c8955a" }];
var FELDER = { kopf: "Kopf", koerper: "Körper", haende: "Hände", guertel: "Gürtel", schuhe: "Schuhe", waffe: "Waffe", ring: "Ring" };
var SORTEN = {
  kopf: { namen: ["Stoffkappe", "Lederhaube"], b: 2, h: 2, werte: { ruestung: 2 } },
  koerper: { namen: ["Wanderweste", "Schuppenwams"], b: 2, h: 3, werte: { ruestung: 4 } },
  haende: { namen: ["Armbinden", "Griffhandschuhe"], b: 2, h: 2, werte: { ruestung: 1 } },
  guertel: { namen: ["Stoffschärpe", "Nietengurt"], b: 2, h: 1, werte: { ruestung: 1 } },
  schuhe: { namen: ["Sandalen", "Schleichstiefel"], b: 2, h: 2, werte: { ruestung: 1 } },
  waffe: { namen: ["Zwillingsmesser", "Sichelklingen"], b: 1, h: 3, werte: { schaden: 3 } },
  ring: { namen: ["Kupferring", "Silberring"], b: 1, h: 1, werte: {} }
};
var ZUSAETZE = { schaden: [1, 4, "Schaden"], ruestung: [1, 5, "Rüstung"], leben: [5, 20, "Leben"], mana: [4, 15, "Mana"], krit: [.02, .08, "% kritisch"], tempo: [.03, .1, "% Angriffstempo"], regen: [.3, 1.2, "Leben/Sek."] };
var EINZIGE = [
  { feld: "waffe", name: "Abendrot und Morgengrau", werte: { schaden: 10, krit: .1, tempo: .1 } },
  { feld: "koerper", name: "Fuchsmantel", werte: { ruestung: 12, leben: 30, tempo: .08 } },
  { feld: "ring", name: "Stiller Funke", werte: { mana: 25, regen: 1.5, krit: .06, schaden: 3 } },
  { feld: "schuhe", name: "Blätterschritt", werte: { ruestung: 4, tempo: .15, leben: 15 } }
];
var TRANK_STUFEN = [{ name: "Kleiner", anteil: .3 }, { name: "", anteil: .55 }, { name: "Großer", anteil: 1 }];

function trankDing(farbe, stufe) {
  var t = TRANK_STUFEN[stufe], art = farbe === "rot" ? "Heiltrank" : "Manatrank";
  return { art: "trank", farbe: farbe, stufe: stufe, name: t.name ? t.name + " " + art : art, selten: 0, b: 1, h: 1, werte: {} };
}
// zufall(): 0..1
function neuesDing(zufall, selten, feld) {
  if (selten === 3) {
    var e = EINZIGE[Math.floor(zufall() * EINZIGE.length)];
    return { art: "ausruestung", feld: e.feld, name: e.name, selten: 3, b: SORTEN[e.feld].b, h: SORTEN[e.feld].h, werte: Object.assign({}, e.werte) };
  }
  var felder = Object.keys(SORTEN);
  feld = feld || felder[Math.floor(zufall() * felder.length)];
  var s = SORTEN[feld], werte = Object.assign({}, s.werte), name = s.namen[Math.floor(zufall() * s.namen.length)];
  var frei_ = Object.keys(ZUSAETZE), anzahl = [0, 1 + Math.floor(zufall() * 2), 3 + Math.floor(zufall() * 2)][selten];
  if (feld === "ring" && !anzahl) anzahl = 1;
  for (var i = 0; i < anzahl; i++) {
    var k = frei_.splice(Math.floor(zufall() * frei_.length), 1)[0], z = ZUSAETZE[k], v = z[0] + zufall() * (z[1] - z[0]);
    werte[k] = (werte[k] || 0) + (z[1] < 1 || k === "regen" ? Math.round(v * 100) / 100 : Math.round(v));
  }
  return { art: "ausruestung", feld: feld, name: name, selten: selten, b: s.b, h: s.h, werte: werte };
}
function werteText(ding) {
  return Object.keys(ding.werte).map(function (k) {
    var v = ding.werte[k], z = ZUSAETZE[k];
    return "+" + (k === "krit" || k === "tempo" ? Math.round(v * 100) : Math.round(v * 10) / 10) + (z[2].charAt(0) === "%" ? z[2] : " " + z[2]);
  });
}

function neuerBesitz() {
  return { gold: 0, inventar: [], guertel: [trankDing("rot", 0), trankDing("rot", 0), trankDing("blau", 0), trankDing("blau", 0)], an: {} };
}
function passtHin(besitz, ding, x, y) {
  if (x < 0 || y < 0 || x + ding.b > INV_B || y + ding.h > INV_H) return false;
  return !besitz.inventar.some(function (o) { return x < o.x + o.ding.b && x + ding.b > o.x && y < o.y + o.ding.h && y + ding.h > o.y; });
}
function insInventar(besitz, ding) {
  for (var x = 0; x < INV_B; x++) for (var y = 0; y < INV_H; y++) if (passtHin(besitz, ding, x, y)) { besitz.inventar.push({ ding: ding, x: x, y: y }); return true; }
  return false;
}
// Tränke zuerst in den Gürtel
function nimm(besitz, ding) {
  if (ding.art === "trank") for (var i = 0; i < 4; i++) if (!besitz.guertel[i]) { besitz.guertel[i] = ding; return true; }
  return insInventar(besitz, ding);
}
// Anlegen: das alte Stück wandert ins Inventar. Passt es dort nicht hin, bleibt alles wie es war.
function legeAn(besitz, eintrag) {
  var i = besitz.inventar.indexOf(eintrag), d = eintrag.ding;
  if (i < 0 || d.art !== "ausruestung") return false;
  var alt = besitz.an[d.feld];
  besitz.inventar.splice(i, 1);
  if (alt && !insInventar(besitz, alt)) { besitz.inventar.splice(i, 0, eintrag); return false; }
  besitz.an[d.feld] = d;
  return true;
}
function legeAb(besitz, feld) {
  var d = besitz.an[feld];
  if (!d || !insInventar(besitz, d)) return false;
  delete besitz.an[feld];
  return true;
}

function legeHin(lage, x, y, was) { lage.beute.push(Object.assign({ x: x, y: y, t: 0 }, was)); }
// Was ein Gegner fallen lässt
function lasseFallen(lage, g, darf) {
  var z = lage.zufall;
  function ort(k) {
    var x = g.x + (k - 1) * 34, y = g.y + 10 + z() * 14;
    return darf && !darf(x, y) ? { x: g.x, y: g.y } : { x: x, y: y };
  }
  var p;
  if (z() < .7) { p = ort(0); legeHin(lage, p.x, p.y, { art: "gold", menge: 3 + Math.floor(z() * 13) }); }
  if (z() < .25) { p = ort(1); legeHin(lage, p.x, p.y, { art: "ding", ding: trankDing(z() < .6 ? "rot" : "blau", z() < .75 ? 0 : z() < .8 ? 1 : 2) }); }
  if (z() < .24) {
    var w = z(), s = w < .62 ? 0 : w < .88 ? 1 : w < .98 ? 2 : 3;
    p = ort(2); legeHin(lage, p.x, p.y, { art: "ding", ding: neuesDing(z, s) });
  }
}
// Gold beim Drüberlaufen, angeklickte Sachen (h.hol) beim Ankommen
function beuteTakt(lage, h, dt) {
  lage.beute = lage.beute.filter(function (b) {
    b.t += dt;
    if (h.tot) return true;
    var nah = Math.hypot(b.x - h.x, b.y - h.y);
    if (b.art === "gold" && nah < 40) { h.besitz.gold += b.menge; lage.zahlen.push({ x: b.x, y: b.y - 30, wert: "+" + b.menge + " Gold", farbe: "#f2d24e", t: 0 }); return false; }
    if (b === h.hol && nah < 48) {
      h.hol = null;
      if (nimm(h.besitz, b.ding)) return false;
      lage.zahlen.push({ x: h.x, y: h.y - 130, wert: "Kein Platz", farbe: "#f2e9d8", t: 0 });
    }
    return true;
  });
}

if (typeof module !== "undefined") module.exports = {
  trankDing: trankDing, neuesDing: neuesDing, neuerBesitz: neuerBesitz, insInventar: insInventar, nimm: nimm, legeAn: legeAn, legeAb: legeAb, lasseFallen: lasseFallen, beuteTakt: beuteTakt, werteText: werteText, TRANK_STUFEN: TRANK_STUFEN
};

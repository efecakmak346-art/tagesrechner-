// Spielstand im Browser (localStorage). index.html?neu=1 fängt von vorn an.
var SPEICHER = "ninja-spiel-v1";

function spielstand(h) {
  return JSON.stringify({ v: 1, x: h.x, y: h.y, stufe: h.stufe, ep: h.ep, punkte: h.punkte, fpunkte: h.fpunkte, attr: h.attr, faehig: h.faehig, rechts: h.rechts, besitz: h.besitz, karte: h.karte || "" });
}
// Lädt nur, was vollständig und brauchbar ist; sonst bleibt der Held, wie er war (false).
function ladeSpielstand(h, text, darf) {
  var d;
  try { d = JSON.parse(text); } catch (e) { return false; }
  var zahl_ = function (n) { return typeof n === "number" && isFinite(n) && n >= 0; };
  var ding = function (o) { return o && typeof o.name === "string" && typeof o.werte === "object" && zahl_(o.b) && zahl_(o.h) && zahl_(o.selten) && (o.art === "trank" ? zahl_(o.stufe) && o.stufe < 3 : o.art === "ausruestung" && typeof o.feld === "string"); };
  if (!d || d.v !== 1 || ![d.x, d.y, d.stufe, d.ep, d.punkte, d.fpunkte].every(zahl_) || d.stufe < 1 || !d.attr || !["staerke", "geschick", "vitalitaet", "energie"].every(function (k) { return zahl_(d.attr[k]); })) return false;
  var b = d.besitz;
  if (!b || !zahl_(b.gold) || !Array.isArray(b.guertel) || b.guertel.length !== 4 || !b.guertel.every(function (o) { return o === null || ding(o); }) ||
    !Array.isArray(b.inventar) || !b.inventar.every(function (e) { return e && zahl_(e.x) && zahl_(e.y) && ding(e.ding); }) || !b.an || !Object.keys(b.an).every(function (k) { return ding(b.an[k]); })) return false;
  h.stufe = d.stufe; h.ep = d.ep; h.punkte = d.punkte; h.fpunkte = d.fpunkte; h.attr = d.attr; h.faehig = d.faehig || {}; h.rechts = d.rechts || null; h.besitz = b; h.karte = typeof d.karte === "string" ? d.karte : "";
  if (!darf || darf(d.x, d.y)) { h.x = d.x; h.y = d.y; }
  return true;
}

if (typeof module !== "undefined") module.exports = { spielstand: spielstand, ladeSpielstand: ladeSpielstand };

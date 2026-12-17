// Wegfindung (A*) auf einem 12-px-Gitter. Feiner als die Kacheln, damit Lücken und dünne Zäune stimmen.
var PFAD_RASTER = 12;

function baueGitter(darf, breite, hoehe) {
  var b = Math.floor(breite / PFAD_RASTER), h = Math.floor(hoehe / PFAD_RASTER), offen = new Uint8Array(b * h);
  for (var j = 0; j < h; j++) for (var i = 0; i < b; i++) offen[j * b + i] = darf((i + .5) * PFAD_RASTER, (j + .5) * PFAD_RASTER) ? 1 : 0;
  return { b: b, h: h, offen: offen, darf: darf };
}

function sichtfrei(darf, a, z) {
  var n = Math.ceil(Math.hypot(z.x - a.x, z.y - a.y) / 4);
  for (var i = 1; i <= n; i++) if (!darf(a.x + (z.x - a.x) * i / n, a.y + (z.y - a.y) * i / n)) return false;
  return true;
}

// Liefert Wegpunkte von start (ohne) bis ziel. Ist das Ziel nicht erreichbar: bis zum nächsten Punkt davor.
function findePfad(gitter, start, ziel) {
  var b = gitter.b, h = gitter.h, offen = gitter.offen;
  function mitte(k) { return { x: (k % b + .5) * PFAD_RASTER, y: (Math.floor(k / b) + .5) * PFAD_RASTER }; }
  function naechster(p) { // nächster begehbarer Knoten
    var ci = Math.floor(p.x / PFAD_RASTER), cj = Math.floor(p.y / PFAD_RASTER), beste = -1, d = Infinity;
    for (var r = 0; r < 8 && beste < 0; r++) for (var j = cj - r; j <= cj + r; j++) for (var i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= b || j >= h || !offen[j * b + i]) continue;
      var e = Math.hypot(mitte(j * b + i).x - p.x, mitte(j * b + i).y - p.y);
      if (e < d) { d = e; beste = j * b + i; }
    }
    return beste;
  }
  var s = naechster(start);
  if (s < 0) return [];
  var zi = ziel.x / PFAD_RASTER - .5, zj = ziel.y / PFAD_RASTER - .5;
  function rest(k) { var dx = Math.abs(k % b - zi), dy = Math.abs(Math.floor(k / b) - zj); return Math.max(dx, dy) + .414 * Math.min(dx, dy); }
  var kosten = new Float32Array(b * h).fill(Infinity), von = new Int32Array(b * h).fill(-1), fertig = new Uint8Array(b * h), haufen = [];
  function rein(k, w) {
    var i = haufen.push([w, k]) - 1;
    while (i > 0) { var e = (i - 1) >> 1; if (haufen[e][0] <= w) break; haufen[i] = haufen[e]; i = e; }
    haufen[i] = [w, k];
  }
  function raus() {
    var oben = haufen[0], x = haufen.pop(), i = 0, n = haufen.length;
    if (n) {
      for (;;) { var c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && haufen[c + 1][0] < haufen[c][0]) c++; if (haufen[c][0] >= x[0]) break; haufen[i] = haufen[c]; i = c; }
      haufen[i] = x;
    }
    return oben[1];
  }
  var beste = s;
  kosten[s] = 0; rein(s, rest(s));
  while (haufen.length) {
    var k = raus();
    if (fertig[k]) continue;
    fertig[k] = 1;
    if (rest(k) < rest(beste)) beste = k;
    if (rest(k) < .75) break;
    var x = k % b, y = Math.floor(k / b);
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      var nx = x + dx, ny = y + dy, n = ny * b + nx;
      if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= b || ny >= h || !offen[n] || fertig[n]) continue;
      if (dx && dy && !(offen[y * b + nx] && offen[ny * b + x])) continue; // keine Ecken schneiden
      var w = kosten[k] + (dx && dy ? 1.414 : 1);
      if (w < kosten[n]) { kosten[n] = w; von[n] = k; rein(n, w + rest(n)); }
    }
  }
  var punkte = [];
  for (k = beste; k >= 0; k = von[k]) punkte.unshift(mitte(k));
  var letzter = punkte[punkte.length - 1];
  if (gitter.darf(ziel.x, ziel.y) && sichtfrei(gitter.darf, letzter, ziel)) punkte.push({ x: ziel.x, y: ziel.y });
  // Glätten: so weit wie möglich geradeaus
  var weg = [], da = { x: start.x, y: start.y }, i = 0;
  while (i < punkte.length) {
    var j = punkte.length - 1;
    while (j > i && !sichtfrei(gitter.darf, da, punkte[j])) j--;
    da = punkte[j]; weg.push(da); i = j + 1;
  }
  return weg;
}

if (typeof module !== "undefined") module.exports = { baueGitter: baueGitter, findePfad: findePfad, sichtfrei: sichtfrei, PFAD_RASTER: PFAD_RASTER };

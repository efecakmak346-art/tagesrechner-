// Entwurf: Übergänge Stehen -> Laufen (Anlauf) und Laufen -> Stehen (Auslauf). Aufruf: node spiel/zeichnen/start_stopp_blatt_7.js
// Ergebnis: ../grafik/ninja_lauf_uebergang_{unten,oben,seite}.png (4 Spalten; Zeile 0 Anlauf, Zeile 1 + i Auslauf aus Laufbild i) und start_stopp_vorschau_7.html
// Die Lauf- und Stehbilder bleiben unverändert; hier entstehen nur Bilder DAZWISCHEN.
const path = require("path"), fs = require("fs"), assert = require("assert");
const { schreibe, lies } = require("./png.js");
const D = require("./design3.js"), L = require("./lauf_blatt_6.js"), A = require("./animation.js");
const { W, H, leer } = D;

const m = (a, b, t) => a + (b - a) * t, r = Math.round;
const mische = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mische(v, b[i], t)) : r(m(a, b, t));
const NULLBEIN = { lift: 0, s: 1, knie: 0, ks: 1 };

// g = wie viel Laufen (0 Stehbild, 1 Laufbild i). extra: dy (in die Knie), arm/schweif = eigener Anteil, damit Arme und Schweif nachlaufen
function gerade(a, i, g, extra = {}) {
  const l = L.laufPose(a, i), v = l.v, q = l.p, ga = extra.arm ?? g, gs = extra.schweif ?? g, dy = r(q.dy * g) + (extra.dy || 0);
  const par = [L.BAHN[a][i], L.BAHN[a][(i + 6) % 12]].map(b => { const n = { ...NULLBEIN, ...b }; return { lift: r(n.lift * g), s: m(1, n.s, g), knie: r(n.knie * g), ks: m(1, n.ks, g) }; });
  const beine = (b, d) => [0, 1].sort((x, y) => par[x].lift - par[y].lift).forEach(k => L.bein(b, a, k, d, par[k]));
  const p = { ...D.RUHE, dy, beine, arme: mische([[0, 0], [0, 0]], q.arme, ga), schwanz: mische([0, 0], q.schwanz, gs), kopf: [0, r(q.kopf[1] * g)],
    wehen: { amp: q.wehen.amp * Math.abs(gs), phase: q.wehen.phase, hoch: q.wehen.hoch * gs } };
  const b = (v ? D.vorn : D.hinten)(p), o = leer(), hx = r(-2.5 * Math.sin(l.th + Math.PI / 12) * g);
  const schub = y => r(y >= 135 ? 0 : y >= 86 ? hx * (135 - y) / 49 : hx - 1.7 * hx * Math.min(1, (86 - y) / 31));
  b.forEach((c, k) => { if (c) { const y = Math.floor(k / W); o[y * W + k % W + schub(y)] = c; } });
  return o;
}
function seite(i, g, extra = {}) {
  const q = A.poseSeite(4 + i), ga = extra.arm ?? g, gs = extra.schweif ?? g;
  const fuss = (f, z) => ({ dx: r(f.dx * g), lift: r(f.lift * g) + (f.lift > 0 && f.lift < 5 && extra.heben ? extra.heben : 0), knie: r(f.knie * g) + (z || 0) });
  return D.rechts({ ...D.SEITE_RUHE, dy: r(q.dy * g) + (extra.dy || 0), neig: extra.neig || 0, nah: fuss(q.nah, extra.knie), fern: fuss(q.fern, extra.knie),
    arm: r(q.arm * ga), fernArm: g ? r(q.fernArm * ga) : null, schwanz: mische([0, 0], q.schwanz, gs), haar: mische([0, 0], q.haar, gs),
    wehen: { amp: q.wehen.amp * Math.abs(gs), phase: q.wehen.phase, hoch: q.wehen.hoch * gs } });
}

// Anlauf: 4 Bilder, dann übernimmt das Laufbild im Durchschwung (vorn 3, hinten 9, Seite 1 = gleiche Phase)
const START = [[1, .2, { dy: 1, arm: .1, schweif: 0 }], [2, .45, { dy: 1, arm: .35, schweif: .2 }], [2, .72, { arm: .65, schweif: .5 }], [3, .9, { schweif: .8 }]];
const START_SEITE = [[.2, { dy: 2, neig: 1, knie: 1, arm: .1, schweif: 0 }], [.45, { dy: 2, neig: 2, knie: 1, arm: .4, schweif: .3 }], [.7, { dy: 1, neig: 2, schweif: .6 }], [.9, { neig: 1, schweif: .8 }]];
// Auslauf: aus jedem Laufbild 4 Bilder: Fuß kommt herunter, aufsetzen und in die Knie, nachfedern (Arme und Schweif schwingen über), aufrichten
const STOPP = [[.62, { arm: .8, schweif: 1 }], [.25, { dy: 2, arm: .4, schweif: .8 }], [0, { dy: 2, arm: -.15, schweif: .35 }], [0, { dy: 1, arm: 0, schweif: -.2 }]];

const ANSICHT = {
  vorn: { steh: D.vorn(), n: 12, ab: 3, start: START.map(([i, g, e]) => gerade("vorn", i, g, e)), stopp: i => STOPP.map(([g, e]) => gerade("vorn", i, g, e)), lauf: i => L.lauf("vorn", i) },
  hinten: { steh: D.hinten(), n: 12, ab: 9, start: START.map(([i, g, e]) => gerade("hinten", i + 6, g, e)), stopp: i => STOPP.map(([g, e]) => gerade("hinten", i, g, e)), lauf: i => L.lauf("hinten", i) },
  seite: { steh: D.rechts(), n: 4, ab: 1, start: START_SEITE.map(([g, e]) => seite(1, g, e)), stopp: i => STOPP.map(([g, e], k) => seite(i, g, { ...e, knie: [0, 1, 1, 0][k], heben: [2, 1, 0, 0][k] })), lauf: i => D.rechts(A.poseSeite(4 + i)) }
};
module.exports = { gerade, seite, START, START_SEITE, STOPP, ANSICHT };
if (require.main !== module) return;

// ---------- Prüfen ----------
assert.deepStrictEqual(gerade("vorn", 0, 0), D.vorn(), "g=0 vorn = Stehbild"); assert.deepStrictEqual(gerade("hinten", 0, 0), D.hinten(), "g=0 hinten = Stehbild"); assert.deepStrictEqual(seite(0, 0), D.rechts(), "g=0 Seite = Stehbild");
assert.deepStrictEqual(gerade("vorn", 5, 1), L.lauf("vorn", 5), "g=1 = Laufbild"); assert.deepStrictEqual(seite(2, 1), D.rechts(A.poseSeite(6)), "g=1 Seite = Laufbild");
const sohle = b => Math.max(...b.map((c, k) => c === "120a18" ? Math.floor(k / W) : 0));
for (const [n, a] of Object.entries(ANSICHT)) { // immer ein Fuß am Boden (hinten steht der ferne Fuß schon im Laufbild bis 2 px höher)
  a.start.forEach((b, k) => assert(sohle(b) >= 138, n + " Start " + k + ": schwebt"));
  for (let i = 0; i < a.n; i++) a.stopp(i).forEach((b, k) => assert(sohle(b) >= Math.min(138, sohle(a.lauf(i))), n + " Stopp " + i + "/" + k + ": schwebt " + sohle(b)));
}
const palette = new Set(["ffffff"]); for (const n of ["l0", "f0", "b0", "base"]) D.alt(n).forEach(c => c && palette.add(c));
const anders = (a, b) => a.reduce((s, c, i) => s + (c !== b[i] ? 1 : 0), 0), max = l => Math.max(...l.slice(1).map((b, i) => anders(l[i], b)));
const streifen = {}, wert = {};
for (const [name, a] of Object.entries(ANSICHT)) {
  const reihen = [a.start, ...Array.from({ length: a.n }, (_, i) => a.stopp(i))];
  const s = { w: W * 4, h: H * reihen.length, d: Buffer.alloc(W * 4 * H * reihen.length * 4) };
  reihen.forEach((z, j) => z.forEach((b, i) => b.forEach((c, k) => { if (!c) return; assert(palette.has(c), name + ": fremde Farbe " + c); Buffer.from(c + "ff", "hex").copy(s.d, ((j * H + Math.floor(k / W)) * s.w + i * W + k % W) * 4); })));
  const gross = { w: s.w * 2, h: s.h * 2, d: Buffer.alloc(s.d.length * 4) }; // doppelt gespeichert wie die anderen Streifen
  for (let y = 0; y < gross.h; y++) for (let x = 0; x < gross.w; x++) s.d.copy(gross.d, (y * gross.w + x) * 4, ((y >> 1) * s.w + (x >> 1)) * 4, ((y >> 1) * s.w + (x >> 1)) * 4 + 4);
  schreibe(path.join(__dirname, "../grafik/ninja_lauf_uebergang_" + { vorn: "unten", hinten: "oben", seite: "seite" }[name] + ".png"), gross);
  const tmp = path.join(require("os").tmpdir(), "streifen7_" + process.pid + ".png"); schreibe(tmp, s); streifen[name] = "data:image/png;base64," + fs.readFileSync(tmp).toString("base64"); fs.unlinkSync(tmp);
  const alle = Array.from({ length: a.n }, (_, i) => a.lauf(i)), normal = Math.max(...alle.map((b, i) => anders(b, alle[(i + 1) % a.n])));
  wert[name] = { "Lauf Bild zu Bild": normal, "Start alt": anders(a.steh, a.lauf(name === "hinten" ? 6 : 0)), "Start neu": max([a.steh, ...a.start, a.lauf(a.ab)]),
    "Stopp alt": Math.max(...alle.map(b => anders(b, a.steh))), "Stopp neu": Math.max(...alle.map((b, i) => max([b, ...a.stopp(i), a.steh]))) };
}
console.log("Größter Sprung in geänderten Pixeln:"); console.table(wert);
const alt = Object.fromEntries([["vorn", "unten"], ["hinten", "oben"], ["seite", "seite"]].map(([n, f]) => [n, "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "../grafik/ninja_lauf_" + f + ".png")).toString("base64")]));

fs.writeFileSync(path.join(__dirname, "start_stopp_vorschau_7.html"), `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Loslaufen und Anhalten: alt gegen neu</title>
<style>body{background:#1d271d;color:#eee;font:15px/1.45 sans-serif;margin:16px}canvas{display:block;max-width:100%;image-rendering:pixelated}label{margin-right:18px}h2{font-size:17px;margin:22px 0 8px}</style>
<h2>In Bewegung: links alt, rechts neu</h2>
<p><label>Zeitlupe <input id="lu" type="range" min="1" max="8" value="1"> <span id="luz"></span></label></p>
<canvas id="c" width="1080" height="560"></canvas>
<h2>Blatt</h2><canvas id="b"></canvas>
<script>
var S = ${JSON.stringify(streifen)}, O = ${JSON.stringify(alt)}, N = ["vorn", "hinten", "seite"], neu = {}, lauf = {}, W = 96, H = 144;
var GEW = ${JSON.stringify(L.GEWICHT)}, ZYK = 62, TEMPO = 170, AB = 16.8, AN = 26, STOPP_MS = [50, 65, 85, 90], GEHT = 1.35, RUHT = 1.1;
function bildNr(n, d) { d += n === "hinten" ? ZYK / 2 : 0; if (n === "seite") return Math.floor(d / 15.5) % 4; var p = d % ZYK / ZYK * 12.6, s = 0; for (var i = 0; i < 11; i++) { s += GEW[i]; if (p < s) return i; } return 11; }
function L(g, n, sp, x, y, z) { g.drawImage(lauf[n], sp * 192, 0, 192, 288, x, y, W * z, H * z); }
function Z(g, n, sp, ze, x, y, z) { g.drawImage(neu[n], sp * W, ze * H, W, H, x, y, W * z, H * z); }
function figur(g, n, istNeu, t, dauer, x, y, z) {
  var d = Math.min(t, dauer) * TEMPO, steh = function (u) { L(g, n, Math.floor(u / .325) % 4, x, y, z); };
  if (t < 0) return steh(t + 9.75);
  if (!istNeu) return t < dauer ? L(g, n, 4 + bildNr(n, d), x, y, z) : steh(t);
  if (t < dauer) return d < AN ? Z(g, n, Math.floor(d / AN * 4), 0, x, y, z) : L(g, n, 4 + bildNr(n, d - AN + AB), x, y, z);
  var i = bildNr(n, d - AN + AB), u = (t - dauer) * 1000;
  for (var k = 0; k < 4; k++) { if (u < STOPP_MS[k]) return Z(g, n, k, 1 + i, x, y, z); u -= STOPP_MS[k]; }
  steh(u / 1000);
}
var c = document.getElementById("c"), g = c.getContext("2d"), uhr = 0, letzte = 0;
function bild(t) {
  var lu = +document.getElementById("lu").value; document.getElementById("luz").textContent = lu === 1 ? "echtes Tempo" : "1/" + lu;
  uhr += Math.min(.1, (t - letzte) / 1000) / lu; letzte = t; male(uhr); requestAnimationFrame(bild);
}
function male(uhr) {
  g.imageSmoothingEnabled = false; g.fillStyle = "#7fa97f"; g.fillRect(0, 0, 1080, 560); g.font = "bold 16px sans-serif";
  var runde = Math.floor(uhr / (GEHT + RUHT)), dauer = GEHT - (runde * 5 % 12) * ZYK / TEMPO / 12, t = uhr % (GEHT + RUHT) - .5, d = Math.max(0, Math.min(t, dauer)) * TEMPO; // hält jedes Mal in einer anderen Schrittlage an
  N.forEach(function (n, j) { [0, 1].forEach(function (k) {
    var x = j * 360 + k * 180, z = 1.875, y = 90;
    g.save(); g.beginPath(); g.rect(x, 0, 178, 560); g.clip(); g.fillStyle = k ? "#78a578" : "#719b71"; g.fillRect(x, 0, 178, 560);
    g.translate(0, 0); g.fillStyle = "#4f7a4f";
    for (var q = 0; q < 14; q++) { var o = d * z; if (n === "seite") g.fillRect(x + ((q * 45 - o) % 630 + 630) % 630 - 45, 372 + q % 3 * 14, 12, 3); else g.fillRect(x + 10 + q * 47 % 160, ((q * 40 + (n === "vorn" ? -o : o)) % 560 + 560) % 560, 12, 3); }
    g.fillStyle = "rgba(30,50,30,.35)"; g.beginPath(); g.ellipse(x + 92, y + 140 * z, 42, 10, 0, 0, 7); g.fill();
    figur(g, n, k, t, dauer, x, y, z);
    g.fillStyle = "#fff"; g.fillText({ vorn: "Von vorn", hinten: "Von hinten", seite: "Seite" }[n] + ": " + (k ? "neu" : "alt"), x + 10, 26); g.restore();
  }); });
}
function blatt() {
  var b = document.getElementById("b"), z = 2, zb = 100 * z, zh = 176 * z / 2 * 2, reihen = [];
  N.forEach(function (n) {
    var titel = { vorn: "Von vorn", hinten: "Von hinten", seite: "Seite" }[n], ab = n === "seite" ? 1 : n === "hinten" ? 9 : 3, k = n === "seite" ? [0, 3] : [0, 3];
    reihen.push([titel + ": Loslaufen", n, [["a", 0, "Stehen"], ["n", 0, 0, "Neu 1"], ["n", 1, 0, "Neu 2"], ["n", 2, 0, "Neu 3"], ["n", 3, 0, "Neu 4"], ["a", 4 + ab, "Laufbild"]]]);
    k.forEach(function (i, w) { reihen.push([titel + ": Anhalten aus " + (w ? "dem Durchschwung" : "dem großen Schritt"), n, [["a", 4 + i, "Laufbild"], ["n", 0, 1 + i, "Neu 1"], ["n", 1, 1 + i, "Neu 2"], ["n", 2, 1 + i, "Neu 3"], ["n", 3, 1 + i, "Neu 4"], ["a", 0, "Stehen"]]]); });
  });
  b.width = 6 * zb; b.height = reihen.length * zh; var g = b.getContext("2d"); g.imageSmoothingEnabled = false;
  reihen.forEach(function (R, j) { R[2].forEach(function (f, i) {
    var x = i * zb, y = j * zh, a = f[0] === "a"; g.fillStyle = a ? "#6d946d" : "#86b186"; g.fillRect(x, y, zb - 2, zh - 2); g.fillStyle = "#4f7a4f"; g.fillRect(x, y + 28 * z + 140 * z, zb - 2, 2);
    if (a) L(g, R[1], f[1], x + 4, y + 28 * z, z); else Z(g, R[1], f[1], f[2], x + 4, y + 28 * z, z);
    g.fillStyle = "#fff"; g.font = "15px sans-serif"; g.fillText(f[f.length - 1], x + 8, y + 44);
  }); g.font = "bold 17px sans-serif"; g.fillText(R[0], 8, j * zh + 21); });
}
var offen = 6; function da() { if (--offen) return; blatt(); window.fertig = true; requestAnimationFrame(function (t) { letzte = t; bild(t); }); }
N.forEach(function (n) { neu[n] = new Image(); neu[n].onload = da; neu[n].src = S[n]; lauf[n] = new Image(); lauf[n].onload = da; lauf[n].src = O[n]; });
</script></html>`);
console.log("fertig: start_stopp_vorschau_7.html");

// Entwurf 2: Laufzyklus vorn und hinten, 12 Bilder je Ansicht, gerade Stiefel. Aufruf: node spiel/zeichnen/lauf_blatt_6.js
// Ergebnis: ninja_lauf_blatt_6.png (Blatt) und lauf_vorschau_6.html (Bewegung, alt gegen neu). Eingebaut ist noch nichts.
const path = require("path"), assert = require("assert"), fs = require("fs");
const { schreibe } = require("./png.js");
const D = require("./design3.js");
const { W, H, leer, kopiere, hol, nur, richte, zieh, beinL, beinR, stiefelL, stiefelR, schaft, obenWeg } = D;

function skaliere(t, s, ax, ay) { // Nächster-Nachbar um einen Ankerpunkt, Farben bleiben
  const b = leer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = hol(t, Math.floor(ax + (x + .5 - ax) / s), Math.floor(ay + (y + .5 - ay) / s)); if (c) b[y * W + x] = c; }
  return b;
}

const STIEFEL_H = 21;
// Ein Bein: lift = Fuß hoch (px), s = Größe des Fußes (nah = groß), knie = Knie zur Seite, ks = ganzes Bein größer (Knie zur Kamera)
function bein(b, a, k, dy, { lift = 0, s = 1, knie = 0, ks = 1 }) {
  const st = k ? stiefelR : stiefelL, vers = k ? -6 : 8, boot = D.stiefelGerade(k, a === "hinten");
  let leg = zieh(obenWeg(richte(k ? beinR : beinL, 86, 122, null, schaft(st, vers))), 86, 122, dy, 0, -lift + Math.round(STIEFEL_H * (1 - s)), knie);
  if (ks !== 1) leg = skaliere(leg, ks, boot.cx, 86 + dy);
  kopiere(b, leg);
  kopiere(b, skaliere(boot.sprite, s, boot.cx, 140), 0, -lift);
}

// Bahn des linken Beins über 12 Bilder (Bein 0-5 am Boden, 6-11 in der Luft); das rechte läuft 6 Bilder versetzt.
const BAHN = {
  vorn: [
    { lift: 0, s: 1.18 },                                // 0 Kontakt: Bein vorn gestreckt, Fuß tief und groß
    { lift: 0, s: 1.14, knie: -1 },                      // 1 Absenken
    { lift: 0, s: 1.08, knie: -1 },                      // 2 tiefster Punkt
    { lift: 0, s: 1.0 },                                 // 3 Standbein gestreckt, das andere Bein kommt vorbei
    { lift: 2, s: .92 },                                 // 4 Ferse löst sich
    { lift: 6, s: .84, knie: -2 },                       // 5 Abstoßen: Fuß hoch und klein
    { lift: 11, s: .88, knie: -3, ks: 1.04 },            // 6 Luft: Knie geht hoch
    { lift: 13, s: .92, knie: -3, ks: 1.10 },            // 7
    { lift: 13, s: .98, knie: -3, ks: 1.14 },            // 8 Knie am höchsten, zur Kamera
    { lift: 11, s: 1.04, knie: -2, ks: 1.12 },           // 9 Durchschwung am Standbein vorbei
    { lift: 8, s: 1.12, ks: 1.06 },                      // 10 streckt sich nach vorn, Fuß kommt nach unten
    { lift: 1, s: 1.18, ks: 1.02 }                       // 11 setzt gleich auf
  ],
  hinten: [
    { lift: 2, s: .84 },                                 // 0 Bein vorn (weit weg): kleiner, ein wenig höher im Bild (ein Fuß bleibt immer am Boden)
    { lift: 2, s: .88, knie: -1 },
    { lift: 1, s: .93, knie: -1 },
    { lift: 0, s: 1.0 },
    { lift: 0, s: 1.08 },
    { lift: 2, s: 1.16, knie: -1 },                      // 5 Abstoßen: Bein hinten (nah) groß, Ferse hoch
    { lift: 9, s: 1.14, knie: -2, ks: .97 },
    { lift: 12, s: 1.08, knie: -3, ks: .95 },
    { lift: 13, s: 1.02, knie: -3, ks: .94 },
    { lift: 12, s: .96, knie: -2, ks: .94 },
    { lift: 9, s: .90, ks: .96 },
    { lift: 4, s: .85, ks: .98 }
  ]
};
// Länge der Bilder im Verhältnis (Weg je Bild): Kontakt und Durchschwung länger, Luftphase kürzer
const GEWICHT = [1.4, 1, 1, 1.3, .9, .7, 1.4, 1, 1, 1.3, .9, .7];
const BOB = [1, 3, 2, -1, 0, 1, 1, 3, 2, -1, 0, 1];     // Körper senkt sich beim Aufsetzen, hebt sich im Durchschwung (4 px)

// opt.rennen: höhere Schritte, größere Armweite, Oberkörper tiefer (Neigung). opt.kampf: ohne Becken-Schub (die Arme sitzen fest an den Schultern)
function laufPose(a, i, opt = {}) {
  const th = i * Math.PI / 6, v = a === "vorn", c = Math.cos(th);
  const ra = opt.rennen ? 1.4 : 1, arm = k => { const f = k ? c : -c; return [Math.round((k ? 2 : -2) * f * ra), Math.round((f > 0 ? 6 : 8) * f * ra * (v ? 1 : -1))]; }; // [x, y]: gegen das Bein derselben Seite
  const beine = (b, dy) => {
    const par = [BAHN[a][i], BAHN[a][(i + 6) % 12]].map(q => opt.rennen ? { ...q, lift: Math.round(q.lift * 1.25) } : q);
    [0, 1].sort((x, y) => par[x].lift - par[y].lift).forEach(k => bein(b, a, k, dy, par[k])); // das höher gehobene Bein zuletzt: liegt vorne
  };
  const lag = th - 1, nach = BOB[(i + 11) % 12] - BOB[i];
  const p = { ...D.RUHE, dy: BOB[i] + (opt.rennen ? 1 : 0), arme: [arm(0), arm(1)], beine, schwanz: [Math.round(5 * Math.sin(lag)), -Math.round(2 * Math.abs(Math.cos(lag)))],
    wehen: { amp: 2, phase: th - 1.2, hoch: v ? .6 : 0 }, kopf: [0, Math.round(nach * .35) + (opt.rennen ? 1 : 0)] };
  return { p, th, v };
}
function lauf(a, i, opt = {}) {
  const { p, th, v } = laufPose(a, i, opt);
  const b = (v ? D.vorn : D.hinten)(p), o = leer(), hx = opt.kampf ? 0 : Math.round(-2.5 * Math.sin(th + Math.PI / 12) * (opt.rennen ? 1.2 : 1));
  // Becken wandert über das Standbein, die Schultern drehen dagegen; die Füße bleiben am Boden
  const schub = y => Math.round(y >= 135 ? 0 : y >= 86 ? hx * (135 - y) / 49 : hx + (-.7 * hx - hx) * Math.min(1, (86 - y) / 31));
  b.forEach((col, k) => { if (col) { const x = k % W, y = Math.floor(k / W); o[y * W + x + schub(y)] = col; } });
  return o;
}

module.exports = { lauf, laufPose, bein, BAHN, GEWICHT };
if (require.main !== module) return;

const ANSICHTEN = ["vorn", "hinten"], bilder = ANSICHTEN.map(a => Array.from({ length: 12 }, (_, i) => lauf(a, i)));
const palette = new Set(["ffffff"]); for (const n of ["l0", "f0", "b0", "base"]) D.alt(n).forEach(c => c && palette.add(c));
bilder.forEach((z, j) => z.forEach((b, i) => b.forEach(c => assert(!c || palette.has(c), ANSICHTEN[j] + " " + i + ": fremde Farbe " + c))));
bilder.forEach((z, j) => assert.strictEqual(new Set(z.map(b => b.join())).size, 12, ANSICHTEN[j] + ": 12 verschiedene Bilder"));

// Füße gerade prüfen: Stiefelspitze/Fersen symmetrisch zum Schaft, beide Füße gleich breit (nur die aufgesetzten Füße, ungeskaliert)
for (const a of ANSICHTEN) [0, 1].map(k => D.stiefelGerade(k, a === "hinten")).forEach(({ sprite, cx }, k) => {
  const zeile = y => { const xs = []; for (let x = 0; x < W; x++) if (sprite[y * W + x]) xs.push(x); return [xs[0], xs[xs.length - 1]]; };
  for (let y = 132; y <= 138; y++) { const [l, r] = zeile(y); assert(Math.abs((l + r) / 2 - cx) < .6, a + " Fuß " + k + " Zeile " + y + " nicht gerade"); }
  console.log(a, "Fuß", k, "Mitte", cx, "Breite Zeile 136:", zeile(136).reduce((p, q) => q - p + 1));
});

const ZB = W + 8, SP = 7, Z = 3, blatt = { w: ZB * SP * Z, h: H * 4 * Z, d: Buffer.alloc(ZB * SP * Z * H * 4 * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v) * blatt.w + x * Z + u) * 4); };
for (let y = 0; y < H * 4; y++) for (let x = 0; x < ZB * SP; x++) punkt(x, y, x % ZB === 0 || y % H === 0 ? "5f7f5f" : y % H === 139 ? "6f9a6f" : "7fa97f");
const stehen = [D.vorn(), D.hinten()];
bilder.forEach((z, j) => {
  z.forEach((b, i) => b.forEach((c, k) => { if (c) punkt((i % 6) * ZB + 4 + k % W, (j * 2 + Math.floor(i / 6)) * H + Math.floor(k / W), c); }));
  stehen[j].forEach((c, k) => { if (c) punkt(6 * ZB + 4 + k % W, j * 2 * H + Math.floor(k / W), c); }); // Spalte 7: freigegebenes Stehbild zum Vergleich
});
schreibe(path.join(__dirname, "ninja_lauf_blatt_6.png"), blatt);

fs.writeFileSync(path.join(__dirname, "lauf_vorschau_6.html"), `<!doctype html><meta charset="utf-8"><title>Laufen: alt gegen neu</title>
<body style="background:#243024;color:#eee;font:14px sans-serif;margin:16px">
<p>Oben vorn, unten hinten. Links alt (4 Bilder), rechts neu (12 Bilder). Das Bild hängt am Weg wie im Spiel: nichts rutscht.<br>
<label>Tempo (px/s) <input id="tp" type="range" min="0" max="300" value="110"></label> <span id="tpz"></span>
<label>Zyklus-Länge (px) <input id="zl" type="range" min="40" max="120" value="78"></label> <span id="zlz"></span>
<label><input id="gl" type="checkbox"> gleich lange Bilder</label> <label><input id="zoom" type="checkbox" checked> größer</label></p>
<canvas id="c" width="820" height="720"></canvas>
<script>
var GEW = ${JSON.stringify(GEWICHT)}, SUM = GEW.reduce(function (a, b) { return a + b; }, 0), Z = ${Z}, ZB = ${ZB};
var neu = new Image(), alt = [new Image(), new Image()];
neu.src = "ninja_lauf_blatt_6.png"; alt[0].src = "../grafik/ninja_lauf_unten.png"; alt[1].src = "../grafik/ninja_lauf_oben.png";
var c = document.getElementById("c"), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
function wert(id) { return +document.getElementById(id).value; }
function bildNeu(d, zl, gleich) { // Weg im Zyklus -> Bild
  var p = (d % zl) / zl * (gleich ? 12 : SUM);
  if (gleich) return Math.floor(p);
  for (var i = 0, s = 0; i < 12; i++) { s += GEW[i]; if (p < s) return i; }
  return 11;
}
function bild(t) {
  var tp = wert("tp"), zl = wert("zl"), g = document.getElementById("zoom").checked ? 2.5 : 2, d = t / 1000 * tp, zh = 150 * g + 20; if (c.height !== 2 * zh) c.height = 2 * zh;
  document.getElementById("tpz").textContent = tp; document.getElementById("zlz").textContent = zl;
  x.imageSmoothingEnabled = false; x.fillStyle = "#7fa97f"; x.fillRect(0, 0, c.width, c.height);
  for (var j = 0; j < 2; j++) {
    var sohle = j * zh + 142 * g;
    x.fillStyle = "#6f9a6f"; x.fillRect(0, sohle, c.width, 3);
    x.fillStyle = "#4f7a4f"; for (var k = -((d * g) % 50); k < c.width; k += 50) x.fillRect(k, sohle + 12, 16, 3);
    var fa = 4 + Math.floor(d / 15.5) % 4, fn = bildNeu(d, zl, document.getElementById("gl").checked), w = 96 * g, h = 144 * g;
    if (alt[j].complete) x.drawImage(alt[j], fa * 192, 0, 192, 288, 80, sohle - 140 * g + 1, w, h);
    if (neu.complete) x.drawImage(neu, (fn % 6) * ZB * Z + 4 * Z, (j * 2 + Math.floor(fn / 6)) * ${H * Z}, 96 * Z, 144 * Z, 460, sohle - 140 * g + 1, w, h);
  }
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);
</script>`);
console.log("fertig: ninja_lauf_blatt_6.png, lauf_vorschau_6.html");

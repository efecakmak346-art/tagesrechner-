// Entwurf: Laufzyklus vorn und hinten, 8 Bilder je Ansicht. Aufruf: node spiel/zeichnen/lauf_blatt_5.js
// Ergebnis: ninja_lauf_blatt_5.png (Blatt) und lauf_vorschau_5.html (Bewegung, alt gegen neu). Eingebaut ist noch nichts.
const path = require("path"), assert = require("assert");
const { schreibe } = require("./png.js");
const D = require("./design3.js");
const A = require("./animation.js");
const { W, H, leer, kopiere, hol, richte, zieh, beinL, beinR, stiefelL, stiefelR, schaft, obenWeg } = D;

// Stiefel mit Fußsohle unten festhalten und vergrößern/verkleinern (Nächster-Nachbar, Farben bleiben)
function skaliere(t, s) {
  const pts = t.map((c, i) => c && { x: i % W, y: Math.floor(i / W) }).filter(Boolean);
  const ax = (Math.min(...pts.map(p => p.x)) + Math.max(...pts.map(p => p.x)) + 1) / 2, ay = Math.max(...pts.map(p => p.y)) + 1;
  const b = leer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = hol(t, Math.floor(ax + (x + .5 - ax) / s), Math.floor(ay + (y + .5 - ay) / s)); if (c) b[y * W + x] = c; }
  return b;
}
const STIEFEL_H = (() => { const ys = stiefelL.map((c, i) => c ? Math.floor(i / W) : null).filter(v => v !== null); return Math.max(...ys) - Math.min(...ys) + 1; })();

// Ein Bein: lift = Fuß hoch (px), s = Größe (näher an der Kamera = größer), ex = Fuß zur Seite, knie = Knie seitlich
function bein(b, k, dy, { lift = 0, s = 1, ex = 0, knie = 0 }) {
  const st = k ? stiefelR : stiefelL, vers = k ? -6 : 8;
  kopiere(b, zieh(obenWeg(richte(k ? beinR : beinL, 86, 122, null, schaft(st, vers))), 86, 122, dy, ex, -lift + Math.round(STIEFEL_H * (1 - s)), knie));
  kopiere(b, skaliere(st, s), vers + ex, -lift);
}

// Bahn des linken Beins über einen ganzen Zyklus (8 Bilder); das rechte läuft 4 Bilder versetzt.
// vorn: das vordere Bein steht tiefer und größer. hinten: umgekehrt, das hintere Bein ist näher und stößt mit der Ferse ab.
const BAHN = {
  vorn: [
    { lift: 0, s: 1.12 },                      // 0 Kontakt: Bein vorn gestreckt
    { lift: 0, s: 1.10, knie: -1 },            // 1 Absenken: Knie beugt sich
    { lift: 0, s: 1.0 },                       // 2 Durchschwung: das andere Bein kommt vorbei
    { lift: 1, s: .96 },                       // 3 Hochpunkt: Standbein gestreckt, Ferse löst sich
    { lift: 4, s: .88 },                       // 4 Bein hinten, Fuß höher und kleiner
    { lift: 6, s: .86, knie: -2 },             // 5 Abstoßen
    { lift: 10, s: 1.0, knie: -2 },            // 6 Durchschwung: Knie und Fuß angehoben
    { lift: 5, s: 1.08 }                       // 7 schwingt nach vorn, kommt nach unten
  ],
  hinten: [
    { lift: 4, s: .88 },                       // 0 Bein vorn (weit weg): höher im Bild, kleiner
    { lift: 4, s: .90, knie: -1 },
    { lift: 0, s: 1.0 },
    { lift: 0, s: 1.04 },
    { lift: 0, s: 1.12 },                      // 4 Bein hinten (nah): größer
    { lift: 5, s: 1.10, knie: -1 },            // 5 Abstoßen: Ferse und Sohle sichtbar
    { lift: 10, s: 1.0, knie: -2 },
    { lift: 7, s: .94 }
  ]
};
const BOB = [1, 3, 1, -1, 1, 3, 1, -1];       // Körper: tief beim Absenken, hoch beim Streckbein
const SWAY = [0, 1, 0, 0, 0, -1, 0, 0];         // Schultern drehen leicht gegen die Hüfte

function lauf(a, i) {
  const th = i * Math.PI / 4, v = a === "vorn", c = Math.cos(th);
  const arm = k => { const cc = k ? -c : c; return [-(cc > 0 ? 6 : 4) * cc * (v ? 1 : -1), -cc]; }; // gegen das Bein derselben Seite
  const beine = (b, dy) => { // das höher gehobene Bein zuletzt, damit es vorne liegt
    const par = [BAHN[a][i], BAHN[a][(i + 4) % 8]];
    [0, 1].sort((x, y) => (par[x].lift || 0) - (par[y].lift || 0)).forEach(k => bein(b, k, dy, par[k]));
  };
  const lag = th - .8;
  const p = { ...D.RUHE, dy: BOB[i], arme: [arm(0), arm(1)], beine, schwanz: [Math.round(4 * Math.sin(lag)), -Math.round(1.5 * Math.abs(Math.cos(lag)))],
    wehen: { amp: 1.5, phase: th - 1, hoch: v ? .5 : 0 } };
  const b = (v ? D.vorn : D.hinten)(p), s = SWAY[i], o = leer();
  b.forEach((col, k) => { if (!col) return; const x = k % W, y = Math.floor(k / W); o[y * W + x + Math.round(s * Math.max(0, Math.min(1, (80 - y) / 40)))] = col; });
  return o;
}

module.exports = { lauf, BAHN };
if (require.main !== module) return;

const ANSICHTEN = ["vorn", "hinten"], bilder = ANSICHTEN.map(a => Array.from({ length: 8 }, (_, i) => lauf(a, i)));
const palette = new Set(["ffffff"]); for (const n of ["l0", "f0", "b0", "base"]) D.alt(n).forEach(c => c && palette.add(c));
bilder.forEach((z, j) => z.forEach((b, i) => b.forEach(c => assert(!c || palette.has(c), ANSICHTEN[j] + " " + i + ": fremde Farbe " + c))));
bilder.forEach((z, j) => assert.strictEqual(new Set(z.map(b => b.join())).size, 8, ANSICHTEN[j] + ": 8 verschiedene Bilder"));
bilder.forEach((z, j) => console.log(ANSICHTEN[j], "tiefster Pixel je Bild:", z.map(b => Math.max(...b.map((c, k) => c ? Math.floor(k / W) : 0))).join(" ")));

const Z = 3, ZB = W + 8, blatt = { w: ZB * 8 * Z, h: H * 2 * Z, d: Buffer.alloc(ZB * 8 * Z * H * 2 * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v) * blatt.w + x * Z + u) * 4); };
for (let y = 0; y < H * 2; y++) for (let x = 0; x < ZB * 8; x++) punkt(x, y, x % ZB === 0 || y % H === 0 ? "5f7f5f" : y % H === 139 ? "6f9a6f" : "7fa97f");
bilder.forEach((z, j) => z.forEach((b, i) => b.forEach((c, k) => { if (c) punkt(i * ZB + 4 + k % W, j * H + Math.floor(k / W), c); })));
schreibe(path.join(__dirname, "ninja_lauf_blatt_5.png"), blatt);

// Vorschau in Bewegung: alt (Bilder 4-7 aus grafik/ninja_lauf_*.png) gegen neu, mit laufendem Boden
require("fs").writeFileSync(path.join(__dirname, "lauf_vorschau_5.html"), `<!doctype html><meta charset="utf-8"><title>Laufen: alt gegen neu</title>
<body style="background:#243024;color:#eee;font:14px sans-serif;margin:16px">
<p>Oben vorn, unten hinten. Links alt (4 Bilder), rechts neu (8 Bilder). <label>Zeit je Bild (ms) <input id="ms" type="range" min="40" max="250" value="90"></label> <span id="msz"></span>
<label>Boden (px/s) <input id="bd" type="range" min="0" max="200" value="60"></label> <label><input id="zoom" type="checkbox"> 3-fach</label></p>
<canvas id="c" width="760" height="620"></canvas>
<script>
var Z = 3, neu = new Image(), alt = [new Image(), new Image()];
neu.src = "ninja_lauf_blatt_5.png"; alt[0].src = "../grafik/ninja_lauf_unten.png"; alt[1].src = "../grafik/ninja_lauf_oben.png";
var c = document.getElementById("c"), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
function bild(t) {
  var ms = +document.getElementById("ms").value, bd = +document.getElementById("bd").value, g = document.getElementById("zoom").checked ? 3 : 2;
  document.getElementById("msz").textContent = ms + " ms, Zyklus " + ms * 8 + " ms";
  x.fillStyle = "#7fa97f"; x.fillRect(0, 0, c.width, c.height);
  for (var j = 0; j < 2; j++) {
    var y0 = j * 300, sohle = y0 + 260;
    x.fillStyle = "#6f9a6f"; x.fillRect(0, sohle, c.width, 3);
    x.fillStyle = "#4f7a4f"; for (var k = -((t / 1000 * bd) % 40); k < c.width; k += 40) x.fillRect(k, sohle + 12, 14, 3);
    var fa = Math.floor(t / ms) % 4 + 4, fn = Math.floor(t / ms) % 8, w = 96 * g, h = 144 * g;
    if (alt[j].complete) x.drawImage(alt[j], fa * 192, 0, 192, 288, 60, sohle - 140 * g + 1, w, h);
    if (neu.complete) x.drawImage(neu, fn * ${ZB * Z} + 4 * Z, j * ${H * Z}, 96 * Z, 144 * Z, 400, sohle - 140 * g + 1, w, h);
  }
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);
</script>`);
console.log("fertig: ninja_lauf_blatt_5.png, lauf_vorschau_5.html");

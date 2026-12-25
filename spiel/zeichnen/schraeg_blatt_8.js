// Blatt 8: die zwei schrägen Ansichten (Stehbild) für den Blick über Eck. node spiel/zeichnen/schraeg_blatt_8.js
// Gebaut aus den freigegebenen Teilen von Blatt 3; links entsteht durch Spiegeln. Eingebaut ist noch nichts.
const path = require("path"), assert = require("assert");
const { schreibe } = require("./png.js");
const D = require("./design3.js");
const { W, H, leer, kopiere, hol, setze, nur, zieh, ARM, B0, BASE, schwanz, vorn, hinten, rechts, RUHE, HAUT } = D;

const TON = { "6c7ac0": "4a5690", "4a5690": "343c66", "343c66": "232846", "232846": "14152a", e8f4ff: "9ec6e8", "9ec6e8": "7688ac", ffe3c8: "f6c8a2", f6c8a2: "e6a784", e6a784: "c27a68", c27a68: "a5746c" };
const dunkel = c => TON[c] || c;
// Zeilen zwischen y0 und y1 um die Mitte mx schmaler ziehen: der Rumpf ist schräg gesehen weniger breit
function schmal(t, f, mx, y0, y1) {
  const b = leer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y >= y0 && y < y1 ? Math.floor(mx + (x + .5 - mx) / f) : x, c = hol(t, q, y);
    if (c) b[y * W + x] = c;
  }
  return b;
}
const arm = (rechtsImBild, dx, farbe, p) => { const t = leer(), s = p.arme[rechtsImBild ? 1 : 0]; kopiere(t, zieh(nur(B0, (c, x, y) => ARM(c, x, y) && (rechtsImBild ? x >= 55 : x <= 39)), 55, 82, 0, (rechtsImBild ? -1 : 2) + s[0], s[1]), dx, p.dy, farbe); return t; };
const schwingt = (punkte, p) => punkte.map(([x, y, r], i) => [x + p.schwanz[0] * i / 4, y + p.schwanz[1] * i / 4 + p.dy, r]);
// Körpermitte (Schnalle, Ausschnitt) zur Blickrichtung schieben, die Ränder bleiben stehen
function drehe(t, dx, y0, y1) {
  const b = t.slice();
  for (let y = y0; y < y1; y++) {
    const xs = []; for (let x = 0; x < W; x++) if (t[y * W + x]) xs.push(x);
    if (xs.length < 12) continue;
    const a = xs[0] + 3, z = xs[xs.length - 1] - 3;
    for (let x = a; x <= z; x++) { const c = hol(t, Math.max(a, Math.min(z, x - dx)), y); if (c) b[y * W + x] = c; }
  }
  return b;
}
// Beide Stiefel zeigen schräg zur Seite: der rechte Stiefel des Originals, für beide Füße
function beineSchraeg(lift, hinten_) {
  return b => [[D.beinL, D.stiefelL, 8], [D.beinR, D.stiefelR, -6]].forEach(([bein, st, v], i) => {
    kopiere(b, zieh(D.obenWeg(D.richte(bein, 86, 122, null, D.schaft(st, v))), 86, 122, 0, i ? -3 : 3, -lift[i]), 0, 0, hinten_ === i ? dunkel : c => c);
    kopiere(b, D.stiefelR, Math.round(D.schaft(st, v) - D.schaft(D.stiefelR, 0)) + (i ? -3 : 3), -lift[i], hinten_ === i ? dunkel : c => c);
  });
}
const ohne = (p, beine) => Object.assign({}, p, { ohneArme: true, ohneSchwanz: true, beine });

function schraegVorn(p = RUHE, beine = beineSchraeg([0, 4], 1)) { // Blick nach unten rechts: rechte Bildseite ist weiter weg
  const b = leer();
  schwanz(b, schwingt([[42, 78, 3], [31, 87, 5.5], [21, 96, 6.5], [13, 101, 4.5], [8, 94, 1.2]], p));
  kopiere(b, arm(true, -4, dunkel, p)); // ferner Arm hinter dem Rumpf
  let k = vorn(ohne(p, beine));
  k = drehe(schmal(k, .86, 49, 46, 86), 4, 50, 84);
  // Gesicht zwei Pixel weiter nach rechts gedreht, links kommt eine Haarsträhne zum Vorschein
  const gesicht = k.slice(), STRAEHNE = ["4a1a2a", "f27f3a", "dc5a30", "b8402e", "7e2a2e"];
  const [, ky] = p.kopf || [0, 0];
  for (let y = 25 + p.dy + ky; y < 39 + p.dy + ky; y++) {
    let von = 42; while (von < 60 && !HAUT.has(hol(gesicht, von, y))) von++;
    if (von > 52) continue;
    for (let x = von; x < 58; x++) if (hol(gesicht, x, y)) setze(k, x, y, x - von < 3 ? STRAEHNE[1 + x - von] : hol(gesicht, x - 3, y) || hol(gesicht, x, y));
  }
  kopiere(b, k);
  kopiere(b, arm(false, 4, c => c, p));
  return b;
}

function schraegHinten(p = RUHE, beine = beineSchraeg([4, 0], 0)) { // Blick nach oben rechts: linke Bildseite ist weiter weg
  const b = leer();
  kopiere(b, arm(false, 4, dunkel, p));
  let k = hinten(ohne(p, beine));
  k = drehe(schmal(k, .86, 47, 46, 86), -3, 50, 84);
  kopiere(b, k);
  // Wange, Ohr und Nasenspitze schauen rechts unter der Kapuze hervor
  const WANGE = ["ooo.", "ssso.", "sKsso", "ssssso", "sssso", "mssso", "mmsso", "dmso.", ".ddo."];
  const P = { o: "62344b", s: "f6c8a2", m: "e6a784", d: "c27a68", K: "14152a" };
  WANGE.forEach((z, j) => [...z].forEach((c, i) => { if (P[c]) setze(b, 56 + i, 24 + j + p.dy + (p.kopf || [0, 0])[1], P[c]); }));
  for (let y = 22 + p.dy; y < 40 + p.dy; y++) for (let x = 54; x < 57; x++) if (hol(k, x, y)) setze(b, x, y, hol(k, x, y)); // Haar liegt vor der Wange
  kopiere(b, arm(true, -2, c => c, p));
  const s = leer(); schwanz(s, schwingt([[42, 78, 3], [37, 90, 5.5], [30, 101, 6.5], [20, 106, 4.5], [13, 99, 1.2]], p));
  kopiere(b, s);
  return b;
}

module.exports = { schraegVorn, schraegHinten, dunkel };
if (require.main !== module) return;

const spiegle = t => { const b = leer(); t.forEach((c, i) => { if (c) b[Math.floor(i / W) * W + W - 1 - i % W] = c; }); return b; };
const v = vorn(), sv = schraegVorn(), r = rechts(), sh = schraegHinten(), h = hinten();
// Reihenfolge im Uhrzeigersinn: unten, unten rechts, rechts, oben rechts, oben, oben links, links, unten links
const ALLE = [v, sv, r, sh, h, spiegle(sh), spiegle(r), spiegle(sv)], NEU = [1, 3, 5, 7];
const Z = 4, ZW = 86, VON = 2, blatt = { w: ZW * 4 * Z, h: H * 2 * Z, d: Buffer.alloc(ZW * 4 * Z * H * 2 * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v_ = 0; v_ < Z; v_++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v_) * blatt.w + x * Z + u) * 4); };
ALLE.forEach((t, n) => {
  const ox = (n % 4) * ZW, oy = Math.floor(n / 4) * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < ZW; x++) punkt(ox + x, oy + y, x === 0 || y === 0 ? "5f825f" : NEU.includes(n) ? "8fbb8f" : "7fa97f");
  t.forEach((c, i) => { const x = i % W - VON; if (c && x >= 0 && x < ZW) punkt(ox + x, oy + Math.floor(i / W), c); });
});
[sv, sh].forEach(t => assert(Math.abs(Math.max(...t.map((c, i) => c === "120a18" ? Math.floor(i / W) : 0)) - 139) <= 1, "Sohle nicht am Boden"));
schreibe(path.join(__dirname, "ninja_schraeg_blatt_8.png"), blatt);
console.log("fertig: spiel/zeichnen/ninja_schraeg_blatt_8.png");

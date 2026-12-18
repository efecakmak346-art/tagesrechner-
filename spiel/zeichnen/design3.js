// Design-Blatt 3: Original-Fell, kräftigeres Profil, abgesetztes hinteres Bein, Strähnen. Aufruf: node spiel/zeichnen/design3.js
// Blatt von links: Original (unverändert) | vorn neu | hinten | rechts. Enthält auch die Prüfung.
const path = require("path"), assert = require("assert");
const { lies, schreibe } = require("./png.js");
const ALT = path.join(__dirname, "../../grafik");
const W = 96, H = 144;

const hex = s => new Set(s.split(" "));
const HAUT = hex("62344b 8f4f55 8e5659 a5746c c27a68 e6a784 f6c8a2 ffe3c8");
const BINDE = hex("4a4e6f 7688ac 9ec6e8 e8f4ff");
const ROT = hex("4a1426 7e1f2c 852237 b52a33 dc4a3f f27a5a 611b32 3c1431");
const GOLD = hex("6a3f24 a8672a d89a32 f6c85a fff0a8");
const HAAR = hex("4a1a2a 7e2a2e 873134 612234 b8402e dc5a30 f27f3a ffb560 3c1733");
const FELL = hex("4a1830 7e2438 b03a3e d4553f ee7447 ffa66a 611e3a 822d3e 3c1636");

// ---------- Werkzeug ----------
const leer = () => Array(W * H).fill(null);
const setze = (b, x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) b[y * W + x] = c; };
const hol = (b, x, y) => x >= 0 && y >= 0 && x < W && y < H ? b[y * W + x] : null;
const nur = (b, test) => b.map((c, i) => c && test(c, i % W, Math.floor(i / W)) ? c : null);
function kopiere(ziel, quelle, dx = 0, dy = 0, farbe = c => c) {
  quelle.forEach((c, i) => { if (c) setze(ziel, i % W + dx, Math.floor(i / W) + dy, farbe(c)); });
}
const inVieleck = (p, x, y) => {
  let innen = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i], [bx, by] = p[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) innen = !innen;
  }
  return innen;
};
// Fläche mit 1-px-Kontur; flecken = [Farbe, Vieleck] wie handgesetzte Licht- und Schattenflächen.
function flaeche(b, punkte, grund, kontur, flecken = []) {
  const drin = (x, y) => inVieleck(punkte, x + 0.5, y + 0.5);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!drin(x, y)) continue;
    if (!drin(x - 1, y) || !drin(x + 1, y) || !drin(x, y - 1) || !drin(x, y + 1)) { if (kontur) { setze(b, x, y, kontur); continue; } }
    let c = grund;
    for (const [f, p] of flecken) if (inVieleck(p, x + 0.5, y + 0.5)) c = f;
    setze(b, x, y, c);
  }
}

// ---------- Original ----------
function alt(name) {
  const p = lies(path.join(ALT, "held_ninja_" + name + ".png")), b = leer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * 2 * p.w + x * 2) * 4;
    if (p.d[i + 3] > 127) b[y * W + x] = p.d.toString("hex", i, i + 3);
  }
  return b;
}
const L0 = alt("l0"), F0 = alt("f0"), B0 = alt("b0"), BASE = alt("base");
const BEINE = nur(L0, (c, x, y) => !FELL.has(c) && !(x < 26 && y < 112));
const KOPF = nur(BASE, (c, x, y) => y < 52);

// ---------- Fuchsschwanz: schlank wie ein Katzenschwanz, 4 Töne ----------
const SCHWANZ = {
  vorn: [[41, 78, 3], [32, 90, 5.5], [24, 102, 6.5], [15, 109, 4.5], [8, 104, 1.2]],
  hinten: [[47, 77, 3], [49, 89, 5.5], [54, 101, 6.5], [62, 108, 4.5], [70, 103, 1.2]],
  rechts: [[43, 78, 3], [34, 90, 5.5], [26, 102, 6.5], [17, 109, 4.5], [10, 104, 1.2]]
};
function fell(x, laengs) { // Ausschnitt des Original-Schwanzes, 1:1; hin und zurück, damit keine Naht entsteht
  const p = Math.round(laengs) % 76, y = 90 + (p < 38 ? p : 75 - p);
  for (let k = 0; k < 12; k++) { const c = hol(L0, Math.round(x) + k, y); if (c && FELL.has(c)) return c; }
  return "b03a3e";
}
function schwanz(b, punkte) { // [x, y, radius] von der Wurzel zur Spitze, als glatter Bogen
  const fein = [];
  for (let i = 0; i < punkte.length - 1; i++) for (let t = 0; t < 1; t += 0.1) { // Catmull-Rom
    const p = k => punkte[Math.max(0, Math.min(punkte.length - 1, k))];
    fein.push([0, 1, 2].map(j => 0.5 * (2 * p(i)[j] + (p(i + 1)[j] - p(i - 1)[j]) * t +
      (2 * p(i - 1)[j] - 5 * p(i)[j] + 4 * p(i + 1)[j] - p(i + 2)[j]) * t * t + (3 * p(i)[j] - p(i - 1)[j] - 3 * p(i + 1)[j] + p(i + 2)[j]) * t * t * t)));
  }
  fein.push(punkte[punkte.length - 1]);
  const lang = [0];
  for (let i = 1; i < fein.length; i++) lang[i] = lang[i - 1] + Math.hypot(fein[i][0] - fein[i - 1][0], fein[i][1] - fein[i - 1][1]);
  const nah = (x, y) => {
    let best = { tief: 1e9 };
    fein.forEach(([px, py, r], i) => {
      const u = x - px, v = y - py, tief = Math.hypot(u, v) - r - ((x + y * 2) % 7 < 2 ? 0.8 : 0); // Büschelrand wie im Original
      if (tief < best.tief) best = { tief, u, v, r, i };
    });
    return best;
  };
  const drin = (x, y) => nah(x, y).tief <= 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!drin(x, y)) continue;
    if (!drin(x - 1, y) || !drin(x + 1, y) || !drin(x, y - 1) || !drin(x, y + 1)) { setze(b, x, y, "4a1830"); continue; }
    const { u, v, i } = nah(x, y);
    const a = fein[Math.max(0, i - 1)], z = fein[Math.min(fein.length - 1, i + 1)], n = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1;
    let quer = (-(z[1] - a[1]) * u + (z[0] - a[0]) * v) / n;       // Abstand quer zur Schwanzmitte
    if (-(z[1] - a[1]) * -1 + (z[0] - a[0]) * -1 > 0) quer = -quer; // negativ = Lichtseite oben links, wie links im Original
    setze(b, x, y, fell(7.5 + quer * 1.1, lang[i] + Math.hypot(u, v) * 0));
  }
}

// ---------- Glieder gerade richten: jede Zeile so verschieben, dass die Mitte auf einer Linie liegt ----------
// Die Original-Pixel (Farben, Schattierung) bleiben, nur die O-Form verschwindet.
function richte(teil, vonY, bisY, vonX, bisX, profil) {
  const b = leer(), zeilen = [];
  for (let y = 0; y < H; y++) {
    const xs = []; for (let x = 0; x < W; x++) if (teil[y * W + x]) xs.push(x);
    if (xs.length) zeilen[y] = { a: xs[0], z: xs[xs.length - 1], m: (xs[0] + xs[xs.length - 1]) / 2, b: xs[xs.length - 1] - xs[0] + 1 };
  }
  const glatt = (y, k) => { const v = zeilen.slice(Math.max(0, y - 4), y + 5).filter(Boolean).map(r => r[k]); return v.reduce((p, q) => p + q, 0) / v.length; };
  const start = vonX === null ? glatt(vonY, "m") : vonX;
  zeilen.forEach((r, y) => {
    const t = Math.max(0, Math.min(1, (y - vonY) / (bisY - vonY)));
    const knie = y >= 102 && y <= 106 && bisY > 100 ? 1 : 0; // kleine Kniekontur
    const ziel = y < vonY && vonX === null ? glatt(y, "m") : start + (bisX - start) * t + (profil ? knie : 0);
    const breit = Math.round(glatt(y, "b")) + (profil ? 0 : 2 * knie), links = Math.round(ziel - (breit - 1) / 2);
    for (let i = 0; i < breit; i++) {
      let q = r.a + Math.round(i * (r.b - 1) / (breit - 1 || 1)), c = teil[y * W + q];
      for (let k = 1; !c && k < 6; k++) c = teil[y * W + q - k] || teil[y * W + q + k];
      if (i === 0 || i === breit - 1) c = "14152a";                 // saubere Kontur
      else if (c === "14152a" && (i === 1 || i === breit - 2)) c = "232846";
      setze(b, links + i, y, c);
    }
  });
  return b;
}
const beinL = nur(BEINE, (c, x) => x < 49), beinR = nur(BEINE, (c, x) => x >= 49);
const stiefelL = nur(F0, (c, x) => x < 48), stiefelR = nur(F0, (c, x) => x >= 48);
// Vorn und hinten: Füße etwa schulterbreit, Beine fast senkrecht.
const obenWeg = t => nur(t, (c, x, y) => y < 123);
const schaft = (t, dx) => { const xs = []; t.forEach((c, i) => { const y = Math.floor(i / W); if (c && y >= 121 && y <= 124) xs.push(i % W + dx); }); return (Math.min(...xs) + Math.max(...xs)) / 2; };
// Gerade Stiefel (Wunsch des Nutzers, Laufblatt 6): Schaft und Band wie im Original, Fuß symmetrisch statt nach außen gedreht.
// GERADE = false bringt die alten, leicht schrägen Stiefel zurück. Das Ergebnis ist schon um den Fußabstand verschoben (links +8, rechts -6).
const GERADE = true, STIEFEL_TON = { 1: "6c7ac0", 2: "4a5690", 3: "343c66", 4: "232846", 5: "14152a" }, stiefelCache = {};
function stiefelGerade(k, hinten) {
  const key = k + (hinten ? "h" : "v");
  if (stiefelCache[key]) return stiefelCache[key];
  const st = k ? stiefelR : stiefelL, vers = k ? -6 : 8, b = leer();
  if (!GERADE) { kopiere(b, st, vers, 0); return stiefelCache[key] = { sprite: b, cx: 48 + (k ? 8 : -8) }; }
  kopiere(b, nur(st, (c, x, y) => y <= 131), vers, 0);
  const xs = []; for (let x = 0; x < W; x++) if (b[130 * W + x]) xs.push(x);
  const s0 = xs[0], s1 = xs[xs.length - 1], cx = (s0 + s1) / 2, e = hinten ? 1 : 2; // Fuß vorn je Seite 2 px breiter als der Schaft, hinten 1 px
  const ton = (r, t) => {
    const l = { 132: [.4, .7, 9], 133: [.3, .6, .85], 134: [.2, .5, .8], 135: [.3, .6, .8], 136: [.2, .5, 9] }[r], n = r <= 134 ? 1 : r === 135 ? 2 : 3;
    return STIEFEL_TON[Math.min(5, (t < l[0] ? n : t < l[1] ? n + 1 : t < l[2] ? n + 2 : n + 3) + (hinten ? 1 : 0))];
  };
  for (let r = 132; r <= 139; r++) {
    const m = r === 132 || r === 139 ? e - 1 : e, l = s0 - m, rr = s1 + m;
    for (let x = l; x <= rr; x++) { const innen = x > l && x < rr && r < 139; b[r * W + x] = !innen ? "120a18" : r >= 137 ? STIEFEL_TON[5] : ton(r, (x - l - 1) / Math.max(1, rr - l - 2)); }
  }
  if (!hinten) { const m = Math.round(cx); b[133 * W + m - 1] = b[133 * W + m] = b[133 * W + m + 1] = STIEFEL_TON[1]; b[134 * W + m] = STIEFEL_TON[2]; } // Kappe an der Stiefelspitze
  return stiefelCache[key] = { sprite: b, cx };
}
function beineGerade(b, dy = 0, lift = [0, 0], knie = [0, 0], spreiz = [0, 0], hinten = false) {
  kopiere(b, zieh(obenWeg(richte(beinL, 86, 122, null, schaft(stiefelL, 8))), 86, 122, dy, spreiz[0], -lift[0], knie[0]));
  kopiere(b, zieh(obenWeg(richte(beinR, 86, 122, null, schaft(stiefelR, -6))), 86, 122, dy, spreiz[1], -lift[1], knie[1]));
  kopiere(b, stiefelGerade(0, hinten).sprite, spreiz[0], -lift[0]); kopiere(b, stiefelGerade(1, hinten).sprite, spreiz[1], -lift[1]);
}

// ---------- Halstuch als Kragen ----------
function kragen(b, x0, x1) {
  flaeche(b, [[x0, 41], [x0 + 3, 39], [48, 41], [x1 - 3, 39], [x1, 41], [x1, 45], [48, 49], [x0, 45]], "b52a33", "4a1426", [
    ["dc4a3f", [[x0, 39], [50, 40], [46, 44], [x0, 44]]], ["f27a5a", [[x0 + 2, 40], [x0 + 8, 41], [x0 + 3, 43]]], ["7e1f2c", [[x0, 45], [48, 45], [x1, 42], [x1, 49], [x0, 49]]]]);
}

// ---------- Posen: ohne Angabe entsteht genau das freigegebene Stehbild ----------
// Glied verformen: oberhalb y0 wandert es mit dem Körper (dy), das Ende bei y1 um (ex, ey), knie beugt die Mitte.
function zieh(t, y0, y1, dy, ex, ey, knie = 0) {
  const b = leer(), oben = y0 + dy, unten = y1 + ey;
  for (let y = 0; y < H; y++) {
    const q = y <= oben ? y - dy : y >= unten ? y - ey : Math.round(y0 + (y - oben) * (y1 - y0) / (unten - oben));
    const a = Math.max(0, Math.min(1, (q - y0) / (y1 - y0))), dx = Math.round(ex * a + knie * Math.sin(Math.PI * a));
    for (let x = 0; x < W; x++) { const c = hol(t, x - dx, q); if (c) b[y * W + x] = c; }
  }
  return b;
}
// Loses Ende wellen: Spalten links vom Anker heben/senken sich; bei phase 0 und hoch 0 unverändert.
function welle(t, anker, w) {
  const b = leer();
  t.forEach((c, i) => {
    if (!c) return;
    const x = i % W, d = anker - x, dy = Math.round((Math.sin(d * 0.22 - w.phase) - Math.sin(d * 0.22)) * w.amp * Math.min(1, d / 10) - w.hoch * Math.max(0, d) / 8);
    setze(b, x, Math.floor(i / W) + dy, c);
  });
  return b;
}
const schwingt = (p, [sx, sy], dy = 0) => p.map(([x, y, r], i) => [x + sx * i / 4, y + sy * i / 4 + dy * (1 - i / 4), r]);
const armHaut = (c, x, y) => (HAUT.has(c) || BINDE.has(c)) && y >= 52 && y < 85 && (x <= 39 || x >= 55);
const KONTUR = hex("14152a 1f1533 262143 2b2344 312e58 4a4e6f 4a1426 3c1431 120a18");
const ARM = (c, x, y) => armHaut(c, x, y) || (KONTUR.has(c) && y >= 56 && y < 86 && (x <= 36 || x >= 58) &&
  [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const n = hol(B0, x + u, y + v); return n && armHaut(n, x + u, y + v); }));
const RUHE = { dy: 0, schwanz: [0, 0], wehen: { amp: 0, phase: 0, hoch: 0 }, haar: [0, 0], lift: [0, 0], arme: [[0, 0], [0, 0]] };

// ---------- Vorn: Original ohne Dolche, kurzer Hals, kleiner Schwanz ----------
function vorn(p = RUHE) {
  const b = leer(), o = leer(), tuch = (c, x, y) => ROT.has(c) && x < 35 && y < 63;
  if (!p.ohneSchwanz) schwanz(b, schwingt(SCHWANZ.vorn, p.schwanz, p.dy));
  if (!p.ohneBeine) (p.beine || beineGerade)(b, p.dy, p.lift, p.knie, p.spreiz, false);
  if (!p.ohneEnden) kopiere(o, welle(nur(B0, tuch), 35, p.wehen));
  kopiere(o, nur(B0, (c, x, y) => !tuch(c, x, y) && !ARM(c, x, y)));
  if (!p.ohneArme) [x => x <= 39, x => x >= 55].forEach((seite, i) => kopiere(o, zieh(nur(B0, (c, x, y) => ARM(c, x, y) && seite(x)), 55, 82, 0, p.arme[i][0], p.arme[i][1])));
  const [kx, ky] = p.kopf || [0, 0];
  if (p.haube) { // Kopf tief: Kapuze rutscht über die Stirn, das Gesicht bleibt in Form
    kopiere(o, nur(KOPF, (c, x, y) => y >= 23 && (y < 41 || HAAR.has(c))), kx, ky);
    kopiere(o, nur(KOPF, (c, x, y) => y < 25), kx, ky + p.haube);
  } else kopiere(o, nur(KOPF, (c, x, y) => y < 41 || HAAR.has(c)), kx, ky); // langer Hals weg, Haarsträhnen bleiben
  const tuchLage = leer(); kragen(tuchLage, 39, 56);
  kopiere(o, tuchLage, 0, p.kragenDy || 0); // Halstuch sinkt mit dem Kopf, so verdeckt es nie das Gesicht
  kopiere(o, nur(KOPF, (c, x, y) => y >= 38 && HAAR.has(c) && (x < 43 || x > 54)), kx, ky);
  kopiere(b, o, 0, p.dy);
  return b;
}

// ---------- Hinten ----------
function hinten(p = RUHE) {
  const boden = leer(), b = leer();
  if (!p.ohneBeine) (p.beine || beineGerade)(boden, p.dy, p.lift, p.knie, p.spreiz, true);
  if (!p.ohneArme) [x => x <= 39, x => x >= 55].forEach((seite, i) => kopiere(b, zieh(nur(B0, (c, x, y) => ARM(c, x, y) && seite(x) && !(y < 72 && (ROT.has(c) || GOLD.has(c)))), 55, 82, 0, p.arme[i][0], p.arme[i][1])));
  // Arme, Gürtel und Tasche vom Original; Brust, Tuchenden und Schnalle entfallen
  kopiere(b, nur(B0, (c, x, y) => (y >= 73 || x <= 38 || x >= 55) && !ARM(c, x, y) && !(p.ohneArme && y < 73 && (HAUT.has(c) || BINDE.has(c) || KONTUR.has(c))) && !(y < 72 && (ROT.has(c) || GOLD.has(c))) && !(x < 26)),
    0, 0, c => c);
  b.forEach((c, i) => { const y = Math.floor(i / W); if (c && GOLD.has(c) && y > 72 && y < 81) b[i] = "b52a33"; });
  // Weste von hinten
  flaeche(b, [[37, 43], [56, 43], [58, 50], [54, 62], [55, 75], [38, 75], [40, 62], [35, 50]], "343c66", "14152a", [
    ["4a5690", [[36, 45], [47, 44], [44, 56], [42, 66], [39, 52]]], ["6c7ac0", [[38, 46], [43, 45], [39, 52]]],
    ["232846", [[52, 46], [58, 48], [54, 62], [55, 75], [49, 75], [50, 60]]], ["4a5690", [[41, 64], [45, 58], [44, 72], [41, 73]]],
    ["232846", [[47, 52], [49, 52], [48, 74], [47, 74]]]]);
  // Schwanz hängt mittig, Spitze leicht nach rechts
  const hinterteil = leer();
  schwanz(hinterteil, schwingt(SCHWANZ.hinten, p.schwanz));
  // Nacken
  flaeche(b, [[44, 35], [52, 35], [54, 45], [42, 45]], "c27a68", "62344b", [["e6a784", [[44, 35], [48, 35], [46, 44], [43, 44]]]]);
  // Haar unter der Kapuze (dunkler als die Kapuze), Nacken nur in den letzten Zeilen
  flaeche(b, [[38, 22], [60, 22], [59, 34], [54, 37], [48, 35], [42, 37], [38, 33]], "873134", "4a1a2a");
  const straehne = (p, f, licht) => flaeche(b, p, f, "4a1a2a", [[licht, [p[0], [(p[0][0] + p[1][0]) / 2, p[0][1]], p[2]]]]);
  straehne([[37, 21], [45, 21], [43, 34], [39, 41], [39, 33]], "7e2a2e", "b8402e");
  straehne([[43, 21], [51, 21], [50, 31], [46, 37], [44, 30]], "b8402e", "dc5a30");
  straehne([[49, 21], [56, 21], [56, 32], [53, 39], [50, 30]], "7e2a2e", "b8402e");
  straehne([[54, 21], [61, 21], [59, 33], [56, 42], [54, 30]], "612234", "873134");
  kopiere(b, nur(KOPF, (c, x, y) => y >= 22 && HAAR.has(c) && (x <= 40 || x >= 58))); // Seitensträhnen wie vorn
  // Kapuze mit Ohren: Umriss vom Original, ohne Gesicht
  const haube = leer();
  kopiere(haube, nur(KOPF, (c, x, y) => y < 23));
  const drin = (x, y) => y < 23 && hol(haube, x, y) != null;
  for (let y = 0; y < 23; y++) for (let x = 0; x < W; x++) {
    if (!drin(x, y)) continue;
    const r = Math.hypot(x - 44, (y - 13) * 1.3); // Abstand vom Glanzpunkt oben links
    let c = r < 4 ? "ffb560" : r < 9 ? "f27f3a" : r < 15 ? "dc5a30" : r < 19 ? "b8402e" : "873134";
    const faser = (x + Math.floor(Math.abs(x - 48) * y / 40)) % 4; // Haarfasern laufen vom Scheitel nach außen
    if (y > 11 && faser === 0) c = { ffb560: "f27f3a", f27f3a: "dc5a30", dc5a30: "b8402e", b8402e: "873134", "873134": "7e2a2e" }[c];
    if (y < 11 && x >= 39 && x <= 42) c = "7e2a2e"; // Ohrrückseiten
    if (y < 11 && x >= 55 && x <= 58) c = "7e2a2e";
    if (!drin(x - 1, y) || !drin(x + 1, y) || !drin(x, y - 1) || y === 22) c = "4a1a2a";
    setze(b, x, y, c);
  }
  // Halstuch mit Knoten und zwei Enden
  kragen(b, 40, 56);
  const wx = Math.round(p.wehen.phase ? Math.sin(p.wehen.phase) * p.wehen.amp : 0);
  flaeche(b, [[45, 46], [49, 46], [46 + wx, 61], [42 + wx, 64], [43 + wx, 55]], "b52a33", "4a1426", [["dc4a3f", [[45, 46], [48, 46], [44, 58]]]]);
  flaeche(b, [[47, 46], [52, 46], [53 + wx, 56], [56 + wx, 61], [51 + wx, 62], [49, 54]], "7e1f2c", "4a1426", [["b52a33", [[47, 46], [50, 46], [52, 57]]]]);
  flaeche(b, [[44, 43], [52, 43], [52, 49], [44, 49]], "dc4a3f", "4a1426", [["f27a5a", [[44, 43], [48, 43], [44, 47]]]]);
  kopiere(boden, b, 0, p.dy);
  if (!p.ohneSchwanz) kopiere(boden, hinterteil, 0, p.dy);
  return boden;
}

// Kopf in den Nacken: ganze Spalten verschieben (vorn hoch, hinten runter). Oberkörper neigen: ganze Zeilen verschieben.
function nicke(t, n) { const b = leer(); t.forEach((c, i) => { if (c) setze(b, i % W, Math.floor(i / W) - Math.round((i % W - 50) * n), c); }); return b; }
function scher(t, n) { const b = leer(); t.forEach((c, i) => { const y = Math.floor(i / W); if (c) setze(b, i % W + Math.round(n * Math.max(0, Math.min(1.2, (80 - y) / 40))), y, c); }); return b; }

// ---------- Rechts (echtes Profil) ----------
const HINTEN_TON = { "6c7ac0": "4a5690", "4a5690": "343c66", "343c66": "232846", "232846": "14152a", e8f4ff: "9ec6e8", "9ec6e8": "7688ac", b52a33: "7e1f2c", dc4a3f: "b52a33" };
const dunkel = c => HINTEN_TON[c] || c;
const BEIN_HINTEN = { "6c7ac0": "343c66", "4a5690": "2b2344", "343c66": "232846", "232846": "14152a", "262143": "14152a", "312e58": "1f1533",
  e8f4ff: "7688ac", "9ec6e8": "4a4e6f", b52a33: "611b32", dc4a3f: "7e1f2c", f27a5a: "7e1f2c" };
const fern = c => BEIN_HINTEN[c] || c;
// Gesicht Pixel für Pixel, x ab 44, y ab 22. Auge, Braue und Mund wie von vorn, Nase nur 1 Pixel.
const GESICHT = [
  "HHHHHHHHHHHHHo", "HHHHHslllllsso", "HHHHmsssssssso", "HHHmsssssbbbbo", "HHHmssssssssso", "HHmoosssKKKKKo",
  "HHomdossssWeso", "HHomdosssseeso", "HHomsossssDEso", "HHHooossssssdso", "HHHHmsssssssso", "HHHHmsssssqqso",
  "HHHhmsssssssso", "HHhhhmssssssmo", "Hhhh.dmmsssmo", "hh....Dddmmmo", ".......DddDo"];
const PIXEL = { W: "e8f4ff", q: "7e1f2c", H: "b8402e", h: "7e2a2e", o: "62344b", s: "f6c8a2", l: "ffe3c8", m: "e6a784", d: "c27a68", D: "8f4f55", K: "14152a", w: "ffffff", e: "4a5690", E: "343c66", b: "7e2a2e" };
// Eine Strähne: unter der Haube 5 px breit, läuft spitz aus; Licht links, dunkler Rand rechts.
function straehnen(b, p, wind = [0, 0]) {
  p = p.map((q, i) => [q[0] + wind[0] * [0, 0, 0.6, 1][i], q[1] + wind[1] * [0, 0, 0.6, 1][i]]);
  const punkt = t => [0, 1].map(j => (1 - t) ** 3 * p[0][j] + 3 * (1 - t) ** 2 * t * p[1][j] + 3 * (1 - t) * t * t * p[2][j] + t ** 3 * p[3][j]);
  const reihen = {};
  for (let t = 0; t <= 1; t += 0.01) { const [x, y] = punkt(t); reihen[Math.round(y)] = [Math.round(x), t]; }
  for (const [y, [x, t]] of Object.entries(reihen)) {
    const breit = t > 0.93 ? 1 : t > 0.78 ? 3 : 5, links = x - (breit >> 1);
    const toene = breit === 5 ? ["4a1a2a", "f27f3a", "dc5a30", "b8402e", "4a1a2a"] : breit === 3 ? ["4a1a2a", "dc5a30", "4a1a2a"] : ["7e2a2e"];
    toene.forEach((c, i) => setze(b, links + i, +y, c === "f27f3a" && t > 0.2 && t < 0.45 ? "ffb560" : c));
  }
}
const SEITE_RUHE = { dy: 0, schwanz: [0, 0], wehen: { amp: 0, phase: 0, hoch: 0 }, haar: [0, 0],
  nah: { dx: 0, lift: 0, knie: 0 }, fern: { dx: 0, lift: 0, knie: 0 }, arm: 0, fernArm: null };
function rechts(p = SEITE_RUHE) {
  const b = leer(), o = leer();
  if (!p.ohneSchwanz) schwanz(b, schwingt(SCHWANZ.rechts, p.schwanz, p.dy));
  const armBild = richte(nur(B0, (c, x, y) => (HAUT.has(c) || BINDE.has(c)) && x >= 55 && y >= 46 && y < 85), 50, 82, 46, 38);
  if (p.fernArm !== null && !p.ohneArme) kopiere(b, zieh(armBild, 50, 82, 0, p.fernArm, 0), 4, p.dy - 1, dunkel);
  const bein = (dxStiefel) => obenWeg(richte(beinR, 86, 122, null, schaft(stiefelR, dxStiefel), true));
  const f = p.fern, n = p.nah;
  if (!p.ohneBeine) {
  kopiere(b, zieh(bein(-23), 86, 122, p.dy, f.dx, -f.lift, f.knie), 0, -3, fern); kopiere(b, stiefelR, -23 + f.dx, -2 - f.lift, fern);
  kopiere(b, zieh(bein(-7), 86, 122, p.dy, n.dx, -n.lift, n.knie));
  // Becken
  flaeche(o, [[42, 76], [55, 76], [57, 86], [53, 91], [44, 90], [41, 84]], "232846", "14152a", [["343c66", [[44, 78], [52, 78], [48, 88]]]]);
  kopiere(b, o, 0, p.dy);
  kopiere(b, stiefelR, -7 + n.dx, -n.lift);
  }
  o.fill(null);
  // Rumpf: Tiefe etwa halbe Schulterbreite, eine Seite der Weste
  flaeche(o, [[42, 44], [53, 43], [58, 49], [59, 58], [55, 68], [56, 74], [41, 74], [43, 64], [39, 54]], "343c66", "14152a", [
    ["4a5690", [[41, 47], [50, 45], [55, 52], [51, 62], [50, 73], [45, 73], [46, 60], [42, 54]]], ["6c7ac0", [[50, 47], [55, 50], [52, 58], [50, 54]]],
    ["6c7ac0", [[41, 50], [45, 46], [43, 55]]], ["232846", [[55, 58], [59, 57], [55, 68], [56, 74], [51, 74], [52, 64]]]]);
  // Gürtel mit Schnalle vorn, Tasche am Oberschenkel
  flaeche(o, [[41, 74], [57, 74], [57, 80], [41, 80]], "b52a33", "4a1426", [["dc4a3f", [[41, 74], [57, 74], [57, 77], [41, 77]]]]);
  flaeche(o, [[54, 74], [59, 74], [59, 80], [54, 80]], "f6c85a", "6a3f24");
  kopiere(o, nur(B0, (c, x, y) => x >= 49 && x <= 60 && y >= 80 && y <= 90 && !HAUT.has(c) && !BINDE.has(c)), -6, 7); // Tasche
  // Hals
  flaeche(o, [[45, 35], [54, 35], [55, 46], [44, 46]], "c27a68", "62344b", [["e6a784", [[48, 37], [53, 37], [52, 44], [48, 44]]]]);
  const k = leer();
  // Kapuze und Ohren: dieselben Pixel wie vorn
  const ohr = nur(KOPF, (c, x, y) => x >= 51 && y < 16);
  kopiere(k, ohr, -10, 1, c => ({ ffe3c8: "f27f3a", f6c8a2: "dc5a30", e6a784: "b8402e", ffb560: "dc5a30", f27f3a: "b8402e", dc5a30: "873134", b8402e: "7e2a2e" })[c] || c); // fernes Ohr dahinter, dunkler
  flaeche(k, [[38, 23], [39, 15], [44, 11], [53, 11], [57, 15], [58, 23]], "dc5a30", "4a1a2a");
  kopiere(k, nur(KOPF, (c, x, y) => y >= 13 && y < 23 && x <= 56));
  kopiere(k, ohr, -4, 0);
  GESICHT.forEach((zeile, j) => [...zeile].forEach((z, i) => { if (z !== ".") setze(k, 44 + i, 22 + j, PIXEL[z]); }));
  // Halstuch-Ende zuerst, damit die Strähnen darüber liegen
  if (!p.ohneEnden) kopiere(k, welle(nur(B0, (c, x, y) => x < 35 && y < 63 && ROT.has(c)), 35, p.wehen), 11, 0);
  // Haar: einzelne Strähnen wie vorn, hinter Ohr und Schulter, mit Lücken und Spitzen
  flaeche(k, [[37, 19], [47, 18], [47, 40], [43, 47], [41, 41], [36, 46], [35, 40], [29, 43], [32, 33], [33, 27]], "b8402e", "4a1a2a", [["dc5a30", [[38, 20], [46, 20], [39, 34], [33, 38]]]]);
  straehnen(k, [[41, 20], [36, 30], [31, 38], [25, 42]], p.haar);
  straehnen(k, [[43, 20], [39, 32], [36, 43], [30, 51]], p.haar);
  straehnen(k, [[45, 21], [43, 33], [43, 43], [39, 55]], p.haar);
  straehnen(k, [[47, 21], [46, 27], [45, 38], [47, 50]], p.haar);
  flaeche(k, [[38, 19], [47, 18], [47, 24], [43, 28], [38, 27]], "dc5a30", null, [["f27f3a", [[39, 19], [45, 19], [40, 25]]]]); // Ansatz unter der Kapuze
  if (p.nurKopf) return nicke(k, p.nick || 0);
  if (!p.ohneKopf) kopiere(o, nicke(k, p.nick || 0), ...(p.kopf || [0, 0]));
  kragen(o, 42, 57);
  // vorderer Arm: Original, gerade hängend; der hintere ist nur beim Laufen zu sehen
  if (!p.ohneArme) kopiere(o, zieh(armBild, 50, 82, 0, p.arm, 0));
  kopiere(b, scher(o, p.neig || 0), 0, p.dy);
  return b;
}

// ---------- Original als Vergleich ----------
function original() {
  const b = leer();
  for (const t of [L0, F0, B0, BASE]) kopiere(b, t);
  return b;
}

module.exports = { stiefelGerade, richte, zieh, beinL, beinR, stiefelL, stiefelR, schaft, obenWeg, ARM, B0, schwanz, W, H, leer, alt, nur, kopiere, setze, hol, HAUT, BINDE, BASE, vorn, hinten, rechts, RUHE, SEITE_RUHE, HINTEN_TON };
if (require.main !== module) return;

// ---------- Prüfen ----------
const bilder = { original: original(), vorn: vorn(), hinten: hinten(), rechts: rechts() };
const palette = new Set();
for (const t of [L0, F0, B0, BASE]) t.forEach(c => c && palette.add(c));
palette.add("ffffff");
const masse = b => {
  const reihen = test => b.map((c, i) => c && test(c) ? Math.floor(i / W) : null).filter(y => y !== null);
  return { ohren: Math.min(...reihen(() => true)), sohle: Math.max(...reihen(c => c === "120a18")) };
};
const messe = b => {
  const punkte = b.map((c, i) => c && { c, x: i % W, y: Math.floor(i / W) }).filter(Boolean);
  const min = a => Math.min(...a), max = a => Math.max(...a);
  const breite = (y, frei) => { const xs = punkte.filter(p => p.y === y && !frei.has(p.c)).map(p => p.x); return max(xs) - min(xs) + 1; };
  const lauf = y => { let l = 48, r = 48; while (hol(b, l - 1, y)) l--; while (hol(b, r + 1, y)) r++; return r - l + 1; };
  const tuch = min(punkte.filter(p => ROT.has(p.c) && p.x >= 44 && p.x <= 52 && p.y > 34 && p.y < 60).map(p => p.y));
  return {
    kopfbreite: lauf(20), augen: min(punkte.filter(p => p.c === "4a5690" && p.y > 25 && p.y < 34 && p.x > 44 && p.x < 58).map(p => p.y)), schulterHoehe: min(punkte.filter(p => (HAUT.has(p.c) || p.c === "4a5690") && p.y > 43 && p.x >= 40 && p.x <= 60).map(p => p.y)), schultern: breite(55, new Set([...ROT, ...FELL])), tuchOben: tuch,
    guertel: min(punkte.filter(p => (p.c === "b52a33" || p.c === "dc4a3f") && p.x >= 42 && p.x <= 54 && p.y > 68 && p.y < 86).map(p => p.y)),
    faust: max(punkte.filter(p => HAUT.has(p.c) && p.y < 100).map(p => p.y)),
    stiefelOben: min(punkte.filter(p => p.c === "120a18" && p.y > 100).map(p => p.y))
  };
};
const tabelle = Object.fromEntries(Object.entries(bilder).map(([n, b]) => [n, messe(b)]));
console.table(tabelle);
const abweichung = [];
for (const [n, m] of Object.entries(tabelle)) for (const k of Object.keys(m)) {
  if (n === "original" || (n === "rechts" && (k === "schultern" || k === "kopfbreite")) || (n === "hinten" && (k === "augen" || k === "schulterHoehe"))) continue;
  const soll = tabelle[k === "tuchOben" ? "vorn" : "original"][k];
  if (Math.abs(m[k] - soll) > 2) abweichung.push(n + "." + k + " " + m[k] + " statt " + soll);
}
console.log("Abweichungen über 2 px:", abweichung.join("; ") || "keine");

for (const [name, b] of Object.entries(bilder)) {
  b.forEach(c => c && assert(palette.has(c), name + ": fremde Farbe " + c));
  assert.deepStrictEqual(masse(b), masse(bilder.original), name + ": Höhe weicht ab");
  console.log(name, JSON.stringify(masse(b)));
}

// ---------- Beine und Schwanz messen ----------
const spanne = (t, y) => { const xs = []; for (let x = 0; x < W; x++) if (t[y * W + x]) xs.push(x); return xs.length ? [xs[0], xs[xs.length - 1]] : null; };
const beinL2 = richte(beinL, 86, 122, null, schaft(stiefelL, 8)), beinR2 = richte(beinR, 86, 122, null, schaft(stiefelR, -6));
const krumm = t => { const a = spanne(t, 90), z = spanne(t, 119), m = p => (p[0] + p[1]) / 2; let max = 0;
  for (let y = 90; y <= 119; y++) if (y < 101 || y > 107) max = Math.max(max, Math.abs(m(spanne(t, y)) - (m(a) + (m(z) - m(a)) * (y - 90) / 29)));
  return max; };
let spalt = 99; for (let y = 96; y < 121; y++) spalt = Math.min(spalt, spanne(beinR2, y)[0] - spanne(beinL2, y)[1] - 1);
const fuesse = leer(); kopiere(fuesse, stiefelL, 8, 0); kopiere(fuesse, stiefelR, -6, 0);
const fx = fuesse.map((c, i) => c ? i % W : null).filter(v => v !== null);
const oberschenkel = spanne(beinL2, 92)[1] - spanne(beinL2, 92)[0] + 1;
console.log("Beine: Abweichung von gerade links/rechts", krumm(beinL2).toFixed(1), krumm(beinR2).toFixed(1), "| Spalt mind.", spalt, "| Füße außen", Math.max(...fx) - Math.min(...fx) + 1, "(Schultern 35)");
for (const [n, p] of Object.entries(SCHWANZ)) {
  const nurS = leer(); schwanz(nurS, p);
  const unten = Math.max(...nurS.map((c, i) => c ? Math.floor(i / W) : 0));
  console.log("Schwanz", n, "| Ansatz y", p[0][1], "| tiefster Punkt", unten, "(Sohle 139) | Spitze y", p[p.length - 1][1], "(Knie 104) | Dicke", 2 * Math.max(...p.map(q => q[2])), "(Oberschenkel " + oberschenkel + ")");
}

// ---------- Blatt: 4 Figuren nebeneinander, 4-fach, mit feinen Messlinien ----------
const Z = 4, blatt = { w: W * 4 * Z, h: H * Z, d: Buffer.alloc(W * 4 * Z * H * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v) * blatt.w + x * Z + u) * 4); };
for (let y = 0; y < H; y++) for (let x = 0; x < W * 4; x++) punkt(x, y, [6, 28, 40, 44, 76, 104, 139].includes(y) ? "6f9a6f" : "7fa97f");
Object.values(bilder).forEach((b, n) => b.forEach((c, i) => { if (c) punkt(n * W + i % W, Math.floor(i / W), c); }));
for (let y = 0; y < H; y++) punkt(W, y, "3f5f3f"); // Trennstrich nach dem Original
schreibe(path.join(__dirname, "ninja_design_blatt_3.png"), blatt);
const toene = t => { const z = {}; let n = 0; t.forEach(c => { if (c && FELL.has(c) && c !== "4a1830") { z[c] = (z[c] || 0) + 1; n++; } }); return Object.fromEntries(Object.entries(z).sort().map(([c, v]) => [c, Math.round(v / n * 100)])); };
const neuS = leer(); schwanz(neuS, SCHWANZ.rechts);
console.log("Fellfarben in % Original:", JSON.stringify(toene(L0)), "\nFellfarben in % neu:     ", JSON.stringify(toene(neuS)));
console.log("fertig: spiel/zeichnen/ninja_design_blatt_3.png");

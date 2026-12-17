// Kampf-Blatt 3 (Originalarme, Abgang): Schlüsselposen in drei Ansichten, Sturz in vier Bildern, Tränke. Aufruf: node spiel/zeichnen/kampf.js
// Kopf und Rumpf aus design3.js, Fäuste mit Dolch sind Originalpixel der App, Glieder werden hier gezeichnet.
const path = require("path"), assert = require("assert");
const { lies, schreibe } = require("./png.js");
const D = require("./design3.js");
const G = path.join(__dirname, "../../grafik/");

const B = 192, H = 144, OX = 48; // Zelle wie die Waffen-Ebene der App; Fußpunkt (96, 140)
const gross = () => Array(B * H).fill(null);
const setze = (b, x, y, c) => { x = Math.round(x) + OX; y = Math.round(y); if (x >= 0 && y >= 0 && x < B && y < H) b[y * B + x] = c; }; // Figur-Koordinaten
const klebe = (b, fig, dx = 0, dy = 0) => fig.forEach((c, i) => { if (c) setze(b, i % 96 + dx, Math.floor(i / 96) + dy, c); });

function ebene(name) {
  const p = lies(G + name + ".png"), w = p.w / 2, b = Array(w * p.h / 2).fill(null);
  for (let y = 0; y < p.h / 2; y++) for (let x = 0; x < w; x++) { const i = (y * 2 * p.w + x * 2) * 4; if (p.d[i + 3] > 127) b[y * w + x] = p.d.toString("hex", i, i + 3); }
  return { b, w };
}

// ---------- Faust mit Dolch: ausgeschnitten, spiegeln und um 90° drehen (verlustfrei) ----------
function stueck(q, w, test) {
  const p = [];
  q.forEach((c, i) => { const x = i % w, y = Math.floor(i / w); if (c && test(x, y)) p.push([x, y, c]); });
  const haut = p.filter(q => D.HAUT.has(q[2]));
  const gx = Math.round(haut.reduce((s, q) => s + q[0], 0) / haut.length), gy = Math.round(haut.reduce((s, q) => s + q[1], 0) / haut.length);
  return Object.assign(p.map(([x, y, c]) => [x - gx, y - gy, c]), { mitte: [gx, gy] }); // Ursprung = Mitte der Faust
}
const spiegle = s => s.map(([x, y, c]) => [-x, y, c]);
const drehe = s => s.map(([x, y, c]) => [-y, x, c]); // 90° im Uhrzeigersinn
const HOCH = stueck(D.BASE, 96, (x, y) => y >= 52 && x >= 48);
const TIEF = stueck(D.BASE, 96, (x, y) => y >= 52 && x < 48);
const W1 = ebene("wpn_ninja_1"), W2 = ebene("wpn_ninja_2");
const HIEB = stueck(W1.b, W1.w, () => true), SCHWUNG = stueck(W2.b, W2.w, () => true);
const setzeStueck = (b, s, [hx, hy]) => s.forEach(([x, y, c]) => setze(b, hx + x, hy + y, c));

// ---------- Glied als runder Strang, Licht oben links ----------
const HAUT = ["ffe3c8", "f6c8a2", "e6a784", "c27a68", "62344b"];
const BINDE = ["e8f4ff", "e8f4ff", "9ec6e8", "7688ac", "4a4e6f"];
const WESTE = ["6c7ac0", "4a5690", "343c66", "232846", "14152a"];
const HOSE = ["4a5690", "343c66", "232846", "2b2344", "14152a"];
const STIEFEL = ["343c66", "2b2344", "1f1533", "14152a", "120a18"];
const TUCH = ["f27a5a", "dc4a3f", "b52a33", "7e1f2c", "4a1426"];
const FERN = { ffe3c8: "e6a784", f6c8a2: "c27a68", e6a784: "8f4f55", c27a68: "62344b" };
const BEINPIXEL = (() => { const t = D.alt("l0"), zeilen = []; for (let y = 90; y <= 118; y++) { const z = []; for (let x = 49; x < 72; x++) { const c = t[y * 96 + x]; if (c && HOSE.concat(WESTE).includes(c) && c !== "14152a") z.push(c); } if (z.length > 4) zeilen.push(z); } return zeilen; })();
function stoffFarbe(quer, entlang) { const z = BEINPIXEL[Math.round(entlang) % BEINPIXEL.length]; return z[Math.max(0, Math.min(z.length - 1, Math.floor((1 - quer) * z.length)))]; }
function strang(b, punkte, radien, toene, fern, stoff) { // punkte = Gelenke, radien je Gelenk
  const pixel = new Map();
  for (let i = 0; i < punkte.length - 1; i++) {
    const a = punkte[i], z = punkte[i + 1], r0 = radien[i], r1 = radien[i + 1], dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1;
    for (let y = Math.floor(Math.min(a[1], z[1]) - 9); y <= Math.max(a[1], z[1]) + 9; y++) for (let x = Math.floor(Math.min(a[0], z[0]) - 9); x <= Math.max(a[0], z[0]) + 9; x++) {
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (l * l))), u = x - a[0] - dx * t, v = y - a[1] - dy * t, r = r0 + (r1 - r0) * t;
      if (Math.hypot(u, v) > r) continue;
      const licht = (-u - v) / (r * 1.41);
      let ton = licht > .5 ? 0 : licht > .05 ? 1 : licht > -.45 ? 2 : 3;
      const quer = (-u - v) / (r * 2.82) + .5, original = stoff && stoffFarbe(quer, t * l + i * 17);
      pixel.set(x + "," + y, original || toene[ton]);
    }
  }
  for (const [k, c] of pixel) {
    const [x, y] = k.split(",").map(Number);
    const rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => !pixel.has((x + u) + "," + (y + v)));
    setze(b, x, y, rand ? toene[4] : fern ? FERN[c] || D.HINTEN_TON[c] || c : c);
  }
}
// Arm: Schulter, Ellbogen, Hand. Unterarm mit Binde.
function arm(b, [s, e, h], fern) {
  const m = [e[0] + (h[0] - e[0]) * .3, e[1] + (h[1] - e[1]) * .3];
  strang(b, [s, e, m], [3.8, 3, 2.9], HAUT, fern);
  strang(b, [m, h], [3.2, 2.6], BINDE, fern);
}
function bein(b, [h, k, f], fern, fuss, stoff) { // Hüfte, Knie, Knöchel; fuss = Richtung der Stiefelspitze
  strang(b, [h, k, f], [6, 4.6, 3.6], HOSE, fern, stoff);
  const m = [f[0] + (k[0] - f[0]) * .3, f[1] + (k[1] - f[1]) * .3];
  strang(b, [m, f, [f[0] + fuss[0], f[1] + fuss[1]]], [3.8, 4, 3.2], STIEFEL, fern);
}
const faust = (b, p) => strang(b, [p, [p[0] + 1, p[1] + 1]], [3.6, 3.4], HAUT);

// ---------- Kleinteile ----------
const TRANK = { rot: ["f27a5a", "dc4a3f", "b52a33", "7e1f2c", "4a1426"], blau: ["9ec6e8", "6c7ac0", "4a5690", "343c66", "14152a"] };
// Flasche: Bauch bei boden, Hals zeigt nach hals. Glasrand, Glanzpunkt, Korken/Öffnung.
function flasche(b, boden, hals, farbe = "rot") {
  const d = [hals[0] - boden[0], hals[1] - boden[1]], l = Math.hypot(...d), e = [d[0] / l, d[1] / l];
  const ab = n => [boden[0] + e[0] * n, boden[1] + e[1] * n];
  strang(b, [ab(4), ab(l)], [2.2, 2], ["e8f4ff", "e8f4ff", "9ec6e8", "7688ac", "4a4e6f"]);
  strang(b, [ab(0), ab(2)], [5, 4.6], TRANK[farbe]);
  setze(b, boden[0] - 2, boden[1] - 2, "ffffff"); setze(b, boden[0] - 1, boden[1] - 2, "e8f4ff"); setze(b, boden[0] - 2, boden[1] - 1, "e8f4ff");
  const [kx, ky] = ab(l);
  for (const [x, y, c] of [[0, 0, "a8672a"], [1, 0, "6a3f24"], [0, 1, "6a3f24"], [-1, 0, "d89a32"], [0, -1, "d89a32"]]) setze(b, kx + x, ky + y, c);
}
function stern(b, [x, y], r, innen, aussen) {
  for (let i = -r; i <= r; i++) { const c = Math.abs(i) < r / 2 ? innen : aussen; setze(b, x + i, y, c); setze(b, x, y + i, c); if (Math.abs(i) < r / 2) { setze(b, x + i, y + i, aussen); setze(b, x + i, y - i, aussen); } }
}
function augenZu(fig, seite, [kx, ky]) {
  for (const [a, z] of seite ? [[52, 56]] : [[47, 50], [53, 56]])
    for (let y = 27; y <= 30; y++) for (let x = a; x <= z; x++) if (fig[(y + ky) * 96 + x + kx]) D.setze(fig, x + kx, y + ky, y === 29 ? "62344b" : "f6c8a2");
}

// ---------- Figur plus Arme ----------
const BAU = { vorn: [D.vorn, D.RUHE], hinten: [D.hinten, D.RUHE], rechts: [D.rechts, D.SEITE_RUHE] };
const figur = (a, p = {}) => BAU[a][0]({ ...BAU[a][1], ohneArme: true, ...p });
// hinter: Arme hinter der Figur, vor: davor. Jeweils [[Schulter, Ellbogen, Hand], Faust-Stück]
function pose(ansicht, p, { hinter = [], vor = [], augen, unten, extra } = {}) {
  const b = gross();
  if (unten) unten(b);
  hinter.forEach(([a, s]) => { arm(b, a, true); if (s) setzeStueck(b, s, a[2]); else faust(b, a[2]); });
  const fig = figur(ansicht, p), [kx, ky] = p.kopf || [0, 0];
  if (augen === false && ansicht !== "hinten") augenZu(fig, ansicht === "rechts", [kx + (p.neig || 0), ky + (p.dy || 0)]);
  klebe(b, fig);
  vor.forEach(([a, s]) => { arm(b, a); if (s) setzeStueck(b, s, a[2]); else faust(b, a[2]); });
  if (extra) extra(b);
  return b;
}
const stehen = a => { const b = gross(); klebe(b, BAU[a][0]()); return b; };

// Kampfhaltung: linkes Bein vorn (vorn gesehen rechts im Bild, hinten gesehen links, im Profil das ferne)
const HALTUNG = {
  vorn: { dy: 5, kopf: [0, 2], lift: [4, 0], knie: [-4, 4], spreiz: [-4, 5] },
  hinten: { dy: 5, lift: [5, 0], knie: [-4, 4], spreiz: [-4, 4] },
  rechts: { dy: 5, neig: 5, nah: { dx: -11, lift: 0, knie: 4 }, fern: { dx: 15, lift: 0, knie: 6 } }
};
const vorne = a => a === "hinten" ? "hinter" : "vor"; // von hinten liegen die Arme hinter dem Rumpf

// ---------- Vorn und hinten: die Originalarme, an Schulter und Ellbogen gedreht ----------
// Gleiche Pixel wie im Stehbild, also gleiche Länge, Dicke, Schattierung und Binden. 0 Grad = Original.
const GELENK = [{ s: [36, 55], e: [31, 66], h: [39, 79] }, { s: [59, 55], e: [62.5, 66], h: [68, 80] }]; // links, rechts im Bild
const ORIGINALARM = [x => x <= 39, x => x >= 55].map(seite => {
  const t = D.leer(); D.B0.forEach((c, i) => { if (c && seite(i % 96) && D.ARM(c, i % 96, Math.floor(i / 96))) t[i] = c; }); return t;
});
ORIGINALARM.forEach((t, seite) => { // Handmitte = Schwerpunkt der Haut unterhalb der Binde
  const p = []; t.forEach((c, i) => { if (c && D.HAUT.has(c) && Math.floor(i / 96) >= 75) p.push([i % 96, Math.floor(i / 96)]); });
  GELENK[seite].h = [0, 1].map(k => p.reduce((a, q) => a + q[k], 0) / p.length);
});
// Verdreifachtes Vergrößern (Scale2x), dann drehen und abtasten: so bleiben Kanten beim Drehen sauber
const GROSS = new WeakMap();
function gross8(t) {
  if (!GROSS.has(t)) GROSS.set(t, gross8neu(t));
  return GROSS.get(t);
}
function gross8neu(t) {
  let w = 96, h = 144, q = t;
  for (let n = 0; n < 3; n++) {
    const z = Array(w * h * 4).fill(null), hol = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? null : q[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = hol(x, y), o = hol(x, y - 1), u = hol(x, y + 1), l = hol(x - 1, y), r = hol(x + 1, y), i = y * 2 * w * 2 + x * 2;
      z[i] = l === o && l !== u && o !== r ? o : p; z[i + 1] = o === r && o !== l && r !== u ? r : p;
      z[i + w * 2] = u === l && u !== r && l !== o ? l : p; z[i + w * 2 + 1] = r === u && r !== o && u !== l ? r : p;
    }
    q = z; w *= 2; h *= 2;
  }
  return (x, y) => x < 0 || y < 0 || x >= 96 || y >= 144 ? null : q[Math.floor(y * 8) * w + Math.floor(x * 8)];
}
const dreh = ([x, y], [cx, cy], g) => { const a = g * Math.PI / 180, u = x - cx, v = y - cy; return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]; };
function gedreht(b, teil, um, nach, grad, mass = 1) { // teil um den Punkt "um" drehen und diesen nach "nach" setzen
  const hol = gross8(teil);
  for (let y = -10; y < 150; y++) for (let x = -40; x < 136; x++) {
    const [u, v] = dreh([(x + .5 - nach[0]) / mass + um[0], (y + .5 - nach[1]) / mass + um[1]], um, -grad), c = hol(u, v);
    if (c) setze(b, x, y, c);
  }
}
// aus = Schwung aus der Schulter nach außen, knick = Unterarm zusätzlich, waffe = Faust-Stück, das mit dem Unterarm mitschwingt
function originalarm(b, seite, { aus = 0, knick = 0, dx = 0, dy = 0, waffe = null }) {
  const { s: S, e: E, h: H0 } = GELENK[seite], vz = seite ? -1 : 1;
  const u1 = [E[0] - S[0], E[1] - S[1]], u2 = [H0[0] - E[0], H0[1] - E[1]], n1 = Math.hypot(...u1), n2 = Math.hypot(...u2);
  const n = [u1[0] / n1 + u2[0] / n2, u1[1] / n1 + u2[1] / n2], nl = Math.hypot(...n);
  const oben = D.leer(), unten = D.leer();
  ORIGINALARM[seite].forEach((c, i) => { if (!c) return; const d = ((i % 96 - E[0]) * n[0] + (Math.floor(i / 96) - E[1]) * n[1]) / nl; if (d <= 2) oben[i] = c; if (d >= -2) unten[i] = c; });
  if (waffe) waffe.forEach(([x, y, c]) => D.setze(unten, waffe.mitte[0] + x, waffe.mitte[1] + y, c));
  const S2 = [S[0] + dx, S[1] + dy], E2 = dreh([E[0] + dx, E[1] + dy], S2, vz * aus);
  const ziel = Math.abs(knick) > 60 ? gross() : b;
  gedreht(ziel, oben, S, S2, vz * aus);
  gedreht(ziel, unten, E, E2, vz * (aus + knick));
  if (ziel !== b) ziel.forEach((c, i) => { if (c) b[i] = [1, -1, B, -B].some(n => !ziel[i + n]) && D.HAUT.has(c) ? "62344b" : c; });
  return dreh([E2[0] + u2[0], E2[1] + u2[1]], E2, vz * (aus + knick)); // Handmitte
}
// Winkel so bestimmen, dass die Hand an einem Ziel ankommt (fürs Trinken und den Abgang)
function zuZiel(seite, [zx, zy], dy = 0) {
  const { s: S, e: E, h: H0 } = GELENK[seite], vz = seite ? -1 : 1, w = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const l1 = Math.hypot(E[0] - S[0], E[1] - S[1]), l2 = Math.hypot(H0[0] - E[0], H0[1] - E[1]), d = Math.max(Math.abs(l1 - l2) + .5, Math.min(l1 + l2 - .5, Math.hypot(zx - S[0], zy - S[1] - dy)));
  const ober = w(S, [zx, zy - dy]) - vz * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)); // Ellbogen nach außen
  const e = [S[0] + l1 * Math.cos(ober), S[1] + l1 * Math.sin(ober)];
  const norm = g => ((g + 540) % 360) - 180, aus = norm((ober - w(S, E)) * 180 / Math.PI * vz);
  return { aus, knick: norm((w(e, [zx, zy - dy]) - w(E, H0)) * 180 / Math.PI * vz - aus), dy };
}

// ---------- Arm mit Dolch: der Originalarm als EIN Stück gebogen (Kreisbogen), also ohne Knick ----------
// Mittellinie aus den Originalpixeln; jeder Punkt behält Abstand entlang und quer dazu: gleiche Länge, Breite, Schattierung.
const MITTE = ORIGINALARM.map(t => {
  const roh = [];
  for (let y = 53; y <= 80; y++) { const xs = []; for (let x = 0; x < 96; x++) if (D.HAUT.has(t[y * 96 + x]) || D.BINDE.has(t[y * 96 + x])) xs.push(x); roh.push([(xs[0] + xs[xs.length - 1]) / 2 + .5, y + .5]); }
  const glatt = roh.map((_, i) => { const n = Math.min(5, i, roh.length - 1 - i), v = roh.slice(i - n, i + n + 1); return [0, 1].map(j => v.reduce((a, q) => a + q[j], 0) / v.length); });
  const s = [0]; for (let i = 1; i < glatt.length; i++) s[i] = s[i - 1] + Math.hypot(glatt[i][0] - glatt[i - 1][0], glatt[i][1] - glatt[i - 1][1]);
  return { p: glatt, s, L: s[s.length - 1] };
});
function quelle(m, laenge) { // Punkt und Richtung der Original-Mittellinie bei Abstand "laenge"
  let i = 1; while (i < m.s.length - 1 && m.s[i] < laenge) i++;
  const a = m.p[i - 1], z = m.p[i], n = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, t = (laenge - m.s[i - 1]) / n;
  return { x: a[0] + (z[0] - a[0]) * t, y: a[1] + (z[1] - a[1]) * t, tx: (z[0] - a[0]) / n, ty: (z[1] - a[1]) / n };
}
const BLANK = new Set(["e8f4ff", "9ec6e8", "ffffff"]);
// aus = Richtung an der Schulter (0 = hängt), knick = Biegung über die ganze Länge (höchstens 35 Grad)
// kurz/dick/mass/klinge: Verkürzung, wenn der Arm zur Kamera oder von ihr weg zeigt (1 = wie im Stehen)
function bogenarm(b, seite, { aus = 0, knick = 0, dx = 0, dy = 0, waffe, kurz = 1, dick = 1, mass = 1, klinge }) {
  assert(Math.abs(knick) <= 35, "Arm zu stark gebeugt: " + knick);
  const m = MITTE[seite], vz = seite ? -1 : 1, hol = gross8(ORIGINALARM[seite]), bahn = [];
  let x = m.p[0][0] + dx, y = m.p[0][1] + dy;
  const winkel = l => (90 + vz * (aus + knick * Math.max(0, Math.min(1, l / m.L)))) * Math.PI / 180;
  for (let l = -4; l < 0; l += .25) { const a = winkel(0); bahn.push({ x: x + Math.cos(a) * l, y: y + Math.sin(a) * l, a, l }); }
  for (let l = 0; l <= m.L + 6; l += .25) { const a = winkel(l); bahn.push({ x, y, a, l }); x += Math.cos(a) * .25 * kurz; y += Math.sin(a) * .25 * kurz; }
  const ende = bahn.find(q => q.l >= m.L - 1), schluss = waffe ? m.L - 3 : m.L + 6; // mit Waffe ersetzt die Dolch-Faust die Hand
  let stueckFaust = null;
  if (waffe) {
    const spitze = waffe.filter(q => BLANK.has(q[2])).reduce((a, q) => Math.hypot(q[0], q[1]) > Math.hypot(a[0], a[1]) ? q : a);
    const grad = (klinge === undefined ? winkel(m.L) * 180 / Math.PI + vz * 18 : klinge) - Math.atan2(spitze[1], spitze[0]) * 180 / Math.PI; // Klinge: Linie des Unterarms, leicht nach außen
    const lage = D.leer(), haut = D.leer();
    waffe.forEach(([u, v, c]) => { D.setze(lage, 48 + u, 72 + v, c); if (D.HAUT.has(c)) D.setze(haut, 48 + u, 72 + v, c); });
    const nach = [ende.x, ende.y];
    gedreht(b, lage, [48.5, 72.5], nach, grad, mass);
    stueckFaust = () => gedreht(b, haut, [48.5, 72.5], nach, grad, mass);
  }
  for (let py = -10; py < 150; py++) for (let px = -40; px < 136; px++) {
    let best = null, nah = 100;
    for (let i = 0; i < bahn.length; i++) { const u = px + .5 - bahn[i].x, v = py + .5 - bahn[i].y, q = u * u + v * v; if (q < nah) { nah = q; best = bahn[i]; } }
    if (!best || best.l > schluss || Math.abs((px + .5 - best.x) * Math.cos(best.a) + (py + .5 - best.y) * Math.sin(best.a)) > .8) continue;
    const quer = (-(px + .5 - best.x) * Math.sin(best.a) + (py + .5 - best.y) * Math.cos(best.a)) / (1 + (dick - 1) * Math.max(0, Math.min(1, best.l / m.L)));
    const q = quelle(m, Math.max(3, best.l)), c = hol(q.x - q.ty * quer, q.y + q.tx * quer);
    if (c) setze(b, px, py, c);
  }
  if (stueckFaust) stueckFaust();
  return [ende.x, ende.y];
}

// ---------- Figur vorn/hinten mit Originalarmen ----------
function ganz(ansicht, p, arme, { augen, davor = [false, false], waffeHinten = [], extra, unten } = {}) {
  const b = gross();
  if (unten) unten(b);
  waffeHinten.forEach(([st, ort]) => setzeStueck(b, st, ort));
  const fig = figur(ansicht, p), [kx, ky] = p.kopf || [0, 0];
  if (augen === false && ansicht === "vorn") augenZu(fig, false, [kx, ky + (p.dy || 0)]);
  const hand = [], hinterArm = ansicht === "hinten";
  if (hinterArm) arme.forEach((a, i) => { if (a) hand[i] = (a.bogen ? bogenarm : originalarm)(b, i, a); });
  klebe(b, p.nacken ? fig.map((c, i) => Math.floor(i / 96) < 34 ? (i >= 96 * p.nacken ? fig[i - 96 * p.nacken] : null) : c) : fig);
  if (!hinterArm) {
    arme.forEach((a, i) => { if (a) hand[i] = (a.bogen ? bogenarm : originalarm)(b, i, a); });
    const oben = 50 + (p.dy || 0); // Kopf und Halstuch wieder über die Schulter legen
    klebe(b, fig.map((c, i) => Math.floor(i / 96) < oben ? c : null));
  }
  if (extra) extra(b, hand);
  return b;
}
const lage = [{ aus: 0 }, { aus: 0 }];
const schwungspur = (b, [x, y], r, von, bis) => { for (let g = von; g <= bis; g += 25 / r) { const a = g * Math.PI / 180, rand = g < von + 6 || g > bis - 6; [[0, "ffe296"], [-1, rand ? "ffe296" : "ffffff"], [-2, "e8f4ff"]].forEach(([d, c]) => { if (!rand || d > -2) setze(b, x + (r + d) * Math.cos(a), y + (r + d) * Math.sin(a), c); }); } };
const schal = (b, punkte) => strang(b, punkte, punkte.map((p, i) => 3.4 - i * 2.2 / (punkte.length - 1)), TUCH);
const haengend = (b, x, y, lang) => { schal(b, [[x - 2, y], [x - 5, y + lang * .5], [x - 4, y + lang]]); schal(b, [[x + 2, y], [x + 4, y + lang * .45], [x + 3, y + lang * .8]]); }; // Schalenden fallen nach vorn
// Hand, die den Flaschenhals greift: drei Finger liegen quer über dem Hals
const GRIFF = [".kkkkk.", "klllssk", "kkkkkkk", "klsssmk", "kkkkkkk", "kssmmck", ".kkkkk."], FARBE = { k: "62344b", l: "ffe3c8", s: "f6c8a2", m: "e6a784", c: "c27a68" };
const griff = (b, [x, y]) => GRIFF.forEach((z, j) => [...z].forEach((t, i) => { if (t !== ".") setze(b, Math.round(x) + i - 3, Math.round(y) + j - 3, FARBE[t]); }));

const POSEN = {};
const links = spiegle(HOCH);
const W = (aus, knick, extra) => ({ bogen: true, aus, knick, ...extra });
for (const a of ["vorn", "hinten"]) {
  const h = HALTUNG[a], v = a === "vorn";
  // von hinten: gleiche Bewegung, Seiten getauscht
  const paar = (l, r) => { const [x, y] = v ? [l, r] : [r, l]; return [{ ...x, waffe: x.waffe === null ? null : links }, { ...y, waffe: y.waffe === null ? null : HOCH }]; };
  POSEN[a] = {
    Stehen: stehen(a),
    Kampf: ganz(a, h, paar(W(40, -16, { dy: 5 }), W(40, -16, { dy: 5 }))),
    Ziehen: ganz(a, {}, v ? [W(10, -20, { waffe: null }), W(52, 24, { waffe: HOCH })] : [W(52, 24, { waffe: links }), W(10, -20, { waffe: null })], {
      extra: (b, hand) => { // halb gezogen: an der ruhenden Hand schaut erst die halbe Klinge hervor
        setzeStueck(b, (v ? TIEF : HOCH).filter(([x, y]) => Math.hypot(x, y) <= 11), hand[v ? 0 : 1].map(Math.round));
        schwungspur(b, hand[v ? 1 : 0], 13, v ? 40 : 70, v ? 110 : 140); } }),
    Angriff: ganz(a, { ...h, dy: 6, schwanz: [-5, -4], wehen: { amp: 2, phase: 1.5, hoch: 1 } },
      paar(W(112, 30, { dy: 4 }), W(48, 8, { dx: -2, dy: 8 })),
      { extra: (b, hand) => { const i = v ? 1 : 0, s = [v ? 57 : 36, 61], dx = hand[i][0] - s[0], dy = hand[i][1] - s[1], w = Math.atan2(dy, dx) * 180 / Math.PI;
        for (const r of [8, 13]) schwungspur(b, s, Math.hypot(dx, dy) + r, v ? w - 48 : w + 6, v ? w - 6 : w + 48); } }),
    Treffer: ganz(a, { dy: 1, kopf: [0, -2], lift: [0, 8], knie: [0, 3], spreiz: [-2, 7], wehen: { amp: 2.5, phase: 3, hoch: 2 }, schwanz: [-4, -8] },
      paar(W(78, 22, { dy: 1 }), W(55, 20, { dy: 1 })),
      { augen: false, extra: b => stern(b, [52, 60], 9, "fff0a8", "f6c85a") })
  };
}
// Trinken: Arm aus der Schulter hoch, Hand greift den Hals, der Bauch der Flasche hängt darunter
POSEN.vorn.Trinken = ganz("vorn", { kopf: [0, -2] }, [{ aus: 6 }, zuZiel(1, [57, 41])],
  { augen: false, extra: b => { flasche(b, [63, 49], [52, 35]); griff(b, [56, 40]); } });
POSEN.hinten.Trinken = ganz("hinten", { nacken: 2 }, [zuZiel(0, [37, 41]), { aus: 6 }],
  { extra: b => { flasche(b, [30, 49], [42, 34]); griff(b, [37, 40]); } });

const r = HALTUNG.rechts;
POSEN.rechts = {
  Stehen: stehen("rechts"),
  Kampf: pose("rechts", r, { hinter: [[[[54, 56], [62, 68], [72, 66]], HOCH]], vor: [[[[50, 57], [46, 71], [60, 74]], HOCH]] }),
  Ziehen: pose("rechts", {}, { hinter: [[[[50, 50], [56, 63], [65, 66]], HOCH]], vor: [[[[47, 50], [40, 65], [50, 74]], HOCH]] }),
  Angriff: pose("rechts", { ...r, dy: 6, neig: 9, kopf: [2, 0], nah: { dx: -16, lift: 0, knie: 0 }, fern: { dx: 18, lift: 0, knie: 7 }, schwanz: [-4, -10], wehen: { amp: 2, phase: 1.5, hoch: 2 }, haar: [-4, -3] },
    { hinter: [[[[52, 58], [40, 68], [30, 74]], spiegle(HOCH)]], vor: [[[[55, 57], [68, 62], [82, 60]], HIEB]] }),
  Treffer: pose("rechts", { dy: 1, neig: -7, nick: .25, nah: { dx: -13, lift: 3, knie: 2 }, fern: { dx: 7, lift: 0, knie: 0 }, schwanz: [6, -10], wehen: { amp: 2.5, phase: 3, hoch: 0 }, haar: [-3, -2] },
    { augen: false, hinter: [[[[44, 51], [57, 55], [68, 46]], HOCH]], vor: [[[[40, 52], [30, 63], [20, 62]], spiegle(drehe(HOCH))]], extra: b => stern(b, [57, 58], 9, "fff0a8", "f6c85a") }),
  Trinken: pose("rechts", { neig: -2, nick: .3, haar: [-3, 1] },
    { augen: false, hinter: [[[[50, 50], [52, 66], [55, 79]], null]], vor: [[[[46, 52], [58, 60], [61, 39]], null]],
      extra: b => { flasche(b, [68, 46], [56, 31]); griff(b, [61, 37]); } })
};

const boden = b => {
  for (const x of [-1, 1]) strang(b, [[48 + x * 13, 133], [48 + x * 23, 130]], [4.5, 3.5], STIEFEL);
  for (const x of [-1, 1]) strang(b, [[48 + x * 6, 116], [48 + x * 9, 132]], [7, 7], HOSE);
};
const KNIEN = { dy: 33, ohneBeine: true, schwanz: [-4, 6], ohneEnden: true };
const RUHIG = [{ aus: 10, knick: -8, dy: 33 }, { aus: 10, knick: -8, dy: 33 }];
POSEN.vorn.Sinken = ganz("vorn", { ...KNIEN, kopf: [0, 5], kragenDy: 5 }, RUHIG, { augen: false, unten: boden, extra: b => haengend(b, 48, 84, 20) });
POSEN.hinten.Sinken = ganz("hinten", { ...KNIEN, ohneSchwanz: true }, RUHIG,
  { unten: boden, extra: b => schwanzLiegt(b, [[48, 110, 3], [51, 121, 5.5], [58, 130, 6.5], [68, 133, 4.5], [78, 131, 1.2]]) });
POSEN.rechts.Sinken = pose("rechts", { dy: 32, neig: 7, kopf: [2, 5], ohneBeine: true, ohneSchwanz: true },
  { augen: false, unten: b => { schwanzLiegt(b, [[46, 112, 3], [36, 122, 5.5], [27, 130, 6.5], [18, 133, 4.5], [8, 132, 1.2]]); bein(b, [[50, 114], [66, 133], [46, 134]], true, [-6, 0]); bein(b, [[47, 115], [62, 134], [39, 134]], false, [-6, 0]); },
    hinter: [[[[52, 83], [60, 99], [66, 115]], null]], vor: [[[[50, 85], [50, 102], [56, 118]], null]] });

function schwanzLiegt(b, punkte) { const t = D.leer(); D.schwanz(t, punkte.map(([x, y, rad]) => [x + 16, y, rad])); klebe(b, t, -16, 0); }
// Profilkopf, um 0° oder 90° gegen den Uhrzeiger (Gesicht nach oben); Ursprung = Hals
const KOPFSEITE = D.rechts({ ...D.SEITE_RUHE, nurKopf: true, haar: [2, -1] });
const KOPFZU = KOPFSEITE.slice(); augenZu(KOPFZU, true, [0, 0]);
function kopf(b, [tx, ty], liegt, neigung = 0) {
  KOPFZU.forEach((c, i) => { if (!c) return; const x = i % 96 - 49, y = Math.floor(i / 96) - 40;
    if (liegt) { const u = ty - x; setze(b, tx + y, u > 135 ? 135 + (u - 135) / 6 : u, c); } else setze(b, tx + x, ty + y - Math.round(x * neigung), c); });
}
function rumpf(b, schulter, huefte) {
  strang(b, [schulter, huefte], [8, 6.5], WESTE);
  const p = t => [huefte[0] + (schulter[0] - huefte[0]) * t, huefte[1] + (schulter[1] - huefte[1]) * t];
  strang(b, [p(0), p(.18)], [6.8, 6.8], TUCH);
}
const staub = (b, x, y, rad) => strang(b, [[x, y], [x + 1, y]], [rad, rad], ["ffe3c8", "e6a784", "c27a68", "c27a68", "8f4f55"]);

const STURZ = {
  Sinken: POSEN.rechts.Sinken,
  Kippen: (() => { const b = gross();
    schwanzLiegt(b, [[56, 122, 3], [48, 132, 5.5], [36, 133, 6.5], [24, 133, 4.5], [12, 130, 1.2]]);
    bein(b, [[58, 121], [78, 118], [80, 134]], true, [6, 1], true);
    arm(b, [[40, 101], [52, 90], [66, 88]], true); faust(b, [66, 88]);
    rumpf(b, [38, 102], [56, 122]);
    bein(b, [[56, 124], [74, 128], [70, 135]], false, [6, 1], true);
    kopf(b, [33, 95], false, .45);
    schal(b, [[37, 98], [48, 90], [58, 94], [68, 90]]);
    arm(b, [[38, 104], [24, 108], [16, 120]]); faust(b, [16, 120]);
    return b; })(),
  Aufprall: (() => { const b = gross();
    schwanzLiegt(b, [[58, 132, 3], [70, 134, 5], [84, 133, 5.5], [98, 133, 4], [110, 130, 1.2]]);
    bein(b, [[60, 130], [80, 108], [98, 116]], true, [5, -3], true);
    arm(b, [[38, 129], [34, 110], [44, 98]], true); faust(b, [44, 98]);
    kopf(b, [33, 128], true);
    rumpf(b, [38, 130], [58, 131]);
    bein(b, [[59, 132], [80, 122], [96, 134]], false, [4, -4], true);
    schal(b, [[36, 126], [44, 116], [54, 112]]);
    arm(b, [[40, 133], [28, 137], [15, 134]]); faust(b, [15, 134]);
    staub(b, 4, 137, 2.4); staub(b, 72, 137, 2.4); staub(b, 107, 137, 2);
    return b; })(),
  Liegen: liegen(128)
};
function liegen(spitze) { const b = gross(); // spitze: Höhe der Schwanzspitze (128 = liegt ruhig)
    schwanzLiegt(b, [[60, 133, 3], [74, 134, 5], [90, 134, 5.5], [104, 133 - (128 - spitze) / 3, 4.5], [116, spitze, 1.2]]);
    bein(b, [[62, 132], [80, 134], [102, 135]], true, [2, -6], true);
    kopf(b, [33, 130], true);
    rumpf(b, [38, 132], [60, 133]);
    bein(b, [[60, 132], [77, 117], [87, 134]], false, [6, 1], true);
    schal(b, [[36, 135], [46, 137], [58, 136], [68, 137]]);
    arm(b, [[40, 129], [49, 121], [58, 128]]); faust(b, [58, 128]);
    return b;
}

// ---------- Ehrenvoller Abgang (Wahl, kein normaler Tod): ruhig, ohne Blut und ohne Wunde ----------
const DOLCH = [".kk.F.kkkkkkk..", "kRRkFkeeeeeeek.", ".kk.Fksssssssskk"], DF = { k: "120a18", R: "611b32", F: "f6c85a", e: "e8f4ff", s: "9ec6e8" };
const dolch = (b, x, y, links) => DOLCH.forEach((z, j) => [...z].forEach((t, i) => { if (t !== ".") setze(b, x + (links ? 15 - i : i), y + j, DF[t]); }));
const kniend = (kopfY, arme, extra, augen, haube) => ganz("vorn", { ...KNIEN, kopf: [0, kopfY], kragenDy: kopfY, haube }, arme, { augen, unten: boden, extra: (b, hand) => { haengend(b, 48, 79 + kopfY, 19); if (extra) extra(b, hand); } });
const haltend = [{ aus: -8, knick: -6, dy: 29 }, { aus: -20, knick: -14, dy: 29 }];
const halten = (b, hand) => { dolch(b, Math.round(hand[0][0]) - 2, Math.round(hand[0][1]) - 1); hand.forEach(h => faust(b, h.map(Math.round))); };
const nieder = (schulterY, kopfY) => { // nach vorn gesunken: Kopf (von oben) vor dem Körper
  const b = gross();
  schwanzLiegt(b, [[48, 122, 3], [32, 128, 5.5], [20, 133, 6.5], [10, 133, 4.5], [2, 130, 1.2]]);
  boden(b);
  strang(b, [[48, 122], [48, schulterY]], [11, 15], WESTE);
  for (const x of [-1, 1]) { arm(b, [[48 + x * 12, schulterY], [48 + x * 20, (schulterY + 134) / 2], [48 + x * 15, 134]]); faust(b, [48 + x * 15, 134]); }
  const hinterkopf = D.hinten({ ...D.RUHE, ohneArme: true, ohneBeine: true, ohneSchwanz: true });
  klebe(b, hinterkopf.map((c, i) => Math.floor(i / 96) < 34 ? c : null), 0, kopfY + 4); // Scheitel von oben
  for (const x of [-1, 1]) strang(b, [[48 + x * 9, kopfY + 34], [48 + x * 13, kopfY + 39], [48 + x * 14, Math.min(136, kopfY + 46)]], [3, 2.2, 1], ["f27f3a", "dc5a30", "b8402e", "873134", "4a1a2a"]);
  for (const x of [-1, 1]) schal(b, [[48 + x * 6, 130], [48 + x * 14, 136], [48 + x * 24, 137]]); // Schalenden am Boden
  dolch(b, 8, 135, true); dolch(b, 73, 135);
  return b;
};
const ABGANG_VORN = [
  kniend(0, RUHIG),
  kniend(3, [RUHIG[0], { aus: 24, knick: -6, dy: 37 }], b => dolch(b, 62, 135), false),
  (() => { const b = kniend(9, [{ aus: 30, knick: -14, dy: 40 }, { aus: 30, knick: -14, dy: 40 }], null, false, 8); dolch(b, 66, 136); return b; })(),
  kniend(0, haltend, halten, false),
  kniend(6, haltend, halten, false, 4),
  nieder(108, 80),
  nieder(122, 98)
];
// Profil: Rumpf und Kopf geneigt
const kniebeine = b => { bein(b, [[50, 114], [66, 133], [46, 134]], true, [-6, 0], true); bein(b, [[47, 115], [62, 134], [39, 134]], false, [-6, 0], true); };
const KOPFKNIE = D.rechts({ ...D.SEITE_RUHE, nurKopf: true, ohneEnden: true, haar: [2, -1] }); // ohne wehendes Schalende
augenZu(KOPFKNIE, true, [0, 0]);
function seite({ neig, kopfGrad = 0, schulter, huefte = [49, 113], hals, haende, waffe, amBoden }) {
  const b = gross(), aufrecht = neig !== undefined, x = aufrecht ? neig : 0;
  const [sx, sy] = aufrecht ? [50 + x, 83] : schulter;
  schwanzLiegt(b, [[46, 114, 3], [36, 123, 5.5], [27, 130, 6.5], [18, 133, 4.5], [8, 132, 1.2]]);
  kniebeine(b);
  if (haende) arm(b, [[sx + 3, sy + 1], haende[0], haende[1]], true);
  if (aufrecht) { klebe(b, figur("rechts", { dy: 32, neig, ohneKopf: true, ohneBeine: true, ohneSchwanz: true, ohneEnden: true })); schal(b, [[54 + neig, 78], [58 + neig, 88], [56 + neig, 98]]); }
  else {
    strang(b, [schulter, huefte], [8, 6.5], WESTE);
    const dx = huefte[0] - schulter[0], dy = huefte[1] - schulter[1], l = Math.hypot(dx, dy), q = [-dy / l * 5.5, dx / l * 5.5], m = [huefte[0] - dx / l * 3, huefte[1] - dy / l * 3];
    strang(b, [[m[0] - q[0], m[1] - q[1]], [m[0] + q[0], m[1] + q[1]]], [2, 2], TUCH);
    strang(b, [[hals[0] - 5, hals[1] - 1], [hals[0] + 1, hals[1] + 2]], [4, 4], TUCH); // Halstuch um den Hals
    schal(b, [[hals[0] - 4, hals[1] + 2], [hals[0] - 9, hals[1] + 10], [hals[0] - 11, Math.min(136, hals[1] + 20)]]);
  }
  gedreht(b, KOPFKNIE, [49, 41], aufrecht ? [49 + x, 73] : hals, kopfGrad);
  if (amBoden) amBoden.forEach(([u, v]) => dolch(b, u, v));
  if (haende) { arm(b, [[sx, sy + 3], haende[2], haende[3]]); if (waffe) dolch(b, ...waffe); faust(b, haende[3]); }
  return b;
}
const HAND_BAUCH = [[46, 97], [58, 101], [48, 99], [61, 102]];
const ABGANG_SEITE = [
  seite({ neig: 0, haende: [[55, 100], [61, 115], [50, 102], [58, 118]] }),
  seite({ neig: 9, kopfGrad: 16, haende: [[62, 108], [66, 122], [68, 110], [80, 132]], amBoden: [[78, 135]] }),
  seite({ schulter: [70, 112], hals: [76, 108], kopfGrad: 55, haende: [[76, 128], [86, 134], [70, 130], [82, 135]], amBoden: [[90, 135]] }),
  seite({ neig: 0, kopfGrad: 8, haende: HAND_BAUCH, waffe: [57, 100] }),
  seite({ neig: 4, kopfGrad: 28, haende: HAND_BAUCH, waffe: [57, 100] }),
  seite({ schulter: [66, 104], hals: [72, 100], kopfGrad: 60, haende: [[68, 118], [76, 128], [64, 120], [74, 130]], amBoden: [[84, 135]] }),
  seite({ schulter: [74, 127], huefte: [52, 122], hals: [82, 127], kopfGrad: 90, haende: [[86, 134], [98, 136], [68, 136], [80, 137]], amBoden: [[104, 135], [56, 136]] })
];

const EXTRA = { // Tränke groß in der Hand-Grafik und der Effekt danach
  "Trank rot": (() => { const b = gross(); flasche(b, [44, 80], [52, 68], "rot"); return b; })(),
  "Trank blau": (() => { const b = gross(); flasche(b, [44, 80], [52, 68], "blau"); return b; })(),
  Effekt: (() => { const b = stehen("vorn"); [[38, 8, 4], [60, 6, 5], [52, 2, 3], [66, 18, 3], [33, 20, 3]].forEach(([x, y, n]) => stern(b, [x, y + 2], n, "ffffff", "f27a5a")); return b; })()
};

const palette = new Set(["ffffff"]);
for (const n of ["l0", "f0", "b0", "base"]) D.alt(n).forEach(c => c && palette.add(c));
[0, 1, 2].forEach(i => ebene("wpn_ninja_" + i).b.forEach(c => c && palette.add(c)));
module.exports = { palette, bogenarm, ABGANG_VORN, ABGANG_SEITE, POSEN, STURZ, EXTRA, B, H, gross, klebe, ganz, pose, seite, stehen, HALTUNG, HOCH, TIEF, HIEB, links, spiegle, drehe, stern, schwungspur, flasche, griff, zuZiel, liegen, kniend, nieder, RUHIG, haltend, halten, dolch, HAND_BAUCH };
if (require.main !== module) return;

// ---------- Blatt: vorn, hinten, Profil, Sturz und Tränke; 3-fach ----------
const Z = 3, ZB = 160, SPALTEN = ["Stehen", "Kampf", "Ziehen", "Angriff", "Treffer", "Trinken", "Sinken"];
const zeilen = [SPALTEN.map(n => POSEN.vorn[n]), SPALTEN.map(n => POSEN.hinten[n]), SPALTEN.map(n => POSEN.rechts[n]),
  [...Object.values(STURZ), ...Object.values(EXTRA)], ABGANG_VORN, ABGANG_SEITE];

const fremd = new Set();
zeilen.forEach((z, j) => z.forEach((b, i) => b.forEach((c, k) => { if (!c) return; const x = k % B - (B - ZB) / 2, y = Math.floor(k / B);
  if (!palette.has(c)) fremd.add(c);
  assert(x >= 0 && x < ZB && y >= 0, "Zeile " + j + " Spalte " + i + " außerhalb der Zelle bei " + x + "," + y); })));
assert(!fremd.size, "fremde Farben " + [...fremd]);

const blatt = { w: ZB * SPALTEN.length * Z, h: H * zeilen.length * Z, d: Buffer.alloc(ZB * SPALTEN.length * Z * H * zeilen.length * Z * 4) };
const punkt = (x, y, c) => { const f = Buffer.from(c + "ff", "hex"); for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) f.copy(blatt.d, ((y * Z + v) * blatt.w + x * Z + u) * 4); };
for (let y = 0; y < H * zeilen.length; y++) for (let x = 0; x < ZB * SPALTEN.length; x++) punkt(x, y, x % ZB === 0 || y % H === 0 ? "5f7f5f" : y % H === 140 ? "6f9a6f" : "7fa97f");
zeilen.forEach((z, j) => z.forEach((b, i) => b.forEach((c, k) => { if (c) punkt(i * ZB + k % B - (B - ZB) / 2, j * H + Math.floor(k / B), c); })));
schreibe(path.join(__dirname, "ninja_kampf_blatt_3.png"), blatt);
console.log("fertig: spiel/zeichnen/ninja_kampf_blatt_3.png", blatt.w + "x" + blatt.h);

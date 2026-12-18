// Zwischenbilder aus den freigegebenen Schlüsselposen (kampf.js). Aufruf: node spiel/zeichnen/kampf_animation.js
// Ergebnis: spiel/grafik/ninja_kampf_{unten,oben,seite,seite_links}.png (Zellen 192×144, doppelt gespeichert, Fußpunkt 96/140)
// und spiel/animdaten.js (Zeile, Bildzahl, Dauer je Bild, Trefferbild). "seite_links" wird im Spiel gespiegelt:
// dort sind die Beine getauscht, damit auch nach links das linke Bein vorn steht.
const path = require("path"), fs = require("fs"), assert = require("assert");
const { schreibe } = require("./png.js");
const D = require("./design3.js");
const K = require("./kampf.js");
const A = require("./animation.js");
const { B, H, gross, klebe, ganz, pose, seite, stehen, HALTUNG, HOCH, TIEF, HIEB, links, spiegle, drehe, stern, schwungspur, flasche, griff, zuZiel, POSEN, STURZ, liegen, ABGANG_VORN, ABGANG_SEITE, kniend, nieder, RUHIG, haltend, halten, dolch, HAND_BAUCH } = K;

// ---------- Mischen: alle Zahlen zwischen zwei Posen ----------
const WEICH = new Set(["amp", "phase", "hoch", "nick", "aus", "knick", "kurz", "dick", "mass"]);
function mix(a, b, t, name) {
  if (typeof a === "number" && typeof b === "number") { const v = a + (b - a) * t; return WEICH.has(name) ? v : Math.round(v); }
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t, name));
  if (a && typeof a === "object" && b) return Object.fromEntries(Object.keys({ ...a, ...b }).map(k => [k, mix(a[k] === undefined ? b[k] : a[k], b[k] === undefined ? a[k] : b[k], t, k)]));
  return t < .5 ? a : b;
}
const NULL = { dy: 0, kopf: [0, 0], lift: [0, 0], knie: [0, 0], spreiz: [0, 0], schwanz: [0, 0], wehen: { amp: 0, phase: 0, hoch: 0 }, haar: [0, 0] };
const NULL_SEITE = { dy: 0, kopf: [0, 0], neig: 0, nick: 0, schwanz: [0, 0], wehen: { amp: 0, phase: 0, hoch: 0 }, haar: [0, 0], nah: { dx: 0, lift: 0, knie: 0 }, fern: { dx: 0, lift: 0, knie: 0 } };

// ================= Vorn und hinten =================
// Arme immer aus Sicht von vorn angegeben: [Bild links, Bild rechts]; von hinten werden die Seiten getauscht.
const W = (aus, knick, extra) => ({ aus, knick, dx: 0, dy: 0, waffe: true, ...extra });
const paar = (v, [l, r]) => (v ? [l, r] : [r, l]).map((arm, i) => ({ ...arm, bogen: true, waffe: arm.waffe ? (i ? HOCH : links) : null }));
const figVorn = (a, p) => ({ ...NULL, ...HALTUNG[a], ...p });
const bild = (a, p, arme, opt) => ganz(a, p, paar(a === "vorn", arme), opt);
const KAMPF = [W(40, -16, { dy: 5 }), W(40, -16, { dy: 5 })];
const ANGRIFF = a => figVorn(a, { dy: 6, schwanz: [-5, -4], wehen: { amp: 2, phase: 1.5, hoch: 1 } });
const TREFFER = { ...NULL, dy: 1, kopf: [0, -2], lift: [0, 8], knie: [0, 3], spreiz: [-2, 7], wehen: { amp: 2.5, phase: 3, hoch: 2 }, schwanz: [-4, -8] };
const BLITZ = b => stern(b, [52, 60], 9, "fff0a8", "f6c85a");

// Kampf-Stand: Atmen (Schultern 1 px), Schwanz und Schal wie beim Stehen ohne Waffe
const ATEM = [0, 0, 1, 1], SCHWANZ_RUHE = [[0, 0], [-1, 0], [-2, -1], [-1, 0]];
const kampfStand = a => ATEM.map((d, i) => bild(a, figVorn(a, { dy: 5 + d, schwanz: SCHWANZ_RUHE[i], wehen: { amp: 1.2, phase: i * Math.PI / 2, hoch: 0 } }), KAMPF.map(x => ({ ...x, dy: 5 + d }))));

// Kampf-Laufen: Beine Bild für Bild wie beim normalen Laufen, Oberkörper in Kampfhaltung
// 12 Bilder wie beim freien Laufen (lauf_blatt_6.js), aber ohne Becken-Schub: die Arme sitzen fest an den Schultern
const LAUF6 = require("./lauf_blatt_6.js");
const kampfLaufVorn = a => Array.from({ length: 12 }, (_, i) => {
  const l = LAUF6.laufPose(a, i, { kampf: true }).p, dy = l.dy + 3, sw = Math.round(4 * Math.cos(i * Math.PI / 6));
  return bild(a, { ...NULL, dy, kopf: [0, a === "vorn" ? 1 : 0], beine: l.beine, schwanz: l.schwanz, wehen: l.wehen }, KAMPF.map((x, s) => ({ ...x, aus: x.aus + (s ? -sw : sw), dy })));
});

// Angriff: ein Arm schlägt, der andere bleibt an der Hüfte. seiteRechts = welcher Arm (von vorn gesehen) schlägt.
const HUEFTE = W(14, -20);
function angriffVorn(a, schlagRechts) {
  const v = a === "vorn", s = schlagRechts ? 1 : 0, vz = schlagRechts ? -1 : 1;
  const armPaar = (schlag, ruhe) => schlagRechts ? [ruhe, schlag] : [schlag, ruhe];
  const schritt = (t, aus, knick, extra) => {
    const fig = mix(figVorn(a), ANGRIFF(a), t), dy = fig.dy;
    return bild(a, fig, armPaar(W(aus, knick, { dy }), mix(W(40, -16, { dy }), { ...HUEFTE, dy }, Math.min(1, t * 1.5))), extra);
  };
  const bogen = (wie, lang) => ({ extra: (b, hand) => { // Streifen um die Schulter, dort wo die Klinge herkam
    const i = v ? s : 1 - s, sx = i ? 57 : 36, sy = 61, dx = hand[i][0] - sx, dy = hand[i][1] - sy, w = Math.atan2(dy, dx) * 180 / Math.PI, hoch = i ? -1 : 1;
    for (const r of wie) schwungspur(b, [sx, sy], Math.hypot(dx, dy) + r, Math.min(w + hoch * 6, w + hoch * lang), Math.max(w + hoch * 6, w + hoch * lang));
    if (wie.length > 1) stern(b, [Math.round(hand[i][0] - vz * 9), Math.round(hand[i][1])], 5, "ffffff", "ffe296");
  } });
  const treffer = () => { // das freigegebene Trefferbild
    const fig = ANGRIFF(a);
    return bild(a, fig, armPaar(W(48, 8, { dy: 8, dx: 2 * vz }), { ...HUEFTE, dy: 6 }), bogen([8, 13], 48));
  };
  return [schritt(.3, 72, 0), schritt(.7, 106, 20), schritt(1, 126, 30), treffer(), schritt(.8, 18, -12, bogen([9], 70)), schritt(.4, 28, -16, bogen([11], 30))];
}

// Neu (Blatt 4): Schlag in Blickrichtung, 6 Bilder aus den 3 freigegebenen Phasen. Treffer = Bild 4.
const N = require("./angriff_blatt_4.js");
function angriffNeu(a, schlagRechts) {
  const h0 = { ...HALTUNG[a], dy: 5 }, voll = p => ({ ...p, fig: { ...h0, ...p.fig } }), P = N.PHASEN[a].map(voll);
  const ruhe = k => ({ fig: h0, arm: { aus: 40, knick: -16, dx: 0, kurz: 1, dick: 1, mass: 1, vor: false, klinge: k } });
  const zw = (x, y) => mix({ fig: x.fig, arm: x.arm }, { fig: y.fig, arm: y.arm }, .5);
  const seite = schlagRechts === (a === "vorn") ? 1 : 0; // dieselbe Hand von vorn und hinten
  const ph = [zw(ruhe(P[0].arm.klinge), P[0]), P[0], zw(P[0], P[1]), P[1], P[2], zw(P[2], ruhe(P[2].arm.klinge))];
  return ph.map(p => N.bild(a, p, seite));
}

const ziehenVorn = a => {
  const v = a === "vorn", hinein = [W(6, -12, { waffe: false }), W(8, -14, { waffe: false })];
  return [stehen(a), bild(a, { ...NULL, dy: 1 }, hinein), POSEN[a].Ziehen, POSEN[a].Kampf];
};
const trefferVorn = a => [0, .5].map(t => bild(a, mix(TREFFER, figVorn(a), t), mix([W(78, 22, { dy: 1 }), W(55, 20, { dy: 1 })], KAMPF, t), { augen: t ? undefined : false, extra: t ? null : BLITZ }))
  .concat([POSEN[a].Kampf]);

// ---------- Trinken (vorn hält der Arm rechts im Bild, hinten links: dieselbe Hand des Ninja) ----------
const EFFEKT = { rot: "f27a5a", blau: "9ec6e8" };
const funken = (b, farbe, hoch) => [[38, 9, 4], [60, 7, 5], [52, 4, 3], [66, 19, 3], [33, 21, 3]].forEach(([x, y, n]) => stern(b, [x, y + 3 - hoch], hoch ? n - 1 : n, "ffffff", EFFEKT[farbe]));
const effektBilder = (a, farbe) => [0, 3].map(h => { const b = stehen(a); funken(b, farbe, h); return b; });
function trinkenVorn(a, farbe) {
  const v = a === "vorn", spiegel = x => v ? x : 95 - x, hand = v ? 1 : 0;
  const armPaar = arm => v ? [{ aus: 6 }, arm] : [arm, { aus: 6 }];
  const schritt = ([zx, zy], [bx, by], [hx, hy], p = {}, augen) => ganz(a, { ...NULL, ...p }, armPaar(zuZiel(hand, [spiegel(zx), zy])),
    { augen, extra: (b, h) => { assert(Math.hypot(h[hand][0] - spiegel(zx), h[hand][1] - zy) < 3, "Hand erreicht die Flasche nicht");
      flasche(b, [spiegel(bx), by], [spiegel(hx), hy], farbe); griff(b, [spiegel(zx - 1), zy - 1]); } });
  const ohne = ganz(a, { ...NULL }, armPaar(zuZiel(hand, [spiegel(66), 62])));
  return [schritt([66, 76], [68, 87], [65, 70]), schritt([66, 58], [71, 67], [62, 51]), schritt([57, 42], [63, 51], [52, 36], v ? {} : { nacken: 1 }),
    POSEN[a].Trinken && farbe === "rot" ? POSEN[a].Trinken : schritt([57, 41], [63, 49], [52, 35], v ? { kopf: [0, -2] } : { nacken: 2 }, v ? false : undefined),
    ohne, ...effektBilder(a, farbe)];
}

// ================= Seite =================
const figSeite = (p, links_) => { const f = { ...NULL_SEITE, ...p }; return links_ ? { ...f, nah: f.fern, fern: f.nah } : f; };
const sbild = (p, fern, nah, opt = {}) => pose("rechts", p, { hinter: [fern], vor: [nah], ...opt });
const S_KAMPF = { fern: [[54, 56], [62, 68], [72, 66]], nah: [[50, 57], [46, 71], [60, 74]] };
const S_ANGRIFF = { ...HALTUNG.rechts, dy: 6, neig: 9, kopf: [2, 0], nah: { dx: -16, lift: 0, knie: 0 }, fern: { dx: 18, lift: 0, knie: 7 }, schwanz: [-4, -10], wehen: { amp: 2, phase: 1.5, hoch: 2 }, haar: [-4, -3] };
const senke = (arm, d) => arm.map(([x, y]) => [x, y + d]);
const sKampfStand = l => ATEM.map((d, i) => sbild(figSeite({ ...HALTUNG.rechts, dy: 5 + d, schwanz: SCHWANZ_RUHE[i], wehen: { amp: 1.2, phase: i * Math.PI / 2, hoch: 0 }, haar: [[0, 0], [-1, 0], [-1, -1], [0, 0]][i] }, l),
  [senke(S_KAMPF.fern, d), HOCH], [senke(S_KAMPF.nah, d), HOCH]));
const kampfLaufSeite = () => [0, 1, 2, 3].map(i => {
  const l = A.poseSeite(i + 4), dy = l.dy + 3, v = [-3, 0, 4, 0][i];
  return sbild({ ...NULL_SEITE, dy, neig: 6, nah: l.nah, fern: l.fern, schwanz: l.schwanz, wehen: l.wehen, haar: l.haar },
    [senke([[54, 56], [62 - v, 68], [72 - v, 66]], dy - 5), HOCH], [senke([[50, 57], [46 + v, 71], [60 + v, 74]], dy - 5), HOCH]);
});
// Angriff A: naher Arm (freigegeben). Angriff B: ferner Arm, der nahe geht zur Hüfte (neu).
const HIEBWEG = [ // Ellbogen, Hand, Dolch-Stück
  [[44, 62], [42, 48], spiegle(HOCH)], [[36, 52], [34, 38], spiegle(HOCH)], [[38, 46], [40, 32], spiegle(HOCH)],
  [[68, 62], [82, 60], HIEB], [[66, 70], [74, 82], drehe(HOCH)], [[60, 72], [68, 80], drehe(HOCH)]];
const HIEBZEIT = [.3, .7, 1, 1, .8, .4];
function angriffSeite(b_, l) {
  return HIEBWEG.map(([e, h, stueck], i) => {
    const t = HIEBZEIT[i], p = figSeite(mix(figSeite(HALTUNG.rechts), figSeite(S_ANGRIFF), t), l);
    const vorneSchulter = [55, 57], hintenSchulter = [52, 58];
    const huefte = mix(b_ ? S_KAMPF.nah : S_KAMPF.fern, b_ ? [[47, 55], [40, 66], [48, 76]] : [[52, 58], [40, 68], [30, 74]], Math.min(1, t * 1.4));
    const schlag = [b_ ? [54, 56] : vorneSchulter, e, h], st = [b_ ? huefte : schlag, b_ ? stueck : HOCH];
    const fern = b_ ? [schlag, stueck] : [i === 3 ? [hintenSchulter, [40, 68], [30, 74]] : huefte, spiegle(HOCH)];
    const nah = b_ ? [huefte, HOCH] : [schlag, stueck];
    return sbild(p, fern, nah, { extra: i > 3 ? g => schwungspur(g, b_ ? [54, 56] : [55, 57], 30 + (i - 4) * 2, i === 4 ? -30 : 10, i === 4 ? 30 : 40) : i === 3 && b_ ? g => stern(g, [88, 60], 5, "ffffff", "ffe296") : null });
  });
}
const ziehenSeite = () => [stehen("rechts"), sbild({ ...NULL_SEITE, dy: 1 }, [[[50, 52], [50, 67], [53, 80]], null], [[[47, 52], [42, 68], [46, 80]], null]), POSEN.rechts.Ziehen, POSEN.rechts.Kampf];
const S_TREFFER = { dy: 1, neig: -7, nick: .25, nah: { dx: -13, lift: 3, knie: 2 }, fern: { dx: 7, lift: 0, knie: 0 }, schwanz: [6, -10], wehen: { amp: 2.5, phase: 3, hoch: 0 }, haar: [-3, -2] };
const trefferSeite = l => [0, .5].map(t => sbild(figSeite(mix(figSeite(S_TREFFER), figSeite(HALTUNG.rechts), t), l),
  [mix([[44, 51], [57, 55], [68, 46]], S_KAMPF.fern, t), HOCH], [mix([[40, 52], [30, 63], [20, 62]], S_KAMPF.nah, t), t ? HOCH : spiegle(drehe(HOCH))],
  { augen: t ? undefined : false, extra: t ? null : g => stern(g, [57, 58], 9, "fff0a8", "f6c85a") })).concat([sbild(figSeite(HALTUNG.rechts, l), [S_KAMPF.fern, HOCH], [S_KAMPF.nah, HOCH])]);
function trinkenSeite(farbe) {
  const fest = [[[50, 50], [52, 66], [55, 79]], null];
  const schritt = (p, ellbogen, hand, boden, hals, augen) => sbild(figSeite(p), fest, [[[46, 52], ellbogen, hand], null],
    { augen, extra: g => { flasche(g, boden, hals, farbe); griff(g, [hand[0], hand[1] - 2]); } });
  const hinten = { neig: -2, nick: .3, haar: [-3, 1] };
  return [schritt({}, [48, 66], [56, 77], [57, 88], [55, 71]), schritt({}, [57, 66], [66, 57], [70, 66], [60, 50]), schritt({ nick: .1 }, [59, 61], [62, 42], [69, 51], [56, 34]),
    farbe === "rot" ? POSEN.rechts.Trinken : schritt(hinten, [58, 60], [61, 39], [68, 46], [56, 31], false),
    sbild(figSeite({}), fest, [[[47, 52], [56, 66], [63, 62]], null]), ...effektBilder("rechts", farbe)];
}

// ================= Tod und ehrenvoller Abgang =================
const TOD = [STURZ.Sinken, STURZ.Kippen, STURZ.Aufprall, liegen(110), STURZ.Liegen]; // Schwanz schwingt ein Bild nach
const dolchRechts = b => dolch(b, 66, 136);
const ABGANG_UNTEN = [ABGANG_VORN[0], ABGANG_VORN[1],
  (() => { const b = kniend(6, [{ aus: 30, knick: -14, dy: 40 }, { aus: 30, knick: -14, dy: 40 }], null, false, 4); dolchRechts(b); return b; })(),
  ABGANG_VORN[2], ABGANG_VORN[3], kniend(3, haltend, halten, false, 2), ABGANG_VORN[4],
  kniend(10, haltend, halten, false, 10), nieder(99, 66), ABGANG_VORN[5], nieder(115, 89), ABGANG_VORN[6]];
const ABGANG_PROFIL = [ABGANG_SEITE[0], ABGANG_SEITE[1],
  seite({ schulter: [62, 98], hals: [67, 94], kopfGrad: 35, haende: [[68, 118], [76, 130], [68, 120], [81, 134]], amBoden: [[84, 135]] }),
  ABGANG_SEITE[2], ABGANG_SEITE[3], ABGANG_SEITE[4],
  seite({ schulter: [60, 95], hals: [65, 91], kopfGrad: 44, haende: HAND_BAUCH, waffe: [57, 101] }),
  ABGANG_SEITE[5],
  seite({ schulter: [70, 116], huefte: [50, 118], hals: [77, 114], kopfGrad: 75, haende: [[76, 130], [87, 135], [68, 130], [80, 136]], amBoden: [[94, 135]] }),
  ABGANG_SEITE[6]];

// ================= Zusammenstellen =================
// [Name, ms je Bild, Trefferbild, Wiederholen]
const ABLAUF = [
  ["kampfStand", [220, 220, 220, 220], null, true], ["kampfLauf", [110, 110, 110, 110], null, true] /* nur die Bildzahl der Seite; Laufen hängt an der Strecke, nicht an der Zeit */,
  ["angriffA", [70, 70, 90, 110, 80, 90], 3, false], ["angriffB", [70, 70, 90, 110, 80, 90], 3, false],
  ["ziehen", [90, 90, 110, 110], null, false], ["treffer", [120, 90, 90], null, false],
  ["trinkenRot", [120, 100, 100, 260, 120, 140, 160], null, false], ["trinkenBlau", [120, 100, 100, 260, 120, 140, 160], null, false],
  ["tod", [200, 140, 140, 160, 600], null, false], ["abgang", null, null, false]];
const vornHinten = a => ({ kampfStand: kampfStand(a), kampfLauf: kampfLaufVorn(a), angriffA: angriffNeu(a, true), angriffB: angriffNeu(a, false), ziehen: ziehenVorn(a), treffer: trefferVorn(a), trinkenRot: trinkenVorn(a, "rot"), trinkenBlau: trinkenVorn(a, "blau"), tod: [POSEN[a].Sinken, ...TOD.slice(1)] });
const ANSICHT = {
  unten: { ...vornHinten("vorn"), abgang: ABGANG_UNTEN },
  oben: vornHinten("hinten"),
  seite: { kampfStand: sKampfStand(false), kampfLauf: kampfLaufSeite(), angriffA: angriffSeite(false, false), angriffB: angriffSeite(true, false), ziehen: ziehenSeite(), treffer: trefferSeite(false), trinkenRot: trinkenSeite("rot"), trinkenBlau: trinkenSeite("blau"), tod: TOD, abgang: ABGANG_PROFIL },
  seite_links: { kampfStand: sKampfStand(true), ziehen: ziehenSeite().slice(0, 3).concat([sKampfStand(true)[0]]), angriffA: angriffSeite(false, true), angriffB: angriffSeite(true, true), treffer: trefferSeite(true) }
};

// ---------- Prüfen ----------
const gleich = (x, y, was) => assert(x.every((c, i) => c === y[i]), was + " weicht vom freigegebenen Bild ab");
for (const [v, a] of [["unten", "vorn"], ["oben", "hinten"], ["seite", "rechts"]]) {
  gleich(ANSICHT[v].kampfStand[0], POSEN[a].Kampf, v + " Kampfhaltung");
  gleich(ANSICHT[v].ziehen[2], POSEN[a].Ziehen, v + " Ziehen");
  gleich(ANSICHT[v].treffer[0], POSEN[a].Treffer, v + " Treffer");
  gleich(ANSICHT[v].treffer[2], ANSICHT[v].kampfStand[0], v + " Ende Treffer");
}
gleich(ANSICHT.seite.angriffA[3], POSEN.rechts.Angriff, "Seite Trefferbild");
// Laufen: Stiefel genau wie beim Laufen ohne Waffe, sonst rutschen die Füße
const laufbild = { unten: i => LAUF6.lauf("vorn", i, { kampf: true }), oben: i => LAUF6.lauf("hinten", i, { kampf: true }), seite: i => D.rechts(A.poseSeite(i + 4)) };
for (const [v, male] of Object.entries(laufbild)) for (let i = 0; i < ANSICHT[v].kampfLauf.length; i++) {
  const alt = male(i), neu = ANSICHT[v].kampfLauf[i];
  let n = 0; alt.forEach((c, k) => { if (c === "120a18" && Math.floor(k / 96) > 128) { n++; assert(neu[Math.floor(k / 96) * B + k % 96 + 48] === c, v + " Bild " + i + ": Sohle anders als beim Laufen"); } });
  assert(n > 10, "keine Sohle gefunden");
}

for (const [v, abl] of Object.entries(ANSICHT)) for (const n of ["ziehen", "treffer"]) if (abl[n]) gleich(abl[n][abl[n].length - 1], abl.kampfStand[0], v + " Ende " + n);
for (const [v, abl] of Object.entries(ANSICHT)) for (const [n, liste] of Object.entries(abl)) liste.forEach((b, s) => b.forEach(c => assert(!c || K.palette.has(c) || Object.values(EFFEKT).includes(c), v + " " + n + " " + s + ": fremde Farbe " + c)));

// ---------- Speichern ----------
const daten = { zelle: [B, H], fuss: [96, 140], ablauf: {}, reihen: {} };
for (const [name, ms, hit, loop] of ABLAUF) daten.ablauf[name] = { ms: ms || Array(ANSICHT.seite[name].length).fill(170), treffer: hit, schleife: loop };
daten.ablauf.abgang.msUnten = Array(ABGANG_UNTEN.length).fill(170);
for (const [v, abl] of Object.entries(ANSICHT)) {
  const namen = Object.keys(abl), spalten = Math.max(...namen.map(n => abl[n].length));
  const out = { w: spalten * B * 2, h: namen.length * H * 2, d: Buffer.alloc(spalten * B * 2 * namen.length * H * 2 * 4) };
  daten.reihen[v] = {};
  namen.forEach((n, z) => {
    daten.reihen[v][n] = [z, abl[n].length];
    const soll = n === "abgang" && v === "unten" ? daten.ablauf.abgang.msUnten : daten.ablauf[n].ms;
    if (n !== "kampfLauf") assert.strictEqual(abl[n].length, soll.length, v + " " + n + ": Bildzahl passt nicht zu den Dauern");
    abl[n].forEach((b, s) => b.forEach((c, k) => {
      if (!c) return;
      const x = k % B, y = Math.floor(k / B);
      assert(x > 0 && x < B - 1 && y < H, v + " " + n + " " + s + " stößt an den Rand");
      const f = Buffer.from(c + "ff", "hex"), px = (s * B + x) * 2, py = (z * H + y) * 2;
      for (const [u, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) f.copy(out.d, ((py + w) * out.w + px + u) * 4);
    }));
  });
  schreibe(path.join(__dirname, "../grafik/ninja_kampf_" + v + ".png"), out);
  console.log(v.padEnd(12), namen.map(n => n + " " + abl[n].length).join(", "));
}
fs.writeFileSync(path.join(__dirname, "../animdaten.js"), "// Erzeugt von zeichnen/kampf_animation.js, nicht von Hand ändern.\nvar ANIM = " + JSON.stringify(daten) + ";\nif (typeof module !== \"undefined\") module.exports = ANIM;\n");
console.log("fertig: spiel/grafik/ninja_kampf_*.png und spiel/animdaten.js");

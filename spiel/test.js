// Aufruf: node spiel/test.js
const assert = require("assert"), fs = require("fs"), path = require("path");
Object.assign(global, require("./engine.js"));
const { augenZeile, neuerHeld, bewegeHeld, heldBild, blickNach, TEMPO, TEMPO_RENNEN } = require("./held.js");
const W = require("./welt.js"), P = require("./pfad.js"), { sortiere } = require("./licht.js");

const lauf = (ein, sek, h = neuerHeld(480, 300)) => { for (let i = 0; i < sek * 60; i++) bewegeHeld(h, ein, 1 / 60); return h; };
assert(Math.abs(lauf({ rechts: true }, 1).x - (480 + TEMPO)) < 0.01);
const schraeg = lauf({ rechts: true, unten: true }, 0.5); // schräg nicht schneller
assert(Math.abs(Math.hypot(schraeg.x - 480, schraeg.y - 300) - TEMPO / 2) < 0.01);
const l = lauf({ links: true }, 1);
assert(l.blick === "links");
assert.strictEqual(lauf({ oben: true }, 0.1, l).blick, "oben");
assert.strictEqual(lauf({ links: true, unten: true }, 0.1, l).blick, "links");
assert(!lauf({}, 0.1, l).laeuft);
assert.strictEqual(faktor(1920, 1080, 1), 2);
assert.strictEqual(faktor(400, 300, 1), 400 / 960); // kleines Fenster: verkleinern, nichts abschneiden

// Blickrichtung flackert nicht um 45 Grad
let blick = "rechts"; const folge = [];
for (let i = 0; i < 20; i++) { blick = blickNach(blick, 1, i % 2 ? 1.05 : 0.95); folge.push(blick); }
assert(folge.every(b => b === "rechts"), folge.join());
// Rennen: R schaltet um, ist schneller, Ausdauer geht leer und erholt sich
const r = neuerHeld(0, 300);
lauf({ rennen: true, rechts: true }, 1, r);
assert(r.rennt && Math.abs(r.x - TEMPO_RENNEN) < 0.01 && r.ausdauer < 0.85);
lauf({ rechts: true }, 6, r); assert(!r.rennt, "leer: wieder gehen");
lauf({}, 8, r); assert(r.ausdauer === 1);
// Laufbild hängt an der Strecke; an der Wand steht er
assert(heldBild(lauf({ rechts: true }, 0.5)).spalte >= 4);
const wand = neuerHeld(480, 300);
for (let i = 0; i < 30; i++) bewegeHeld(wand, { rechts: true }, 1 / 60, () => false);
assert(!wand.laeuft && heldBild(wand).spalte < 4);

// Laufzyklus vorn/hinten: 12 Bilder auf demselben Zyklus wie die Seite (4 x SCHRITT_PX), alle kommen vor, von hinten führt das andere Bein
{
  const { laufBild, SCHRITT_PX, LAUF_GEWICHT } = require("./held.js"), ZY = SCHRITT_PX * 4;
  for (const an of ["unten", "oben"]) {
    const gesehen = new Set(); let letzte = -1, springt = 0;
    for (let d = 0; d < ZY * 2; d += .5) { const n = laufBild(d, an); gesehen.add(n); if (n !== letzte && n !== (letzte + 1) % 12 && letzte >= 0) springt++; letzte = n; }
    assert(gesehen.size === 12 && !springt, an + ": alle 12 Bilder in Reihenfolge");
  }
  assert(laufBild(0, "unten") === 0 && laufBild(.05, "oben") === 6 && laufBild(ZY / 2, "oben") === 0, "Phase: oben ist ein halber Zyklus versetzt");
  assert(laufBild(0, "seite") === 0 && laufBild(SCHRITT_PX * 5, "seite") === 1);
  assert(Math.abs(LAUF_GEWICHT.reduce((p, q) => p + q) - 12.6) < 1e-9, "Gewichte passen zu 12.6 in held.js");
  const { lies } = require("./zeichnen/png.js");
  for (const [n, sp, ze] of [["unten", 16, 6], ["oben", 16, 6], ["seite", 8, 3], ["uebergang_unten", 4, 13], ["uebergang_oben", 4, 13], ["uebergang_seite", 4, 5]]) { const p = lies("grafik/ninja_lauf_" + n + ".png"); assert(p.w === 96 * 2 * sp && p.h === 144 * 2 * ze, "Streifen " + n + " " + p.w + "x" + p.h); }
  const h = neuerHeld(100, 100); h.laeuft = true; h.rennt = true; h.strecke = 20; h.blick = "unten";
  assert(heldBild(h).zeile === 3 && heldBild({ ...h, blick: "rechts" }).zeile === 0, "Renn-Zeile nur vorn/hinten");
  // Anlauf und Auslauf: jedes Bild der Reihe nach, dann Stehen; antippen und kurzes Stocken springen nicht
  for (const [taste, a, ab] of [["unten", "unten", 7], ["oben", "oben", 13], ["rechts", "seite", 5]]) {
    const u = neuerHeld(0, 0, () => .5), folge = (ein, n) => { const l = []; for (let i = 0; i < n; i++) { bewegeHeld(u, ein, 1 / 60); const b = heldBild(u), k = b.ansicht + b.zeile + "," + b.spalte; if (k !== l[l.length - 1]) l.push(k); } return l; };
    const g = { [taste]: true }, ue = "uebergang_" + a;
    assert.deepStrictEqual(folge(g, 11).slice(0, 5), [0, 1, 2, 3].map(i => ue + "0," + i).concat(a + "0," + ab), "Anlauf " + a);
    const st = folge({}, 24); assert.deepStrictEqual(st.slice(0, 4).map(k => k.split(",")[1]), ["0", "1", "2", "3"], "Auslauf " + a); assert(st[0].startsWith(ue) && st[4].startsWith(a + "0,"), "nach dem Auslauf stehen");
    folge(g, 1); assert.strictEqual(folge({}, 1)[0].split(",")[1], "2", "antippen: Fuß war kaum oben");
    folge({}, 30); folge(g, 20); const vor = u.strecke; folge({}, 1); folge(g, 1); assert(u.strecke > vor && u.strecke < vor + 6, "kurzes Stocken läuft im selben Schritt weiter");
  }
}

// Blinzeln: alle 2 bis 5 Sekunden, Ablauf offen-halb-zu-halb-offen
for (const z of [0, 0.999]) {
  const h = neuerHeld(480, 300, () => z), starts = [], augen = [];
  let vorher = 0;
  for (let i = 0; i < 1200; i++) {
    bewegeHeld(h, {}, 1 / 60);
    const a = augenZeile(h);
    if (a && !vorher) starts.push(h.zeit);
    if (a !== vorher) augen.push(a);
    vorher = a;
  }
  const pause = starts[1] - starts[0];
  assert(pause > 2 && pause < 5.3, "Pause " + pause);
  assert.deepStrictEqual(augen.slice(0, 4), [1, 2, 1, 0]);
}

// ---------- Welt ----------
assert(W.KARTE.length === W.WELT_H && W.KARTE.every(z => z.length === W.WELT_B));
assert(W.frei(W.START.x, W.START.y), "Start ist frei");
// Jedes Ding und jede feste Kachel sperrt
for (const d of W.DINGE_ORTE) { const a = W.ABDRUCK[d.art]; assert(!W.frei(d.x + (a[0] + a[2]) / 2, d.y + (a[1] + a[3]) / 2), d.art + " sperrt nicht"); }
for (let y = 0; y < W.WELT_H; y++) for (let x = 0; x < W.WELT_B; x++) if (W.FEST[W.KARTE[y][x]]) assert(!W.frei((x + .5) * 48, (y + .5) * 48));
// Fußabdrücke überschneiden sich nicht und liegen nicht im Wasser oder in der Klippe
const kasten = W.DINGE_ORTE.map(d => { const a = W.ABDRUCK[d.art]; return { art: d.art, l: d.x + a[0], o: d.y + a[1], r: d.x + a[2], u: d.y + a[3] }; });
kasten.forEach((a, i) => {
  for (const b of kasten.slice(i + 1)) if (!(a.art === b.art && (a.art === "zaun" || a.art === "hecke"))) assert(!(a.r > b.l && a.l < b.r && a.u > b.o && a.o < b.u), a.art + " in " + b.art + " bei " + a.l / 48 + "," + a.o / 48);
  for (let y = Math.floor(a.o / 48); y <= Math.floor((a.u - 1) / 48); y++) for (let x = Math.floor(a.l / 48); x <= Math.floor((a.r - 1) / 48); x++) assert(!W.FEST[W.kachel(x, y)], a.art + " auf " + W.kachel(x, y) + " bei " + x + "," + y);
});

// ---------- Wegfindung ----------
const gitter = P.baueGitter(W.frei, W.WELT_B * 48, W.WELT_H * 48), start = W.START;
const pfadOk = (von, weg) => { let a = von; for (const p of weg) { assert(P.sichtfrei(W.frei, a, p), "Weg durch Hindernis bei " + p.x + "," + p.y); a = p; } return a; };
for (const [name, x, y] of [["Hochebene", 12, 2], ["Haustür", 6, 17.6], ["hinter dem Haus", 6, 10.5], ["über die Brücke", 31, 19], ["Wald", 36, 20], ["am Teich", 15, 25], ["hinter der Hecke", 3, 22]]) {
  const ende = pfadOk(start, P.findePfad(gitter, start, { x: x * 48, y: y * 48 }));
  assert(Math.hypot(ende.x - x * 48, ende.y - y * 48) < 1, name + " nicht erreicht: " + ende.x / 48 + "," + ende.y / 48);
}
const ufer = pfadOk(start, P.findePfad(gitter, start, { x: 20 * 48, y: 25.5 * 48 })); // Klick mitten in den Teich
assert(W.frei(ufer.x, ufer.y) && Math.hypot(ufer.x - 20 * 48, ufer.y - 25.5 * 48) < 4 * 48, "endet am Ufer");
// Der Held kommt auf dem Weg wirklich an (um das Haus herum)
const geher = neuerHeld(start.x, start.y);
geher.weg = P.findePfad(gitter, geher, { x: 6 * 48, y: 10.5 * 48 });
for (let i = 0; i < 1200 && geher.weg.length; i++) { bewegeHeld(geher, {}, 1 / 60, W.frei); assert(W.frei(geher.x, geher.y)); }
assert(Math.hypot(geher.x - 6 * 48, geher.y - 10.5 * 48) < 2, "nicht angekommen: " + geher.x + "," + geher.y);
// Eine Kachel breite Lücke ist passierbar, ein dünner Zaun nicht
const luecke = (x, y) => x > 14 && x < 466 && y > 14 && y < 466 && !(y + 2 > 240 && y - 14 < 252 && !(x - 14 >= 192 && x + 14 <= 240));
const durch = P.findePfad(P.baueGitter(luecke, 480, 480), { x: 100, y: 100 }, { x: 100, y: 400 });
assert(Math.hypot(durch[durch.length - 1].x - 100, durch[durch.length - 1].y - 400) < 1, "Lücke nicht gefunden");
const zaun = (x, y) => x > 14 && x < 466 && y > 14 && y < 466 && !(y + 2 > 240 && y - 14 < 244);
assert(P.findePfad(P.baueGitter(zaun, 480, 480), { x: 100, y: 100 }, { x: 100, y: 400 }).every(p => p.y < 240), "durch den Zaun");

// Kamera: folgt, bleibt in der Welt, ganze Pixel
assert.deepStrictEqual(W.kamera({ x: 0, y: 0 }, 960, 540), { x: 0, y: 0 });
assert.deepStrictEqual(W.kamera({ x: 9999, y: 9999 }, 960, 540), { x: W.WELT_B * 48 - 960, y: W.WELT_H * 48 - 540 });
assert.deepStrictEqual(W.kamera({ x: 960.4, y: 700.6 }, 960, 540), { x: 480, y: 371 });

// Zeichenreihenfolge: wer weiter unten steht, liegt davor; das Original bleibt unverändert
const liste = [{ y: 9, n: "a" }, { y: 2, n: "b" }, { y: 5, n: "c" }];
assert.strictEqual(sortiere(liste).map(d => d.n).join(""), "bca");
assert.strictEqual(liste[0].n, "a");
// Alle Skripte teilen sich einen Namensraum: kein Name doppelt
const namen = {};
// ---------- Kampf ----------
Object.assign(global, require("./held.js"), P, { ANIM: require("./animdaten.js") });
const K = require("./kampf.js");
const neu = () => { const h = K.ruesteHeld(neuerHeld(500, 500)), lage = K.neueLage(() => .5); return [h, lage]; };
const laufe = (h, lage, sek, ein = {}, gegner = true) => { for (let i = 0; i < sek * 60; i++) { K.heldTakt(h, lage, ein, 1 / 60); if (gegner) K.gegnerTakt(lage, h, 1 / 60); K.effektTakt(lage, 1 / 60); } };
{ // Klick auf Gegner: hinlaufen, ziehen, genau ein Schlag, Schaden erst im Trefferbild
  const [h, lage] = neu(), g = K.neuerGegner("skelett", 700, 500, 0); lage.gegner.push(g); h.ziel = g;
  let gezogen = false, schlaege = 0, vorher = g.leben, beimTreffer = null;
  for (let i = 0; i < 180; i++) {
    K.heldTakt(h, lage, {}, 1 / 60);
    if (h.akt && h.akt.rolle === "ziehen") gezogen = true;
    if (g.leben < vorher) { schlaege++; vorher = g.leben; beimTreffer = h.akt.bild; }
  }
  assert(gezogen && h.waffe && schlaege === 1 && beimTreffer === ANIM.ablauf.angriffA.treffer && !h.ziel, "Schlag " + [gezogen, schlaege, beimTreffer]);
  laufe(h, lage, 6, {}, false);
  assert(!h.waffe && !h.akt, "Waffe weggesteckt");
}
{ // Gedrückt halten: abwechselnd beide Dolche, bis das Skelett tot ist; Wrack verschwindet
  const [h, lage] = neu(), g = K.neuerGegner("skelett", 560, 500, 0); lage.gegner.push(g); h.ziel = g;
  const rollen = new Set();
  for (let i = 0; i < 600 && !g.tot; i++) { K.heldTakt(h, lage, { haelt: true }, 1 / 60); if (h.akt) rollen.add(h.akt.rolle); }
  assert(g.tot && rollen.has("angriffA") && rollen.has("angriffB"), [...rollen].join());
  laufe(h, lage, 10);
  assert.strictEqual(lage.gegner.length, 0);
}
{ // Gruppe nimmt wahr, umringt und schadet; Tod und Wiederbelebung
  const [h, lage] = neu(); h.heim = { x: 100, y: 100 };
  K.neueGruppe(lage, "skelett", 650, 500, 4);
  laufe(h, lage, 4);
  assert(h.leben < 100, "kein Schaden");
  const links = lage.gegner.some(g => g.x < h.x), rechts = lage.gegner.some(g => g.x > h.x), ueber = lage.gegner.some(g => g.y < h.y - 10), unter = lage.gegner.some(g => g.y > h.y + 10);
  assert(links && rechts && (ueber || unter), "nicht umringt");
  assert(!lage.gegner.some(g => g.y > h.y + 25 && Math.abs(g.x - h.x) < 40), "einer steht direkt vor dem Ninja");
  K.heldSchaden(h, lage, 999); assert(h.tot && h.akt.name === "tod");
  laufe(h, lage, 6);
  assert(!h.tot && h.leben > 90 && h.x === 100, "nicht wiederbelebt");
}
{ // Ein Gegner über dem Helden kommt zur Ruhe und dreht sich nicht hin und her
  const [h, lage] = neu(); h.leben = 1e9; const g = K.neuerGegner("skelett", 500, 430, -Math.PI / 2); lage.gegner.push(g);
  laufe(h, lage, 3);
  let dreht = 0, geht = 0, alt = g.spiegel;
  for (let i = 0; i < 300; i++) { g.pause = 9; laufe(h, lage, 1 / 60); if (g.spiegel !== alt) dreht++; alt = g.spiegel; if (g.geht > 0) geht++; }
  assert(dreht === 0 && geht < 30, "zappelt: " + dreht + " Drehungen, " + geht + " Bilder in Bewegung");
}
{ // Treffer mit leeren Händen: danach bleibt die Waffe draußen
  const [h, lage] = neu(); K.heldSchaden(h, lage, 20); laufe(h, lage, 1);
  assert(h.waffe && !h.akt);
}
{ // Trank mitten im Schlag: wird sofort getrunken, aber nicht doppelt
  const [h, lage] = neu(); K.starteAkt(h, "angriffA"); assert(K.trinke(h, "rot") && h.akt.rolle === "trinkenRot" && !K.trinke(h, "rot"));
}
{ // Trinken heilt erst beim Schlucken; links nimmt das Blatt mit getauschten Beinen
  const [h, lage] = neu(); h.leben = 20;
  assert(K.trinke(h, "rot")); laufe(h, lage, .1); assert(h.leben < 21);
  laufe(h, lage, 2); assert(h.leben > 60 && !h.akt);
  assert.deepStrictEqual([K.animBild("kampfStand", "links", 0).blatt, K.animBild("kampfLauf", "links", 0).blatt, K.animBild("abgang", "oben", 0).blatt, K.animBild("tod", "oben", 0).blatt], ["seite_links", "seite", "seite", "oben"]);
}

// ---------- Beute, Stufen, Fertigkeiten ----------
const B = require("./beute.js");
Object.assign(global, K, B);
const St = require("./stufen.js");
const ganz = () => { const h = neuerHeld(500, 500); h.besitz = B.neuerBesitz(); St.ruesteStufen(h); K.ruesteHeld(h); St.rechneBonus(h); return h; };
{ // Inventar: nichts überlappt, voll ist voll, Anlegen ändert die Werte, Ablegen wieder zurück
  const h = ganz(), z = () => .4;
  let n = 0; while (B.insInventar(h.besitz, B.neuesDing(z, 1, "koerper"))) n++;
  assert.strictEqual(n, 5, "2x3 passt fünfmal in 10x4");
  for (const a of h.besitz.inventar) assert(a.x + a.ding.b <= 10 && a.y + a.ding.h <= 4);
  const vor = K.werte(h).ruestung;
  assert(B.legeAn(h.besitz, h.besitz.inventar[0])); St.rechneBonus(h);
  assert(K.werte(h).ruestung > vor);
  assert(B.legeAb(h.besitz, "koerper")); St.rechneBonus(h);
  assert.strictEqual(K.werte(h).ruestung, vor);
  assert.strictEqual(B.neuesDing(() => .99, 2).selten, 2);
  assert(Object.keys(B.neuesDing(() => .99, 2, "kopf").werte).length >= 3, "selten hat mehrere Werte");
}
{ // Gold beim Drüberlaufen, Trank in den freien Gürtelplatz
  const h = ganz(), lage = K.neueLage(() => .1), g = K.neuerGegner("skelett", 500, 500, 0);
  h.besitz.guertel[2] = null;
  B.lasseFallen(lage, g);
  assert.strictEqual(lage.beute.length, 3);
  h.hol = lage.beute.find(b => b.art === "ding");
  for (const b of lage.beute) { h.x = b.x; h.y = b.y; B.beuteTakt(lage, h, .1); if (lage.beute.some(x => x === h.hol)) continue; }
  assert(h.besitz.gold > 0 && h.besitz.guertel[2] && h.besitz.guertel[2].art === "trank");
}
{ // Stufe, Attribute, Fertigkeiten
  const h = ganz(), lage = K.neueLage(() => .5);
  St.gibErfahrung(h, St.epBis(1) + St.epBis(2), lage);
  assert.deepStrictEqual([h.stufe, h.ep, h.punkte, h.fpunkte], [3, 0, 10, 3]);
  const leben = K.werte(h).leben;
  assert(St.verteile(h, "vitalitaet") && K.werte(h).leben === leben + 4);
  assert(!St.lerne(h, "wirbel"), "erst der Vorgänger");
  assert(St.lerne(h, "doppelschnitt") && St.lerne(h, "wirbel") && h.rechts === "doppelschnitt");
  h.rechts = "wirbel";
  const a = K.neuerGegner("skelett", 560, 500, 0), b = K.neuerGegner("skelett", 440, 500, 0); lage.gegner.push(a, b);
  const mana = h.mana;
  assert(St.nutzeFertigkeit(h, lage, null) && h.mana === mana - 12);
  for (let i = 0; i < 40; i++) K.heldTakt(h, lage, {}, 1 / 60);
  assert(a.leben < a.max && b.leben < b.max && !h.schlag, "Wirbel trifft beide");
}

// Treffer hält kurz an, aber nur kurz
{ const lage = K.neueLage(() => .5), [h] = neu(), g = K.neuerGegner("skelett", 550, 500, 0); lage.gegner.push(g); K.gegnerSchaden(lage, g, 5, false, h); let n = 0; while (K.haelt_an(lage, 1 / 60) && n < 60) n++; assert(n >= 2 && n <= 5, "Stopp " + n); }
// Speichern und Laden; kaputte Stände ändern nichts
{ const Sp = require("./speicher.js"), a = ganz(); a.stufe = 4; a.besitz.gold = 77; a.attr.staerke = 3; a.x = 321;
  const b = ganz(); assert(Sp.ladeSpielstand(b, Sp.spielstand(a)));
  assert.deepStrictEqual([b.stufe, b.besitz.gold, b.attr.staerke, b.x], [4, 77, 3, 321]);
  for (const kaputt of [null, "", "{", "{}", JSON.stringify({ v: 1, stufe: 9 }), Sp.spielstand(a).replace('"gold":77', '"gold":"viel"')]) { const c = ganz(); assert(!Sp.ladeSpielstand(c, kaputt) && c.stufe === 1 && c.besitz.gold === 0, "angenommen: " + kaputt); }
}
for (const f of ["engine", "kacheln", "licht", "welt", "pfad", "held", "animdaten", "bewegung", "kampf", "beute", "stufen", "speicher", "hud", "menue", "spiel", "selbsttest"]) {
  for (const m of fs.readFileSync(path.join(__dirname, f + ".js"), "utf8").matchAll(/^(?:function\s+|var\s+)(\w+)/gm)) {
    assert(!namen[m[1]], m[1] + " doppelt: " + namen[m[1]] + " und " + f); namen[m[1]] = f;
  }
}
console.log("alle Tests ok");
// Der Ordner spiel muss allein laufen: alle Gegnerbilder liegen in spiel/grafik
for (const [, n] of require("fs").readFileSync(__dirname + "/kampf.js", "utf8").matchAll(/bild: "([^"]+)"/g)) require("assert")(require("fs").existsSync(__dirname + "/grafik/gegner_" + n + ".png"), "Gegnerbild fehlt: " + n);

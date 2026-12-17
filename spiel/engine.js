// Grundgerüst: Canvas, ganzzahlige Skalierung, fester Zeitschritt, Eingabe.
var BREITE = 960, HOEHE = 540, KACHEL = 48, SCHRITT = 1 / 60;

var TASTEN = {
  ArrowUp: "oben", KeyW: "oben", ArrowDown: "unten", KeyS: "unten",
  ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts",
  Space: "aktion", Enter: "aktion", KeyJ: "aktion", KeyR: "rennen"
};

// Größter ganzzahliger Faktor in echten Bildschirmpixeln. Ist das Fenster kleiner als das Spiel, wird verkleinert statt abgeschnitten.
function faktor(fensterB, fensterH, dpr) {
  var k = Math.min(fensterB * dpr / BREITE, fensterH * dpr / HOEHE);
  return k < 1 ? k : Math.floor(k);
}

function starte(canvas, aktualisiere, zeichne) {
  var ctx = canvas.getContext("2d"), ein = {}, gedrueckt = {}, letzte = null, rest = 0;

  function passeAn() {
    var dpr = window.devicePixelRatio || 1, k = faktor(innerWidth, innerHeight, dpr);
    canvas.style.width = BREITE * k / dpr + "px";
    canvas.style.height = HOEHE * k / dpr + "px";
  }
  // Pro Aktion die gehaltenen Tasten merken: W und Pfeil-hoch gleichzeitig dürfen sich nicht aufheben.
  function taste(e, unten) {
    var a = TASTEN[e.code];
    if (!a || unten && (e.ctrlKey || e.metaKey || e.altKey)) return; // Loslassen immer annehmen
    e.preventDefault();
    gedrueckt[a] = gedrueckt[a] || {};
    if (unten) gedrueckt[a][e.code] = true; else delete gedrueckt[a][e.code];
    ein[a] = Object.keys(gedrueckt[a]).length > 0;
  }
  addEventListener("keydown", function (e) { taste(e, true); });
  addEventListener("keyup", function (e) { taste(e, false); });
  addEventListener("blur", function () { gedrueckt = {}; for (var a in ein) ein[a] = false; });
  addEventListener("resize", passeAn);
  passeAn();

  function bild(jetzt) {
    if (letzte !== null) rest += Math.min(0.25, (jetzt - letzte) / 1000); // Deckel: nach Tab-Wechsel nicht nachrasen
    letzte = jetzt;
    while (rest >= SCHRITT) { aktualisiere(ein, SCHRITT); rest -= SCHRITT; }
    ctx.imageSmoothingEnabled = false;
    zeichne(ctx);
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}

if (typeof module !== "undefined") module.exports = { faktor: faktor, BREITE: BREITE, HOEHE: HOEHE };

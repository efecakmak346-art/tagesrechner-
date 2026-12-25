// Esc-Menü (hält das Spiel an), Tab-Karte (Entdecktes bleibt sichtbar) und kleine Klänge aus dem Rechner (keine Dateien).
var pause = false, karteOffen = false, tonAn = true, klangKern = null;
var entdeckt = []; // je Kachel: schon gesehen?
var KARTE_FARBEN = { ".": "#5a9a4a", F: "#7ab45a", ":": "#2e6440", m: "#2e6440", ",": "#c4a468", K: "#7a5a3e", T: "#8a8694", W: "#3678b0", b: "#96704a" };

function merkeGesehen(h) {
  var cx = Math.floor(h.x / 48), cy = Math.floor(h.y / 48);
  for (var y = cy - 7; y <= cy + 7; y++) for (var x = cx - 10; x <= cx + 10; x++)
    if (x >= 0 && y >= 0 && x < WELT_B && y < WELT_H && (x - cx) * (x - cx) / 100 + (y - cy) * (y - cy) / 49 <= 1) entdeckt[y * WELT_B + x] = true;
}
// Aufgedeckte Karte als Zeichenkette für den Spielstand
function karteAlsText() { var s = ""; for (var i = 0; i < WELT_B * WELT_H; i++) s += entdeckt[i] ? "1" : "0"; return s; }
function karteAusText(s) { for (var i = 0; i < s.length; i++) if (s.charAt(i) === "1") entdeckt[i] = true; }
function maleKarte(ctx, h, lage, b, hoehe) {
  var z = Math.floor(Math.min((b - 120) / WELT_B, (hoehe - 160) / WELT_H)), x0 = Math.round((b - z * WELT_B) / 2), y0 = 56;
  kasten(ctx, x0, y0, z * WELT_B, z * WELT_H, "#0e0c14");
  for (var y = 0; y < WELT_H; y++) for (var x = 0; x < WELT_B; x++) if (entdeckt[y * WELT_B + x]) { ctx.fillStyle = KARTE_FARBEN[KARTE[y][x]] || "#5a9a4a"; ctx.fillRect(x0 + x * z, y0 + y * z, z, z); }
  function punkt(wx, wy, farbe, g) { ctx.fillStyle = "#17141f"; ctx.fillRect(x0 + wx / 48 * z - g / 2 - 1, y0 + wy / 48 * z - g / 2 - 1, g + 2, g + 2); ctx.fillStyle = farbe; ctx.fillRect(x0 + wx / 48 * z - g / 2, y0 + wy / 48 * z - g / 2, g, g); }
  DINGE_ORTE.forEach(function (d) { if (d.art === "haus" && entdeckt[Math.floor((d.y - 24) / 48) * WELT_B + Math.floor(d.x / 48)]) punkt(d.x, d.y - 100, "#b83e38", z * 4); });
  lage.gegner.forEach(function (o) { if (!o.tot && entdeckt[Math.floor(o.y / 48) * WELT_B + Math.floor(o.x / 48)]) punkt(o.x, o.y, "#f2e9d8", 5); });
  punkt(h.x, h.y, "#ff7a2a", 8);
  kasten(ctx, b / 2 - 80, y0 - 34, 160, 22); txt(ctx, "Karte   (Tab)", b / 2, y0 - 18, hudStil.titel, 15, true);
}
var HILFE = [["Klick", "laufen, angreifen, aufheben"], ["Shift+Klick", "stehen und schlagen"], ["Rechtsklick", "Fertigkeit"], ["1 – 4", "Trank aus dem Gürtel"], ["I  C  T", "Inventar, Werte, Fertigkeiten"], ["F1 – F3", "Fertigkeit wählen"], ["Tab", "Karte"], ["Alt", "alle Namen am Boden"], ["R", "rennen"], ["Rad  +  −", "Zoom"], ["M", "Ton an/aus"], ["H K P N", "Test: Treffer, Tod, Abgang, Stufe"], ["G", "Test: Schlag, dreht je 90°"]];
var MENUE = [["weiter", "Weiter"], ["ton", "Ton"], ["neu", "Neu anfangen"]], neuSicher = false;
function maleMenue(ctx, b, hoehe) {
  ctx.fillStyle = "rgba(10,8,16,.55)"; ctx.fillRect(0, 0, b, hoehe);
  var x = b / 2 - 340, y = hoehe / 2 - 150;
  kasten(ctx, x, y, 260, 200);
  kasten(ctx, x + 290, y, 390, 34 + HILFE.length * 20); txt(ctx, "Tasten", x + 485, y + 20, hudStil.titel, 14, true);
  HILFE.forEach(function (z, i) { txt(ctx, z[0], x + 302, y + 44 + i * 20, hudStil.titel, 12); txt(ctx, z[1], x + 418, y + 44 + i * 20, hudStil.text, 12); });
  klickFeld(0, 0, b, hoehe, { art: "flaeche" });
  txt(ctx, "Pause", x + 130, y + 28, hudStil.titel, 18, true);
  MENUE.forEach(function (m, i) {
    var yy = y + 48 + i * 48, s = m[0] === "ton" ? "Ton: " + (tonAn ? "an" : "aus") + "  (M)" : m[0] === "neu" && neuSicher ? "Wirklich? Alles weg" : m[1];
    kasten(ctx, x + 20, yy, 220, 34, hudStil.feld); txt(ctx, s, x + 130, yy + 22, "#f2e9d8", 14, true);
    klickFeld(x + 20, yy, 220, 34, { art: "menue", name: m[0] });
  });
}
function menueWahl(name) {
  if (name === "weiter") pause = false;
  if (name === "ton") tonAn = !tonAn;
  if (name === "neu") { if (!neuSicher) { neuSicher = true; return; } speichern = false; try { localStorage.removeItem(SPEICHER); } catch (e) {} location.reload(); }
  neuSicher = false;
}

// ---------- Klänge ----------
function weckeTon() { // Browser erlaubt Ton erst nach einem Klick oder Tastendruck
  if (!klangKern && window.AudioContext) klangKern = new AudioContext();
  if (klangKern && klangKern.state === "suspended") klangKern.resume();
}
function piep(von, bis, dauer, art, laut, spaeter) {
  var t = klangKern.currentTime + (spaeter || 0), o = klangKern.createOscillator(), g = klangKern.createGain();
  o.type = art; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  o.connect(g).connect(klangKern.destination); o.start(t); o.stop(t + dauer);
}
var KLAENGE = {
  schwung: function () { piep(900, 300, .09, "triangle", .04); },
  treffer: function () { piep(220, 70, .1, "square", .07); },
  krit: function () { piep(320, 60, .2, "sawtooth", .1); piep(900, 500, .08, "square", .04); },
  aua: function () { piep(160, 90, .18, "sawtooth", .09); },
  gold: function () { piep(1300, 1300, .05, "square", .04); piep(1750, 1750, .09, "square", .04, .06); },
  trank: function () { piep(300, 700, .25, "sine", .09, .25); },
  stufe: function () { [523, 659, 784, 1046].forEach(function (f, i) { piep(f, f, .16, "square", .06, i * .11); }); }
};
var klangZuletzt = null;
// Hört zu, was gerade passiert ist: neue Zahlen über den Figuren und ein neuer Ablauf beim Ninja
function klingen(lage, h) {
  var toene = {};
  lage.zahlen.forEach(function (z) {
    if (z.gehoert) return;
    z.gehoert = true;
    var s = String(z.wert);
    toene[s.indexOf("Stufe") === 0 ? "stufe" : s.indexOf("Gold") > 0 ? "gold" : z.farbe === "#ff6a5a" ? "aua" : z.gross ? "krit" : "treffer"] = true;
  });
  if (h.akt !== klangZuletzt) { klangZuletzt = h.akt; if (h.akt && /^angriff/.test(h.akt.rolle)) toene.schwung = true; if (h.akt && /^trinken/.test(h.akt.rolle)) toene.trank = true; }
  if (tonAn && klangKern) Object.keys(toene).forEach(function (n) { KLAENGE[n](); });
  return Object.keys(toene);
}

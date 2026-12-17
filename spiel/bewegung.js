// Gang, Angriff und Tod der Gegner entstehen aus ihrem einen Bild per Programm. Mehrere Varianten zum Aussuchen.
var GANG_ARTEN = { wippen: "Wippen und Schwanken", beine: "Beine abwechselnd", huepfen: "Hüpfen (gestaucht und gestreckt)", schweben: "Schweben" };
var TOD_ARTEN = { fallen: "Umfallen", zerfallen: "In Teile zerfallen", aufloesen: "Zusammensinken und auflösen" };

// Halbe Größe, je Art einmal; "weiss" ist der Umriss fürs Blinken
function wesenBild(img) {
  var c = leinwand(120, 120), w = leinwand(120, 120), g = c.getContext("2d"), v = w.getContext("2d");
  g.imageSmoothingEnabled = v.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0, 120, 120);
  v.drawImage(c, 0, 0); v.globalCompositeOperation = "source-in"; v.fillStyle = "#fff"; v.fillRect(0, 0, 120, 120);
  return { normal: c, weiss: w };
}
// Zeichnet mit dem Fußpunkt bei (0, 0). o: {zustand, t, tot, geht, platz, spiegel, blink}
function maleWesen(g, b, o, zeit, gang, tod, ausholen) {
  var bild = o.blink > 0 ? b.weiss : b.normal, seite = o.spiegel ? -1 : 1, dreh = 0, dx = 0, dy = 0, sx = 1, sy = 1, takt = zeit * 9 + o.platz, beine = false;
  g.save();
  if (o.tot) return maleTod(g, b, o, tod, seite), g.restore();
  if (o.zustand === "holt_aus") { dreh = -seite * .22 * Math.min(1, o.t / ausholen * 1.6); dy = -2; }
  else if (o.zustand === "erholt" && o.t < .16) { dx = seite * 16; dreh = seite * .25; }
  else if (o.zustand === "getroffen") { dx = Math.round(Math.sin(o.t * 90) * 3); dreh = -seite * .1; }
  else if (gang === "schweben") { dy = -14 - Math.round(Math.sin(zeit * 3 + o.platz) * 7); dreh = o.geht > 0 ? seite * .1 : 0; }
  else if (gang === "huepfen" && o.geht > 0) { var h = Math.abs(Math.sin(takt * .7)); dy = -Math.round(h * 18); sy = .85 + h * .3; sx = 1.15 - h * .25; }
  else if (gang === "beine" && o.geht > 0) { beine = true; dy = -Math.round(Math.abs(Math.cos(takt)) * 2); }
  else if (o.geht > 0) { dy = -Math.round(Math.abs(Math.sin(takt)) * 5); dreh = Math.sin(takt) * .07; }
  else { dy = Math.round(Math.sin(zeit * 3 + o.platz)); if (gang === "huepfen") sy = 1 + Math.sin(zeit * 3 + o.platz) * .03; }
  g.translate(dx, dy); g.rotate(dreh); g.scale(seite * sx, sy);
  if (!beine) g.drawImage(bild, -60, -113);
  else { // unteres Viertel in zwei Hälften: ein Bein hebt sich, das andere trägt
    var hebt = Math.round(Math.max(0, Math.sin(takt)) * 7), hebt2 = Math.round(Math.max(0, -Math.sin(takt)) * 7);
    g.drawImage(bild, 0, 86, 60, 34, -60, -27 - hebt, 60, 34); g.drawImage(bild, 60, 86, 60, 34, 0, -27 - hebt2, 60, 34);
    g.drawImage(bild, 0, 0, 120, 88, -60, -113, 120, 88);
  }
  g.restore();
}
function maleTod(g, b, o, art, seite) {
  var ende = o.t > 7 ? Math.max(0, (9 - o.t) / 2) : 1, dunkel = 1;
  g.globalAlpha = ende;
  if (art === "zerfallen") { // Kacheln des Bildes fliegen auseinander und bleiben liegen
    var t = Math.min(o.t, .55);
    for (var j = 0; j < 5; j++) for (var i = 0; i < 4; i++) {
      var n = i + j * 4, hoch = 113 - (j * 24 + 12), vx = (i - 1.5) * 34 + Math.sin(n * 7.3) * 30, x = -48 + i * 24 + vx * t, y = Math.min(-8 - (n * 5) % 11, -hoch - 60 * t + 600 * t * t);
      g.save(); g.translate(Math.round(x + 12), Math.round(y)); g.rotate(Math.sin(n * 3.1) * 2.5 * t / .55);
      g.drawImage(b.normal, i * 24 + 12, j * 24, 24, 24, -12, -12, 24, 24); g.restore();
    }
  } else if (art === "aufloesen") { // sinkt ein, Zeile für Zeile verschwindet
    var p = Math.min(1, o.t / .7);
    for (var z = 0; z < 120; z += 3) {
      if (((z * 37) % 100) / 100 < p * .65) continue;
      g.drawImage(b.normal, 0, z, 120, 3, -60 + Math.round(Math.sin(z) * p * 14), -Math.round((113 - z) * (1 - p * .8)), 120, 3);
    }
  } else {
    g.translate(0, -Math.round(14 * Math.min(1, o.t * 4)));
    g.rotate(-seite * Math.min(1, Math.floor(o.t * 14) / 4) * Math.PI / 2);
    g.scale(seite, 1); g.drawImage(o.blink > 0 ? b.weiss : b.normal, -60, -113);
    g.globalAlpha = ende * .35; g.globalCompositeOperation = "multiply"; g.drawImage(b.normal, -60, -113);
  }
}

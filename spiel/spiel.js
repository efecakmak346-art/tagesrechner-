// Start: Platzhalter-Boden und der Held. Die Welt kommt in Schritt 2.
var held = neuerHeld(BREITE / 2, HOEHE / 2 + 60), fehlt = null, aktionBis = 0;
var bilder = ladeHeld(function (datei) { fehlt = datei; });

function zeichneBoden(ctx) {
  for (var y = 0; y < HOEHE; y += KACHEL) {
    for (var x = 0; x < BREITE; x += KACHEL) {
      ctx.fillStyle = (x + y) / KACHEL % 2 ? "#4a8f4a" : "#529a52";
      ctx.fillRect(x, y, KACHEL, KACHEL);
    }
  }
}

starte(document.getElementById("bild"), function (ein, dt) {
  bewegeHeld(held, ein, dt);
  if (ein.aktion) aktionBis = held.zeit + 0.2;
}, function (ctx) {
  zeichneBoden(ctx);
  zeichneHeld(ctx, held, bilder);
  ctx.font = "16px monospace";
  ctx.fillStyle = "#fff";
  ctx.fillText("Pfeile/WASD: laufen   Leertaste: Aktion", 12, 24);
  if (held.zeit < aktionBis) ctx.fillText("Aktion!", held.x + 36, held.y - 130); // Test-Anzeige bis Schritt 3
  if (fehlt) ctx.fillText("Bild fehlt: " + fehlt, 12, 48);
});

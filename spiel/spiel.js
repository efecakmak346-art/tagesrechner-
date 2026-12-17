// Start: Welt, Held und Kamera.
var held = neuerHeld(START.x, START.y), fehlt = null;
var bilder = ladeHeld(function (datei) { fehlt = datei; });
var weltBild = malWelt();

starte(document.getElementById("bild"), function (ein, dt) {
  bewegeHeld(held, ein, dt, frei);
}, function (ctx) {
  var k = kamera(held);
  ctx.drawImage(weltBild, -k.x, -k.y);
  ctx.save();
  ctx.translate(-k.x, -k.y);
  zeichneHeld(ctx, held, bilder);
  ctx.restore();
  ctx.font = "16px monospace";
  ctx.fillStyle = "#fff";
  ctx.fillText("Pfeile/WASD: laufen", 12, 24);
  if (fehlt) ctx.fillText("Bild fehlt: " + fehlt, 12, 48);
});

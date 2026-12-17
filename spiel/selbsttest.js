// index.html?selbsttest=1: schickt künstliche Klicks und Tasten durch das echte Spiel und schreibt das Ergebnis in den Titel.
if (new URLSearchParams(location.search).has("selbsttest")) (function pruefe() {
  if (!welt || !hudFelder.length) return setTimeout(pruefe, 100);
  var fehler = [];
  function ok(wahr, was) { if (!wahr) fehler.push(was); }
  function maustaste(art, x, y, knopf) { // x, y in Spielfläche
    var r = canvas.getBoundingClientRect();
    (art === "mousedown" ? canvas : window).dispatchEvent(new MouseEvent(art, { clientX: r.left + x * r.width / canvas.width, clientY: r.top + y * r.height / canvas.height, button: knopf || 0, bubbles: true, cancelable: true }));
  }
  function taste(code, key) { var e = new KeyboardEvent("keydown", { code: code, key: key || code, cancelable: true }); var frei_ = window.dispatchEvent(e); window.dispatchEvent(new KeyboardEvent("keyup", { code: code, key: key || code })); return frei_; }
  function klick(x, y, knopf) { maustaste("mousedown", x, y, knopf); maustaste("mouseup", x, y, knopf); }
  function neu() { neuesSpiel(); lage.gegner = []; lage.gruppen = []; held.x = START.x; held.y = START.y; held.weg = []; held.akt = null; held.ziel = null; zeichne(canvas.getContext("2d")); }

  ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "Tab"].forEach(function (c) { ok(!taste(c), c + " nicht abgefangen"); });
  ok(!taste("AltLeft", "Alt"), "Alt nicht abgefangen");

  [1, .5, 2].forEach(function (z) {
    neu(); zoom = z;
    lage.gegner.push(neuerGegner("skelett", held.x + 150, held.y + 20, 0));
    zeichne(canvas.getContext("2d"));
    var g = lage.gegner[0];
    klick((g.x - cam.x) * zoom, (g.y - 60 - cam.y) * zoom);
    ok(held.ziel === g, "Klick auf Gegner bei Zoom " + z);
  });
  zoom = 1;

  neu(); klick(700, 250); ok(held.weg.length > 0, "Klick auf den Boden");
  neu(); taste("KeyI"); zeichne(canvas.getContext("2d")); klick(BREITE - 200, 200);
  ok(!held.weg.length, "Klick ins Inventar lässt den Ninja nicht laufen");
  taste("KeyI"); zeichne(canvas.getContext("2d"));
  var f = hudFelder.filter(function (f) { return f.art === "guertel" && f.i === 0; })[0];
  klick(f.x + 10, f.y + 10); ok(held.akt && held.akt.rolle === "trinkenRot" && !held.weg.length, "Klick auf den Gürtel trinkt");
  ["KeyC", "KeyT"].forEach(function (c) { taste(c); }); ok(offen.baum && !offen.werte, "C und T"); taste("Escape"); ok(!offen.baum && !offen.werte, "Esc schließt");

  // Zeit je Bild mit vielen Gegnern (Chrome ohne Grafikkarte, also kein echter FPS-Wert)
  neu(); neueGruppe(lage, "skelett", held.x + 120, held.y, 8, frei);
  var t0 = performance.now(), n = 120;
  for (var i = 0; i < n; i++) { takt({}, 1 / 60); zeichne(canvas.getContext("2d")); }
  var ms = (performance.now() - t0) / n;
  document.title = (fehler.length ? "FAIL " + fehler.join("; ") : "PASS") + " | ms je Bild: " + ms.toFixed(1) + " | backen ms: " + messung.backen;
})();

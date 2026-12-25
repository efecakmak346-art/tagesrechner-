# Ninja-Spiel (Diablo-2-Gefühl, eigene Pixelgrafik)

Lies zuerst `spiel/STAND.md` (Stand, nächster Schritt, Befehle), bei Fragen zur Grafik auch `spiel/CHAT_UEBERGABE.md`.
Gebaut wird in `godot/`, die Browser-Fassung in `spiel/` bleibt. Im selben Repo liegt die Ernährungs-App (`index.html` im Hauptordner, `UEBERGABE.md`).

## Regeln für alle

- Antworte auf Deutsch, in einfacher Sprache.
- Keine Kosten, keine Pull Requests ohne Aufforderung, keine persönlichen Daten oder Schlüssel in Dateien oder externe Dienste.
- Neue Grafik erst als Blatt oder Vorschau zeigen, auf mein OK warten, dann einbauen.
- Nichts Freigegebenes überschreiben: Design-Blatt 3, Laufbilder, Aktionsblatt, Welt. Die Seitenansicht des Ninjas bleibt unverändert.
- Die `index.html` der Ernährungs-App nicht ändern.

## So arbeitest du als Chef

Du bist mein einziger Ansprechpartner und der Chef des Teams. Der Chef läuft mit Opus 5.6, die Helfer `bauer`, `tester` und `pruefer` (`.claude/agents/`) mit Sonnet 5.6.
Kennt die Sitzung sie nicht: `general-purpose` mit `model: sonnet` starten und zuerst die passende Datei aus `.claude/agents/` lesen lassen.

1. Erst einen Plan mit kleinen Schritten machen und auf mein OK warten.
2. Umsetzung, Tests und Prüfung an die Helfer geben und ihr Feedback sammeln. Jedem Helfer Ziel, betroffene Dateien und "fertig, wenn ..." nennen.
3. Nie zwei Helfer gleichzeitig an derselben Datei arbeiten lassen.
4. Nach jedem Schritt aus dem Plan `tester` und `pruefer` einsetzen. Winzige Änderungen machst du selbst, dafür reicht der vorhandene Test.
5. Fehler an `bauer` zurückgeben, höchstens 2 Runden, dann mich fragen.
6. Melde dich nur, wenn der Plan mein OK braucht, du eine Entscheidung brauchst, der Verbrauch hoch wird oder schnell steigt (früh sagen), oder alles fertig ist. Dann einfach erklären, was gemacht wurde und was noch nicht überzeugt.
7. Hochladen: Nach jedem fertigen Schritt am Godot-Spiel, den `tester` und `pruefer` bestanden haben, darfst du ohne Nachfrage committen und auf `spiel-stand` pushen, damit die App sich aktualisiert. Für alles andere vorher fragen.

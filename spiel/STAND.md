# Stand (zuerst lesen)

Auftrag vom Nutzer (abwesend bis ca. 20 Uhr): selbstständig weiterarbeiten, kleine Etappen, oft committen (nie pushen), diese Datei aktuell halten.

## Aufgaben
- [x] A: Zwischenbilder (Angriff, Ziehen, Treffer, Tod, Seppuku, Trinken, Kampf-Stehen/-Laufen). `zeichnen/kampf_animation.js`
- [x] B: ins Spiel einbauen (Klick auf Gegner, Trefferbild = Schaden, Wegstecken, Testtasten)
- [x] C: Skelett (Wahrnehmen, Verfolgen, Angriff, Reaktion, Tod/Wrack, Balken, Zahlen, Gruppen die umringen)
- [x] D: HUD (Kugeln, Gürtel 1–4, Fertigkeitenleiste, Erfahrungsleiste)
- [x] E: Gold, Gegenstände (weiß/blau/gelb/goldbraun), Inventar, Ausrüstung, Beute
- [x] F: Stufen, Attribute, Fertigkeitenbaum mit 6 Fertigkeiten
- [ ] Teil 2: Vorschläge in `vorschlaege/` + `VORSCHLAEGE.md` (HUD, Fenster, Gegner, Biome)
- [ ] Verbesserungsphase bis mindestens 20:00 (mit `date` prüfen), dann Abschlussbericht in STAND.md und Chat

Zusatz vom Nutzer: NICHT vor 20:00 aufhören. Nach Teil 2: Liste "Verbesserungen" anlegen (nach Wirkung sortiert, meckernder Spieler), je ein kleiner Punkt: testen, committen, abhaken. Nur Eigenes ändern; an Freigegebenem nur Vorschläge. Messen: Bilder pro Sekunde, Konsole, Speichern/Laden, Alt/Tab/F1-F8, Tod, Trinken im Kampf, Zoom, kleines Fenster.

## Regeln (vom Nutzer)
Nichts Freigegebenes überschreiben (Design-Blatt, Laufbilder, Aktionsblatt, Welt). `index.html` der App nicht ändern. Kein Push/PR, nichts bezahlen, keine persönlichen Daten in Dateien/Dienste, nichts installieren außer lokal für Tests. Höchstens 2 andere Versuche, dann weiter und hier notieren. Design-Fragen nur vorschlagen. Sparsam mit dem Nutzungslimit. Alles auf Deutsch, einfache Sprache. `PROMPT_SPIEL.md` gilt weiter.

## Testen
- Animationen: Doppelklick `spiel\zeichnen\kampf_vorschau.html`
- Spiel: Doppelklick `spiel\index.html`
- Prüfen: `node spiel/test.js`

## Offene Fragen
- Gürteltasche sitzt in Rückansicht und Profil rechts auf der falschen Seite (auch in den Laufbildern). Nicht geändert.

## Commits
- siehe `git log`: 318a98a (Schritt 1), 2a412be (Aktionsblatt), fdc5ae1 + 1e781c5 (Teil A), danach B+C
- Weck-Aufgabe (Cron): b0a9fc42 (am Ende löschen)

## Zum Prüfen (nur per Auge geprüft)
- Kopfform und Schal-nicht-im-Gesicht in den Zwischenbildern
- Testtasten im Spiel: 1/2 Trank, H Treffer, K Tod, P Abgang; Demo ohne Maus: `index.html?demo=kampf&t=2`

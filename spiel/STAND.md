# Erledigt: Feedback Punkt 1 (Angriff vorn/hinten in Blickrichtung)

Blatt `zeichnen/ninja_angriff_blatt_4.png` vom Nutzer freigegeben (18.12.) und eingebaut: `angriffNeu` in `kampf_animation.js` (6 Bilder aus den 3 Phasen, Treffer Bild 4, Zeiten unverändert, `kurz/dick/mass` in `WEICH`). `angriff_blatt_4.js` exportiert jetzt PHASEN/bild. Seite unverändert. Testtaste **G** im Spiel: dreht je 90° (oben, rechts, unten, links) und schlägt ohne Gegner. `node spiel/test.js` ok. **Noch vom Nutzer im Spiel anzusehen** (Taste G, dann echter Gegner, auch schräg: Blick kommt aus blickNach).
Bekannt schwach: Ausschwingen von hinten (Bild 5) ist kurz; Zwischenbild 3 vorn zeigt den Arm waagerecht.

## GitHub
Branch `spiel-stand` ist gepusht (Stand bis zum Abschlussbericht, neutrale Autor-Adresse). Alte lokale Commits tragen die private E-Mail: vor einem Push des Arbeitsbranches den Nutzer fragen. Die Änderungen von heute sind nicht committet.

# Abschlussbericht (17.12., 20:02)

**Fertig:** Animationen des Ninjas, Kampf, Skelett-Gruppen, Anzeige unten, Beute und Inventar, Stufen mit 6 Fertigkeiten, Design-Vorschläge (`VORSCHLAEGE.md`). Tests bestehen. Alles committet, nichts gepusht.

**In der Verbesserungsphase geändert:** Browser fängt F-Tasten/Tab nicht mehr ab; Gegner zappeln nicht und verdecken den Ninja weniger; Trank geht auch mitten im Schlag; kleines Fenster und Zoom sauber; Speichern/Laden; Pause-Menü, Karte, Shift-Angriff, Klänge; Klickring, härtere Treffer, Todes-Text, Stufen-Lichtring; Kachel-Blatt je Biom.

**Offen:** Stadt, Händler, Heilerin, Wegpunkte, Stadtportal, weitere Zonen und Bosse (Schritte 6–7); Touch (Schritt 8); Blockchance und Widerstände; Ausrüstung verändert das Aussehen nicht; beim Tod bleibt die Ausrüstung nicht am Todesort; Anzeige, Gegner und Biome sind vorläufig.

**Deine Entscheidungen (`VORSCHLAEGE.md`):** 1. Optik unten (Empfehlung B), 2. Fenster (Pergament), 3. Gang/Tod je Gegner, 4. Biome A/B, 5. neue Effekte behalten oder nicht, 6. Gürteltasche auf die richtige Seite setzen?

**Start:** Doppelklick auf `spiel\index.html`. **Zuerst testen:** `index.html?neu=1`, zum Skelett laufen und angreifen (gedrückt halten), Trank mit 1, Beute anklicken, I / C / T, K (Tod), Seite neu laden. Danach `zeichnen\kampf_vorschau.html` für die Animationen.

# Stand (zuerst lesen)

Auftrag vom Nutzer (abwesend bis ca. 20 Uhr): selbstständig weiterarbeiten, kleine Etappen, oft committen (nie pushen), diese Datei aktuell halten.

## Aufgaben
- [x] A: Zwischenbilder (Angriff, Ziehen, Treffer, Tod, Seppuku, Trinken, Kampf-Stehen/-Laufen). `zeichnen/kampf_animation.js`
- [x] B: ins Spiel einbauen (Klick auf Gegner, Trefferbild = Schaden, Wegstecken, Testtasten)
- [x] C: Skelett (Wahrnehmen, Verfolgen, Angriff, Reaktion, Tod/Wrack, Balken, Zahlen, Gruppen die umringen)
- [x] D: HUD (Kugeln, Gürtel 1–4, Fertigkeitenleiste, Erfahrungsleiste)
- [x] E: Gold, Gegenstände (weiß/blau/gelb/goldbraun), Inventar, Ausrüstung, Beute
- [x] F: Stufen, Attribute, Fertigkeitenbaum mit 6 Fertigkeiten
- [x] Teil 2: `VORSCHLAEGE.md` (HUD, Fenster, Gegner, Biome)
- [x] Verbesserungsphase bis 20:00, Abschlussbericht (unten)

Zusatz vom Nutzer: NICHT vor 20:00 aufhören. Nach Teil 2: Liste "Verbesserungen" anlegen (nach Wirkung sortiert, meckernder Spieler), je ein kleiner Punkt: testen, committen, abhaken. Nur Eigenes ändern; an Freigegebenem nur Vorschläge. Messen: Bilder pro Sekunde, Konsole, Speichern/Laden, Alt/Tab/F1-F8, Tod, Trinken im Kampf, Zoom, kleines Fenster.

## Regeln (vom Nutzer)
Nichts Freigegebenes überschreiben (Design-Blatt, Laufbilder, Aktionsblatt, Welt). `index.html` der App nicht ändern. Kein Push/PR, nichts bezahlen, keine persönlichen Daten in Dateien/Dienste, nichts installieren außer lokal für Tests. Höchstens 2 andere Versuche, dann weiter und hier notieren. Design-Fragen nur vorschlagen. Sparsam mit dem Nutzungslimit. Alles auf Deutsch, einfache Sprache. `PROMPT_SPIEL.md` gilt weiter.

## Testen
Alles per Doppelklick; Parameter in der Adresszeile anhängen.
- Spiel: `spiel\index.html` (Tasten: Esc)
  - `?neu=1` von vorn anfangen · `?zoom=0.75` · `?b=1280&h=720` Bildgröße · `?schleier=0.5` Dunst
  - `?hud=a|b|c` Optik der Anzeige · `?stopp=0` ohne Einfrieren beim Treffer
  - `?gruppen=neu` neue Gegner · `?gang=wippen|beine|huepfen|schweben` · `?tod=fallen|zerfallen|aufloesen`
  - `?demo=kampf|trank|tod|abgang|fenster|beute&t=2` Vorführung ohne Maus (speichert nicht)
  - `?selbsttest=1` Ergebnis im Tab-Titel
- Animationen: `spiel\zeichnen\kampf_vorschau.html`
- Vorschläge: `spiel\VORSCHLAEGE.md`, `spiel\vorschlaege\gegner.html`, `spiel\vorschlaege\biome.html?b=wald&v=a` (`&blatt=1` Kachel-Blatt)
- Prüfen: `node spiel/test.js`

## Offene Fragen
- Gürteltasche sitzt in Rückansicht und Profil rechts auf der falschen Seite (auch in den Laufbildern). Nicht geändert.

## Commits
- siehe `git log`: 318a98a (Schritt 1), 2a412be (Aktionsblatt), fdc5ae1 + 1e781c5 (Teil A), danach B+C
- Weck-Aufgaben nach dem Bericht gelöscht. Nichts gepusht.

## Zum Prüfen (nur per Auge geprüft)
- Kopfform und Schal-nicht-im-Gesicht in den Zwischenbildern
- Testtasten im Spiel: 1/2 Trank, H Treffer, K Tod, P Abgang; Demo ohne Maus: `index.html?demo=kampf&t=2`

## Verbesserungen (nach Wirkung auf das Spielgefühl, von oben abarbeiten)
- [x] 1. F1–F8 und Tab fängt der Browser ab (F5 lädt neu = alles weg). Immer unterdrücken.
- [x] 2. Gegner spiegeln sich im Ring hin und her und zappeln (jede Bewegung < 1 px zählt als Gang).
- [x] 3. Treffer mit leeren Händen zeigt kurz Dolche, danach sind sie weg.
- [x] 4. Schrift (Namen, Zahlen, Schilder) zerbricht beim Zoom 0,5/0,75.
- [x] 5. Trank-Taste im Kampf geht verloren, während ein Schlag läuft.
- [x] 6. Gegner verdecken den Ninja (Platz direkt unter ihm).
- [x] 7. Fenster kleiner als 960×540 schneidet Kugeln und Gürtel ab.
- [x] 8. Fenster überlappen (Baum über Inventar, Hilfetext über Fenstern).
- [x] 9. Selbsttest `index.html?selbsttest=1` für Maus, Tasten, Zoom; Zeit je Bild messen.
- [x] 10. Schadenszahl und Gegnername liegen übereinander.
- [x] 11. Speichern und Laden (fehlt ganz; beim Neuladen ist alles weg).
- [x] 12. Kachel-Blatt je Biom (beschriftete Kacheln und Dinge mit Ninja), nicht nur eine Szene.
- [x] 13. VORSCHLAEGE.md: Gang B ist ein Ausschnitt-Trick, keine "echten" Laufbilder.
- [x] 14. Gegner neu (`?gruppen=neu`) im Spiel noch nicht angesehen.
- [x] 15. Shift = auf der Stelle angreifen; Esc-Menü; Tab-Karte (stehen in PROMPT_SPIEL).
- [x] 16. Ton (Treffer, Gold, Stufe) per WebAudio, ohne Dateien, abschaltbar.
- [x] 17. Neue Gegner sind alle gleich groß (Fledermaus so groß wie ein Geist).
- Messung 17.12. (Chrome ohne Grafikkarte, echtes Tempo): 60 Bilder/s, längstes Bild 17 ms, Zeichnen 5 ms; Welt vorbereiten ca. 0,9 s. Selbsttest: `index.html?selbsttest=1` (Ergebnis im Tab-Titel). Speichern: alle 3 s und beim Schließen; `?neu=1` fängt neu an.
- [x] 18. Aufgedeckte Karte geht beim Neuladen verloren.
- [x] 20. Klick auf den Boden gibt keine Rückmeldung; Zeiger zeigt nicht, ob Gegner/Sache anklickbar ist.
- [x] 21. Treffer wirken weich: kurzes Einfrieren bei Treffern, größere Funken.
- [x] 22. Beim Tod steht nichts da; man weiß nicht, dass man wieder aufsteht.
- [x] 23. Rechtsklick ohne gelernte Fertigkeit/ohne Mana tut stumm nichts.
- [x] 24. Zwei Hilfezeilen oben wirken wie ein Testbild; Tasten gehören ins Pause-Menü.
- [x] 25. Stufenaufstieg ist nur Text; ein sichtbarer Lichtring fehlt.
- [x] 26. Gegner hinter Baumkronen sind unsichtbar.
- [x] 19. (Probelauf im Zeitraffer: 12 Skelette in ~35 s, kein Tod; Balance ok.)
- Übergänge gemessen: Stehen → Ziehen ist pixelgleich (alle Richtungen). Kampf-Stehen → Kampf-Laufen springt der Oberkörper um 2 px (Laufschritt federt anders) – beim Testen ansehen. Beim Laufen verschwinden die Dolche nach 4 s ohne Wegsteck-Animation (so gewollt, damit man nicht stehen bleibt).
- Unter 960×540 wird das Bild verkleinert; kleine Schrift ist dann schlecht lesbar (Grenze, kein Fehler).
- [x] 27. Skelette schieben sich stark übereinander (Mindestabstand vergrößern).
- Durchgang mit echter Maus/Tastatur (13:10): Laufen, Kampf, Trank im Kampf, Gold/Trank aufheben, Stufe, Punkte, Fertigkeit, Tod, Aufstehen, Neuladen – alles ging, keine Fehler. Ausrüstung fiel dabei nicht (Zufall), Anlegen ist nur im Test geprüft. Nach Neuladen stehen alle Gegner wieder da.

## Verbesserungen (Nachtrag)
- [x] 28. Rote Schadenszahl des Ninjas seitlich versetzt.

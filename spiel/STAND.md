# Eingebaut (25.12., Nutzer testet): Blatt 7 – Loslaufen und Anhalten ohne Sprung

Freigegeben mit "Blatt 7 einbauen". Dateien: `zeichnen/start_stopp_blatt_7.js` erzeugt `grafik/ninja_lauf_uebergang_{unten,oben,seite}.png` (4 Spalten; Zeile 0 Anlauf, Zeile 1 + i Auslauf aus Laufbild i), Blatt `ninja_start_stopp_blatt_7.png`, Vorschau `start_stopp_vorschau_7.html`. `held.js`: `anlaufBild`, `AUSLAUF`; die Strecke fängt beim Loslaufen im Minus an, nach dem Anhalten bleibt sie stehen, bis der Auslauf fertig ist. Bestehende Bilder unverändert.
Nicht gemacht: eigene Übergänge fürs Rennen (nutzt die normalen) und mit Dolchen (springt noch). Kein Blinzeln während der Übergänge. Seite: beim Anhalten im großen Schritt rutscht der vordere Fuß etwas zurück.

# Erledigt (18.12., Nutzer testet): Feedback Punkt 2 – Laufen vorn/hinten

Blatt 6 freigegeben und eingebaut. Dateien: `zeichnen/lauf_blatt_6.js` (Zyklus, 12 Bilder, `laufPose/lauf`), `animation.js` (Streifen unten/oben jetzt 16 Spalten × 6 Zeilen: Stehen 0-3, Laufen 4-15; Zeilen 3-5 = Rennen), `kampf_animation.js` (kampfLauf vorn/hinten 12 Bilder, Seite 4), `held.js` (`laufBild`, `ZYKLUS_PX` = 4×SCHRITT_PX, `LAUF_GEWICHT`; oben ist einen halben Zyklus versetzt, damit die Phase zur Seite passt), `spiel.js` (`schrittStaub`: Körnchen/Halme beim Rennen, Demo `?demo=lauf|rennen&blick=…`). Tests ok, Selbsttest PASS.
**Gerade Stiefel überall (vorn/hinten):** `GERADE` in `design3.js` (false = alte Stiefel). Das gilt auch fürs Stehbild und alle Kampfbilder; die freigegebenen Blätter (PNG) sind nicht neu erzeugt.
Nicht gemacht: Fußabdrücke beim Schritt (Wunsch "wenn ohne Ruckeln"), Schatten im Bild, Rennen mit weiterer Schrittlänge (Phase muss zur Seite passen; Rennen = höhere Schritte, Oberkörper 1 px tiefer, größere Armweite).
Bekannt: Becken-Schub biegt Beine leicht.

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

Auftrag vom Nutzer (abwesend bis ca. 20 Uhr): selbstständig weiterarbeiten, kleine Etappen, oft committen (Hochladen: siehe `CLAUDE.md`), diese Datei aktuell halten.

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
Nichts Freigegebenes überschreiben (Design-Blatt, Laufbilder, Aktionsblatt, Welt). `index.html` der App nicht ändern. Commit und Push: siehe `CLAUDE.md`. Kein PR, nichts bezahlen, keine persönlichen Daten in Dateien/Dienste, nichts installieren außer lokal für Tests. Höchstens 2 andere Versuche, dann weiter und hier notieren. Design-Fragen nur vorschlagen. Sparsam mit dem Nutzungslimit. Alles auf Deutsch, einfache Sprache. `PROMPT_SPIEL.md` gilt weiter.

## Testen
Alles per Doppelklick; Parameter in der Adresszeile anhängen.
- Spiel: `spiel\index.html` (Tasten: Esc)
  - `?neu=1` von vorn anfangen · `?zoom=0.75` · `?b=1280&h=720` Bildgröße · `?schleier=0.5` Dunst
  - `?hud=a|b|c` Optik der Anzeige · `?stopp=0` ohne Einfrieren beim Treffer
  - `?gruppen=neu` neue Gegner · `?gang=wippen|beine|huepfen|schweben` · `?tod=fallen|zerfallen|aufloesen`
  - `?demo=kampf|trank|tod|abgang|fenster|beute|lauf|rennen&t=2` (lauf/rennen: `&blick=oben|unten|links|rechts`, `&waffe=1`) Vorführung ohne Maus (speichert nicht)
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

## Godot-Test und Werkzeuge
- Ziel des Nutzers: ein herunterladbares Spiel. `godot/` ist ein erster Test (Godot 4.8: Ninja läuft über die Wiese, Windows-Export). Ob die .exe unter Windows startet, ist noch offen. Selbsttest: `godot --path godot -s test.gd`.
- Browser-Zoom auch mit dem Mausrad. `node spiel/zeichnen/eine_datei.js ziel.html` baut die Ein-Datei-Fassung (private Online-Seite), `node spiel/zeichnen/godot_wiese.js` den Wiesenboden für Godot.
- Arbeitsweise mit Helfern steht in `CLAUDE.md`. Nächster Schritt: Level-Plan.

## Umbau auf Blick über Eck (wie Diablo 2, eigene Grafik, bisheriger Pixelstil)
Vom Nutzer gewünscht und als Plan freigegeben. Gebaut wird in `godot/`; die Browser-Fassung bleibt.
1. Vorschaubild (`zeichnen/iso_vorschau_8.js`) – freigegeben
2. Schräger Boden, Laufen per Klick/WASD, Kamera – fertig
3. Ninja in 8 Richtungen (Blatt `zeichnen/ninja_schraeg_blatt_8.png` freigegeben, Laufstreifen `zeichnen/schraeg_lauf_9.js`) – fertig, Urteil des Nutzers zum Laufen steht aus
4. Häuser und Mauern – fertig: Welt aus `welt.json` (erzeugt von `zeichnen/godot_welt.js`), Sperren, Durchsichtigkeit, Klick = Wegsuche, Halten = direkt zum Zeiger. Urteil des Nutzers steht aus. Bekannt: selten zuckt der Blick kurz an einer Ecke; Klippe wirkt flach, außerhalb der Karte ist es schwarz
5. Licht und Dunkelheit – **als Nächstes** · 6. Anzeige mit Kugeln und Gürtel · 7. erste Gegner und Kampf · danach Level-Plan
- Offen in Godot: weiche Übergänge beim Loslaufen/Anhalten fehlen. Die .exe mit Schritt 2 lief beim Nutzer noch mit dem Stand davor; Schritt 3 ungetestet unter Windows.
- Ab Schritt 4 wieder alle drei Helfer (`bauer`, `tester`, `pruefer`), siehe `CLAUDE.md`. Verbrauch früh melden.

### Godot in einer neuen Sitzung holen
- Von `https://github.com/godotengine/godot/releases/download/4.8-stable/`: `Godot_v4.8-stable_linux.x86_64.zip`, `Godot_v4.8-stable_export_templates.tpz`, `SHA512-SUMS.txt` (Prüfsummen prüfen). Vorher ggf. `add_repo godotengine/godot` (nur lesen).
- Aus der .tpz `templates/windows_release_x86_64.exe` und `version.txt` nach `~/.local/share/godot/export_templates/4.8.stable/`.
- `godot --headless --path godot --import`, Test: `xvfb-run -a -s "-screen 0 1920x1080x24" godot --path godot -s test.gd`, Bauen: `GODOT=<pfad> bash godot/bauen.sh <zielordner>`.
- **Selbst-Update:** Die App holt beim Start `godot/fassung/` vom Zweig `spiel-stand`. Nach jedem fertigen Schritt `bauen.sh` laufen lassen, committen, pushen, fertig. Eine neue ZIP braucht der Nutzer nur bei Änderungen an `start.gd`, `project.godot` oder der Godot-Version. Test: `TESTORDNER=<leerer ordner> godot --headless --path godot -s test_start.gd`.

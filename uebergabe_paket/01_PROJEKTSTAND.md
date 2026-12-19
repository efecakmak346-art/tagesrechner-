# Projektstand (19.12.2026)

## 1. Die Tagesrechner-App (fertig, nur Hintergrund)
- Ernährungs-App als Roguelike: Tagesziel in Kalorien = Lebenspunkte des Tages-Gegners, Mahlzeiten = Angriffe, dazu Zonen, Relikte, XP, Gold, 7 Klassen, Shop, Fokus-Ziele, Bestiarium, Tag-/Nacht-Szene. Ein einzelnes `index.html`, läuft auch als PWA.
- GitHub (öffentlich): `efecakmak346-art/tagesrechner-`. Dort liegen nur die gebaute Web-Version (`index.html`, `grafik/`, `icons/`, `fonts/`, `lib/`, `sw.js`, `manifest.webmanifest`, `products.json`) und die Übergabe-Dateien.
- Die Quellordner `app/` (Quellen, `bauen.py`) und `pixelkunst/` (Zeichen-Skripte) liegen nur auf dem Rechner des Nutzers, nicht im Repo. Details in `originaldateien/UEBERGABE.md`.
- Die App ändert sich nicht mehr. Das Spiel liest aus `index.html` nur Farben und Zeichenregeln der 8 Landschaften (Wiese, Wald, Wüste, Schneeland, Strand, Gebirge, Burgruine, Vulkan; ab Zeile ca. 3341).
- Grafik in `grafik/`: ca. 918 Bilder. 832 `held_*` (7 Klassen als Ebenen: Kopf, Körper, Kleidung getrennt; `_b` = zweites Atem-Bild, nicht gespiegelt), 48 `gegner_*` (11 verschiedene Figuren in 24 Varianten, nicht 24 Monster), 14 `fx_*`, 22 `wpn_*`, dazu `anim.json` und `fx.json`. Alle Bilder sind doppelt vergrößert gespeichert.

## 2. Das neue Spiel (aktueller Schwerpunkt)
**Ziel:** Top-Down-Action-RPG im Browser (HTML5 Canvas, normale Skriptdateien ohne Module, per Doppelklick auf `spiel\index.html` startbar). Spielgefühl wie Diablo 2 (Klicken zum Laufen, Echtzeitkampf, Kugeln für Leben und Mana, Gürtel mit Tränken, Beute mit Seltenheit, Inventar, Stufen, Fertigkeitenbaum), aber in der Pixelart der App, mit eigener Optik und Namen. Kamera: Vogelperspektive von schräg oben (nicht isometrisch). Spielfläche 960 x 540, 48er-Kacheln.
Gesamtauftrag: `originaldateien/PROMPT_SPIEL.md`.

**Ursprünglich** war ein Zelda-ähnlicher Aufbau geplant (A Link to the Past, Pokémon GBA/GBC als Stilreferenz). Der Nutzer hat die Richtung zu Diablo 2 geändert. Zelda und Pokémon bleiben nur Stilreferenz für die Pixelart, die Mechanik ist Diablo 2. Referenzbilder liegen im Projektordner unter `referenz\` (3 Diablo-2-Bilder, Zelda-Screenshots; hier nicht enthalten, urheberrechtlich geschützt, nur als Vorbild).

### Freigegeben (nicht ohne Rückfrage ändern)
- **Ninja-Design** (`bilder/ninja_design_blatt3_FREIGEGEBEN.png`): Fuchs-Ninja mit orangen Haaren, Fuchsohren-Kapuze, rotem Schal, blauer Weste, Gürtel, Stiefeln mit rotem Band, schlankem Katzen-Fuchsschwanz. Vorderansicht (Referenz), Rückansicht, Profil. Höhen und Proportionen stimmen in allen Ansichten überein.
- **Welt-Kachelblatt** (`bilder/welt_kachelblatt_FREIGEGEBEN.webp`): Wiese und Wald im Stil der App mit Tiefe (Schatten nach unten rechts, Licht von oben links, Überlappung nach Y-Position, Klippen mit Dicke, Häuser, Bäume, Wasser mit Spiegelung). Maßstab: Tür etwa 1,3-mal Ninja-Höhe, Bäume 3 bis 3,3-mal. Ein leichter Schleier liegt darüber (steuerbare Überlagerung).
- **Aktionsblatt 4** (`bilder/ninja_aktionsblatt4_FREIGEGEBEN.webp`): Stehen, Kampfhaltung (linkes Bein vorn), Ziehen, Angriff, Treffer, Trinken, Sinken, Tod (4 Bilder), roter und blauer Trank, Seppuku (stilisiert, ohne Blut) in Vorder- und Seitenansicht. Arme als durchgehende Linie ohne Knick, wie im Stehbild.
- **Laufbilder in Seitenansicht:** gelten als perfekt, bleiben unverändert.

### Gebaut (laut Bericht des Terminal-Claude, vom Nutzer nur teilweise getestet)
- Schritt 1: Welt aus dem Kachelblatt, Klicken zum Laufen mit Wegfindung, WASD/Pfeile, Rennen mit R und Ausdauer, Kamera, Zoom (+/-), Überlappung nach Y, Schatten, durchsichtige Baumkronen und Dächer nur dort, wo der Ninja verdeckt ist. Der Nutzer hat alle sechs Tests bestanden und freigegeben.
- Animationen im Spiel: Angriff, Ziehen, Treffer, Tod, Seppuku, Trinken.
- Kampf: Linksklick auf Skelett, Ninja läuft hin und greift an, Gruppen umringen ihn.
- Teile: Lebens- und Manakugel, Tränke, Gold, Inventar, Stufen und Fertigkeiten.
- Komfort: Speichern, Pause-Menü, Karte, Klänge, einige Fehler behoben.
- Design-Vorschläge mit Bildern für Anzeige, Gegner und neue Landschaften in `spiel\VORSCHLAEGE.md` (Nutzer hat sie noch nicht entschieden).
- Der Nutzer hat nur kleine Teile getestet. Qualität und Flüssigkeit sind nicht unabhängig geprüft.
- Datei `STAND.md` im Projektordner des Nutzers hält den Stand des Terminal-Claude fest.

### Aktuell in Arbeit
1. **Angriff in Vorder- und Rückansicht:** Schlug früher seitlich statt in Blickrichtung. Neu gebaut, laut Nutzer "relativ in Ordnung, sollte passen".
2. **Laufanimation Vorder- und Rückansicht** (Blatt 5 war zu klein und wirkte wie Zucken): Rückmeldung an das Terminal-Claude: Füße unten gerade (nicht schräg nach außen), mehr Animation (größere Beinschwünge, Knie heben, Hüfte und Körper wippen, Fuß wird beim Schritt nach vorn größer und tiefer bzw. nach hinten kleiner und höher, 8 bis 12 Bilder pro Zyklus, Tempo mit Regler testen). Als Nächstes zeigt das Terminal-Claude ein Blatt 6 mit Vorschau; der Nutzer gibt frei oder gibt Feedback.

## 3. Nächste Schritte (Vorschlag)
1. Laufblatt 6 beurteilen (Füße gerade, deutlich sichtbarer Schritt), dann Einbau ins Spiel.
2. Nutzer entscheidet die Vorschläge aus `VORSCHLAEGE.md` (HUD, Gegner, Biome).
3. Gegner: Das Skelett ist ein Einzelbild von vorn. Es braucht Laufen, Angreifen, Sterben (zunächst per Programm, später eigene Bilder), weitere Gegner aus `gegner_*`.
4. Waffe ziehen und wegstecken per Automatik prüfen (Waffe wird bei Angriff gezogen, nach einigen Sekunden weggesteckt).
5. Weitere Biome als je ein Kachelblatt zur Freigabe (Wüste, Schnee, Strand, Gebirge, Burgruine, Vulkan), Stadt mit Händler und Heilerin, Wegpunkte, Stadtportal.
6. Weitere Klassen (Krieger, Oger, Bogenschütze, Magier, Prinz, Pirat) im gleichen Verfahren wie der Ninja (Design-Blatt, Aktionsblatt, Laufzyklus, jeweils freigeben).
7. Politur: Touch-Steuerung, Ton, Speichern, Leistung messen.
8. Offene Technikfragen: Tasten wie Alt, Tab und F1 bis F8 fängt der Browser ab (prüfen), Auflösung/Zoom einstellbar (`?b=1280&h=720&zoom=0.75&schleier=0.5` in der Adresszeile).

## 4. Was nicht geprüft werden konnte
- Das Spiel wurde von dieser KI nie gestartet (Code nicht einsehbar). Alle Aussagen zum Spiel beruhen auf Berichten des Terminal-Claude und Screenshots des Nutzers.
- Handy/iOS, andere Browser als Chrome, echter Ton, die echte Datenbank und die Garmin-Anbindung der App sind ungeprüft.
- Ein verbundener Gesundheitsdaten-Dienst (athletedata) wurde nicht genutzt und für das Projekt nicht benötigt.

# Übergabe aus dem Chat vom 18.12.2026 (für den nächsten Chat)

Zuerst lesen: diese Datei, dann `STAND.md` (offene Punkte, Testbefehle) und `VORSCHLAEGE.md`. Antworten auf Deutsch, einfache Sprache.

## Regeln des Nutzers (gelten weiter)
- Jeder Teil wird erst als Blatt/Vorschau gezeigt, **auf OK warten**, dann einbauen. Der Nutzer testet selbst.
- Nichts Freigegebenes überschreiben (Design-Blatt 3, Laufbilder, Aktionsblatt, Welt). Seitenansicht des Ninjas ist "perfekt" und bleibt unverändert.
- Kein Push, keine Pull Requests, nichts bezahlen, keine persönlichen Daten in Dateien/Dienste. Commits nur auf Aufforderung ("committet es", "speicher alles ein").
- Der Arbeitsbranch (`claude/sharp-hamilton-i7bhgk`) trägt die private E-Mail in den Commits. Gepusht ist nur der bereinigte Branch `spiel-stand`. Vor jedem Push fragen.
- Grafik zeichnet Claude selbst (einheitlicher Stil). Bis zu 1 Unteragent erlaubt, nur für Prüfaufgaben (Fehler suchen, Animationen vergleichen, Code durchsuchen), vorher dem Nutzer kurz sagen wofür. Bisher wurde keiner gestartet.
- Ehrlich sagen, wo etwas noch nicht überzeugt. Am Ende Hinweis auf Auslassungen/Risiken.
- Im Projekt gibt es kein Python. Skripte mit `node`. Headless-Screenshots: Chrome unter `C:\Program Files\Google\Chrome\Application\chrome.exe` mit `--headless --disable-gpu --allow-file-access-from-files --virtual-time-budget=3000 --window-size=1000,600 --screenshot=... "file:///.../spiel/index.html?neu=1&demo=rennen&blick=oben&t=1.5"`.

## Was in diesem Chat passiert ist
1. **Stand gelesen**, Angriffs-Blatt 4 (`zeichnen/ninja_angriff_blatt_4.png`) angesehen und vom Nutzer freigegeben.
2. **Punkt 1 eingebaut (Commit 9934a22):** Angriff vorn/hinten in Blickrichtung. `angriffNeu` in `zeichnen/kampf_animation.js` macht 6 Bilder aus den 3 Phasen von `angriff_blatt_4.js` (Treffer Bild 4, Zeiten `[70,70,90,110,80,90]`, `kurz/dick/mass` in `WEICH`). Testtaste **G** im Spiel: dreht je 90° und schlägt ohne Gegner (im Esc-Menü aufgeführt). Nicht eingebaut: "Dolch auf der Seite des Gegners" bei schrägen Gegnern (es wechseln weiter die Hände).
3. **Punkt 2: Laufanimation vorn/hinten.** Erst Blatt 5 (8 Bilder, Richtung ok), Rückmeldung: Füße gerade, größere Bewegung. Dann Blatt 6 (12 Bilder, gerade Stiefel), freigegeben mit "bau es im spiel ein", eingebaut:
   - `zeichnen/lauf_blatt_6.js`: Zyklus (`BAHN` je Bein, `GEWICHT`, `BOB`, `laufPose`, `lauf`), Blatt `ninja_lauf_blatt_6.png`, Vorschau `lauf_vorschau_6.html` (alt gegen neu, Regler, Bild hängt am Weg). Blatt 5 (`lauf_blatt_5.js`, `lauf_vorschau_5.html`) bleibt als Vorstufe.
   - `zeichnen/design3.js`: **gerade Stiefel** (`stiefelGerade`, Schalter `GERADE`, false = alte Stiefel), Haken `p.beine` für eigene Beine, neue Exporte. Gilt für alle Vorder-/Rückbilder, auch Stehen und Kampf.
   - `zeichnen/animation.js`: Streifen `grafik/ninja_lauf_unten|oben.png` jetzt 16 Spalten × 6 Zeilen (Stehen 0-3, Laufen 4-15, Zeilen 3-5 = Rennen). Seite bleibt 8 × 3.
   - `zeichnen/kampf_animation.js`: `kampfLauf` vorn/hinten 12 Bilder, Seite 4.
   - `held.js`: `laufBild(strecke, ansicht)`, `ZYKLUS_PX` = 4 × `SCHRITT_PX` (62 px), `LAUF_GEWICHT`; "oben" einen halben Zyklus versetzt (gleiche Phase wie die Seite). `heldBild` nimmt Zeile + 3 beim Rennen (nur vorn/hinten). `kampf.js` nutzt `laufBild`.
   - `spiel.js`: `schrittStaub` (Körnchen auf Weg, Halme auf Gras beim Rennen, bei jedem Aufsetzen), Demo `?demo=lauf|rennen&blick=oben|unten|links|rechts[&waffe=1]`.
   - `test.js`: Tests für Zyklus, Phase, Streifengröße, Renn-Zeile.
4. Tests: `node spiel/test.js` ok; Selbsttest `index.html?selbsttest=1` PASS.

## Offen / bekannte Schwächen
- Nutzer testet Punkt 1 (Taste G) und Punkt 2 (Laufen) noch im Spiel. Danach kommt vermutlich weiteres Feedback (Punkt 3 …).
- Loslaufen/Anhalten ist geglättet (Blatt 7, siehe `STAND.md`); mit Dolchen springt es noch.
- Becken-Schub biegt die Beine leicht schräg; Schritte nur durch Größe/Höhe der Füße; kein Schatten im Bild; keine Fußabdrücke pro Schritt; Rennen hat keine längeren Schritte (Phase muss zur Seite passen); Staub nur im Standbild nicht gesehen, im Spiel ungeprüft.
- Aus `STAND.md`: Stadt, Händler, Heilerin, Wegpunkte, Zonen, Bosse (Schritte 6–7), Touch (8), Blockchance/Widerstände, Ausrüstung ändert Aussehen nicht, Ausrüstung bleibt beim Tod nicht am Todesort. Entscheidungen des Nutzers laut `VORSCHLAEGE.md` (Anzeige-Optik, Fenster, Gang/Tod, Biome, neue Effekte, Gürteltasche) stehen noch aus.
- Die Gürteltasche sitzt in Rückansicht/Profil auf der falschen Seite (nicht geändert).

## Dateien-Landkarte
`spiel/index.html` (Start per Doppelklick), `spiel.js` (Hauptschleife, Tasten, Demo), `held.js` (Bewegung, Laufbild), `kampf.js` (Kampf, Gegner, Effekte), `animdaten.js` (erzeugt, nicht von Hand), `grafik/` (erzeugte Streifen), `zeichnen/` (Generatoren: `design3.js` Figur, `kampf.js` Posen, `kampf_animation.js`, `animation.js`, `angriff_blatt_4.js`, `lauf_blatt_6.js`). Neu erzeugen: `node spiel/zeichnen/animation.js` und `node spiel/zeichnen/kampf_animation.js` (Reihenfolge egal), dann `node spiel/test.js`.

# SPIELPROJEKT: ACTION-RPG MIT DEM GEFÜHL VON DIABLO 2, IN DER WELT UND DEM STIL DES FREIGEGEBENEN KACHEL-BLATTS

Das ist die Zusammenfassung von allem, was wir besprochen haben. Sie ersetzt den bisherigen Zelda-Plan (Schritte 3 bis 8). Arbeite weiter Schritt für Schritt: ein Schritt, zeigen, auf mein OK warten.

## 1. GRAFIK UND WELT: FREIGEGEBEN, GENAU SO BAUEN
Das letzte Kachel-Blatt (Wiese und Wald, mit Boden, Weg, Klippe mit Treppe, Wasser, Brücke, Hecke, Zaun, Busch, Fels, Stumpf, Haus, Laubbaum, Nadelbäume und dem Ausschnitt "So könnte es im Spiel aussehen") ist freigegeben. Genau so soll die Welt im Spiel aussehen. Behalte:
- Die Vogelperspektive von schräg oben mit Tiefe: Höhe und Seitenflächen bei Klippen, Mauern, Häusern, Bäumen, Zäunen.
- Weiche Schatten nach unten rechts (Licht von oben links, wie in der App) für alle Gegenstände und den Ninja. Der Ninja hat einen Schatten unter den Füßen.
- Überlappung nach Y-Position: Der Ninja geht hinter und vor Baumkronen, Hausdächern und Hecken.
- Maßstab: Tür etwa 1,3-mal so hoch wie der Ninja (180 px), Bäume 3- bis 3,3-mal so hoch, Kachel 48 x 48.
- Boden mit Flecken, Blumen, tiefer liegender Weg mit Trittspuren, Wasser mit Spiegelung, Schaum und Tiefe, Dunst in der Ferne, Lichtflecken im Wald.
- Die Palette und die Handschrift der App (Dreitonschattierung, Kontur wie beim Ninja).

Hinweis: Auf dem Blatt liegt ein leichter Schleier mit feinem Rauschen über der Welt. Im Spiel soll er ruhig bleiben und nicht flackern. Mach ihn als steuerbare Überlagerung, die ich später stärker oder schwächer stellen kann.

Weitere Biome (Wüste, Schnee, Strand, Gebirge, Burgruine, Vulkan) kommen später, jedes als eigenes Kachel-Blatt zur Freigabe im gleichen Stil. Der Ninja und die vorhandene Grafik bleiben unverändert, Neues kommt als neue Dateien.

## 2. SPIELGEFÜHL: DIABLO 2
Nur Mechanik und Gefühl, nichts kopieren: keine Grafik, Namen, Texte, Musik. Anzeigen im eigenen Stil meiner Pixelart.

In referenz/ liegen drei Screenshots aus Diablo 2 (Dateien mit diablo im Namen oder die Bilder mit Lebens- und Manakugel, Gürtel und Inventar). Sieh sie dir genau an und beschreibe mir in Schritt 0, was du daraus für HUD, Kugeln, Gürtel, Inventar, Kampf und Beutefarben übernimmst. Zelda- und Pokémon-Bilder im selben Ordner sind nur für die Pixelart-Optik gedacht, die Diablo-Bilder nur für Mechanik, Anzeige und Gefühl.

### Steuerung
- Maus: Linksklick = dorthin laufen (mit Wegfindung um Hindernisse), gedrückt halten = weiterlaufen. Linksklick auf Gegner = hinlaufen und angreifen. Rechtsklick = zugewiesene Fertigkeit. Tasten 1 bis 4 = Tränke im Gürtel, F1 bis F8 = Fertigkeiten, I = Inventar, C = Werte, T = Fertigkeitenbaum, Tab = Karte, Esc = Menü, Shift = auf der Stelle angreifen.
- Zusätzlich WASD, falls keine Maus da ist, und später Touch (mit Ersatzknöpfen).

### Waffe
- Der Held läuft mit freien Händen. Bei einem Angriff zieht er automatisch die Waffe (kurze Zieh-Animation) und steckt sie nach einigen Sekunden ohne Kampf wieder weg. Beim Ninja kommen später die Dolche.

### Kampfgefühl
- Echtzeit. Jeder Angriff hat Ausholen, einen Trefferpunkt (Schaden entsteht in einem bestimmten Bild der Animation) und Ausschwingen. Angriffstempo hängt von Waffe und Werten ab.
- Treffer: Gegner zucken (Hit Recovery), blinken kurz, spritzen Funken in passender Farbe, kurze Erschütterung bei harten Treffern. Schadenszahl über dem Ziel, kritische größer. Lebensbalken und Name über dem anvisierten Gegner.
- Tod mit eigener Animation, Wrack bleibt kurz liegen.
- Gegner in Gruppen mit Wahrnehmungsradius, umringen den Spieler, manche mit Fernangriff. Seltene Gegner mit Namen und besserer Beute.
- Leben und Mana regenerieren langsam. Bei Tod: Wiederbelebung in der Stadt mit kleinem Verlust, die Ausrüstung bleibt am Todesort.

### Anzeige (HUD)
- Unten links eine runde rote Lebenskugel, unten rechts eine runde blaue Manakugel (leeren sich von oben nach unten).
- Unten mittig: Gürtel mit 4 Trankfächern, Fertigkeitenleiste für linke und rechte Maustaste, Erfahrungsleiste, Ausdauer-Balken fürs Rennen.
- Tränke: Heiltrank (rot) und Manatrank (blau) in mehreren Stufen mit eigenen Pixel-Symbolen, mit Trink-Animation und Effekt über dem Helden.
- Gold liegt als Haufen am Boden und wird beim Drüberlaufen eingesammelt.

### Beute und Inventar
- Gegner lassen Gold, Tränke und Ausrüstung fallen. Gegenstände liegen mit Namen am Boden (Alt zeigt alle Namen). Seltenheit mit Farben: normal weiß, magisch blau, selten gelb, einzigartig goldbraun.
- Inventar als Gitter (Gegenstände belegen unterschiedlich viele Felder), Ausrüstungsfelder (Kopf, Körper, Hände, Gürtel, Schuhe, Waffe, Ring). Ausrüstung ändert die Werte und, wo die Grafik es hergibt, das Aussehen.
- Händler (kaufen und verkaufen) und Heilerin in der Stadt.

### Entwicklung
- Stufenaufstieg. Pro Stufe Attributpunkte (Stärke, Geschicklichkeit, Vitalität, Energie), die ich verteile, und Fertigkeitenpunkte für den Fertigkeitenbaum.
- Werte: Leben, Mana, Schaden, Rüstung, Blockchance, Angriffs- und Lauftempo, Widerstände.

### Welt-Mechanik
- Zonen mit Gegnergruppen und Truhen, Eingang in Höhle oder Dungeon, Wegpunkte zur Schnellreise, Stadtportal. Unentdeckte Teile der Karte sind dunkel, entdeckte bleiben sichtbar.

## 3. SCHRITTE (jeweils erst nach meinem OK weiter)
0. Plan: Sieh dir referenz/ an, lies diesen Prompt und schreibe mir einen Plan: was du in welcher Reihenfolge baust, was schwierig ist, was ich entscheiden soll. Noch kein Code.
1. Welt und Steuerung: Die Wiese aus dem freigegebenen Blatt als Kachelkarte mit Kamera, die dem Ninja folgt. Klicken zum Laufen mit Wegfindung, Rennen mit Ausdauer, Kollision, Überlappung nach Y, Schatten unter dem Ninja. Mit der Welt-Überlagerung als steuerbarer Ebene.
2. Kampfkern: Waffe ziehen, Angriffsanimation mit Trefferpunkt, ein Gegner aus gegner_* mit Wahrnehmung, Verfolgung, Treffer-Reaktion, Tod, Lebensbalken, Schadenszahlen.
3. HUD: Lebens- und Manakugel, Gürtel mit Tränken, Fertigkeitenleiste, Erfahrungsleiste, Tränke benutzen.
4. Beute und Inventar: Gold, Gegenstände mit Seltenheit, Inventargitter, Ausrüstungsfelder.
5. Entwicklung: Stufen, Attributpunkte, Fertigkeitenbaum (zunächst 6 Fertigkeiten des Ninjas).
6. Gegnergruppen, seltene Gegner, Zonen, Stadt mit Händler und Heilerin, Wegpunkte, Stadtportal.
7. Wald-Zone und weitere Biome (je ein Kachel-Blatt zur Freigabe), Bosse, weitere Klassen.
8. Politur: Speichern, Ton, Touch, Pause.

## REGELN
- Keine Kosten, keine Pull Requests ohne meine Aufforderung, keine persönlichen Daten oder Schlüssel in Dateien oder externe Dienste.
- Nach jedem freigegebenen Schritt ein Git-Commit mit kurzer deutscher Beschreibung, nicht pushen, außer ich sage es.
- Teste selbst und sage ehrlich, was du nicht prüfen konntest.
- Antworte auf Deutsch, in einfacher Sprache.

Starte jetzt mit Schritt 0.

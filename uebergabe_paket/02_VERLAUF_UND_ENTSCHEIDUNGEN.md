# Verlauf und Entscheidungen des Nutzers (chronologisch)

1. **Start:** Der Nutzer gibt die UEBERGABE.md der App weiter. Die KI liest sie, fasst zusammen und bietet an, mit den fehlenden Posen für Bogenschütze, Magier und Pirat weiterzumachen.
2. **Zugriff geklärt:** Im Repo liegt nur die gebaute Web-Version. `app/` und `pixelkunst/` fehlen dort. Die Pixelart wurde angesehen: Gegner sauber mit Licht und Schatten, Helden als Ebenen. Das Terminal-Claude korrigierte später: `_b` ist das zweite Atem-Bild, 11 Figuren in 24 Varianten.
3. **Wechsel ins Terminal:** Der Nutzer will lokal arbeiten (eigene Programme). Anleitung: Terminal im Projektordner öffnen (Windows: `cmd` in die Adressleiste), `claude` starten. Dafür wurden `UEBERGABE.md` (mit Nachtrag) und `CLAUDE.md` in das Repo gelegt (Branch `claude/sharp-hamilton-i7bhgk`).
4. **Neues Projekt:** Aus der Pixelart soll ein steuerbares Spiel werden, mit Aufbau wie "The Legend of Zelda: A Link to the Past". Der Nutzer will alles Schritt für Schritt, jeden Schritt einzeln freigeben ("verbessern, bis ich zufrieden bin"). Die vorhandene Pixelart soll **unverändert** bleiben. Zelda-Bilder und später Pokémon-Titel (Feuerrot/Smaragd/Gold/Kristall, Minish Cap) sind nur Stilreferenz, nichts wird kopiert.
5. **Ninja als erstes Modell:** Platzhalter, Vorderbild für alle Richtungen, dann echte Laufbilder und Ansichten. Forderungen: Beine/Arme bewegen sich beim Laufen, Kopf dreht sich mit, Blinzeln, "menschlicher", Waffen nicht dauerhaft in der Hand (freie Hände, Taste bzw. Automatik zum Ziehen).
6. **Design-Runden Ninja** (`bilder/`): Der Nutzer fand die erste Rück-/Seitenansicht "katastrophal" (Hals, Proportionen, Schwanz zu groß und dick). Es folgten drei Design-Blätter (Blatt 3 freigegeben): schlanker Katzenschwanz, Profil als echtes Profil mit kleiner Nase, gerade Beine, einheitliche Höhen in allen Ansichten.
7. **Welt:** Zuerst Platzhalter, dann Kachelblatt im Stil der App-Landschaften. Der Nutzer wollte "mehr Tiefe", passend zum Ninja (Volumen, Höhe, Schatten), nicht flach wie Zelda/Pokémon (Vorbilder für die Art: HD-2D-Gefühl). Zweites Kachelblatt freigegeben.
8. **Richtungswechsel:** Spielprinzip wird auf Diablo 2 umgestellt (Mechanik, Animation, Gefühl). Zusammengeführt in `PROMPT_SPIEL.md`. Eigene Optik, nichts aus Diablo kopieren. Kamera bleibt Vogelperspektive.
9. **Schritt 1 (Welt, Klicken, Wegfindung)** wurde gebaut, vom Nutzer getestet und freigegeben (Tempo 3,5 Kacheln/s, Rennen mit R, einstellbare Auflösung und Zoom).
10. **Aktionsblätter 1 bis 4 (Ninja):** Treffer-Pose, Arme (sollen vom Körper abstehen, ohne Knick, wie im Stehbild), Trinken mit Flasche am Hals gegriffen und Kopf in den Nacken, Tod (Kippen nach hinten, "perfekt"), **Seppuku als seltene stilisierte Sterbe-Variante** (ohne Blut, Kopfform nicht verzerren, Schal klar vom Gesicht getrennt), Kampfhaltung mit linkem Bein vorn. Blatt 4 freigegeben.
11. **Automatischer Lauf über Stunden:** Der Nutzer war mehrere Stunden weg. Das Terminal-Claude bekam einen langen Auftrag (Zwischenbilder, Einbau, Skelett, HUD, Inventar, Stufen, Design-Vorschläge, danach Verbesserungsphase bis 20 Uhr, `STAND.md` führen, Commits, kein Push). Der Nutzer wünschte Selbst-Weiterlaufen nach Limit-Reset (Vorschlag: `/loop`; nicht verifiziert). Ergebnis siehe `01_PROJEKTSTAND.md`.
12. **Feedback nach dem Test:** Angriff von vorn/hinten ging seitlich, wurde korrigiert. Laufen von vorn/hinten wirkte wie Zucken. Blatt 5 war besser, aber Füße schräg und Bewegung zu klein; Feedback ist an das Terminal-Claude gegangen (Blatt 6 steht aus).
13. **Zusatz:** Unteragenten sind fürs Prüfen erlaubt (höchstens 2), Zeichnen bleibt in einer Sitzung (einheitlicher Stil).

## Wichtige Einzelentscheidungen
- 4 Blickrichtungen (links wird gespiegelt, bei Kampfhaltung Beine vor dem Spiegeln tauschen), nicht 8.
- Ausrüstung zunächst nur im Inventar sichtbar, nicht am Helden.
- Rennen mit Taste R (Shift ist für "auf der Stelle angreifen").
- Gegner zuerst Skelett, Bewegung und Tod anfangs per Programm.
- Der Held läuft mit freien Händen, zieht bei Angriff automatisch die Waffe, steckt sie nach einigen Sekunden weg.
- Fuchsschwanz und Schal bewegen sich mit, springen beim Spiegeln nicht.
- Das alte, dicke Fuchsschwanz-Design ist verworfen.
- Ein leichter Welt-Schleier mit Rauschen darf nicht flackern und bleibt über einen Regler einstellbar.

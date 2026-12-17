# Vorschläge zum Abstimmen

So entscheidest du: Schreib mir pro Frage den Buchstaben, zum Beispiel „1b, 2a, 3 Gang B Tod 2, Wald A …“. Alles, was jetzt im Spiel zu sehen ist, ist **vorläufig**.

## 1. Anzeige unten (Kugeln, Gürtel, Fertigkeitenleiste)
Ausprobieren: `index.html?hud=a`, `?hud=b`, `?hud=c`

| A: Stein und Messing | B: Holz und Pergament | C: Lack und Zinnober (eckig) |
|---|---|---|
| ![](vorschlaege/hud_a.png) | ![](vorschlaege/hud_b.png) | ![](vorschlaege/hud_c.png) |

**Empfehlung: B.** Holz und Pergament passen am besten zu Haus, Zaun und Brücke. A ist ruhiger, C fällt stark auf und lenkt vom Kampf ab.

## 2. Inventar, Charakterfenster, Fertigkeitenbaum
| Variante 1 (Stein) | Variante 2 (Pergament) |
|---|---|
| ![](vorschlaege/fenster_a.png) | ![](vorschlaege/fenster_b.png) |
| ![](vorschlaege/baum_a.png) | ![](vorschlaege/baum_b.png) |

Dazu gibt es als dritte Farbe C: [Fenster](vorschlaege/fenster_c.png), [Baum](vorschlaege/baum_c.png).

**Empfehlung: Pergament**, gleiche Begründung wie oben, und dunkle Schrift auf hellem Grund liest sich leichter.
Ehrlich: Die Varianten unterscheiden sich nur in Farben und Rahmen, nicht im Aufbau. Wenn du einen anderen Aufbau willst (z. B. Baum als Kreis), sag es.

## 3. Gegner: Gang und Tod
Bewegte Vorschau (Doppelklick): `vorschlaege/gegner.html`. Im Spiel: `index.html?gang=beine&tod=zerfallen` (gilt für alle), neue Gegnergruppen: `index.html?gruppen=neu`.

![](vorschlaege/gegner_1.png)
![](vorschlaege/gegner_2.png)

Gang: A Wippen, B Beine abwechselnd (Trick: das untere Viertel des Bildes wird in zwei Hälften geteilt und abwechselnd angehoben), C Hüpfen, D Schweben. Tod: 1 Umfallen, 2 Zerfallen, 3 Auflösen.

**Empfehlung je Gegner:** Skelett Gang B + Tod 2 (Knochen zerfallen passt), Schleim C + 3, Pilz B + 1, Fledermaus D + 2, Geist D + 3, Teufelchen A + 1, Auge D + 3, Golem A + 2, Kühlschrank-Monster C + 1.
Grenze: Echte Laufbilder mit Knien und Armen kann ich aus einem einzigen Frontbild nicht erzeugen. Dafür müsste ich jedes Monster neu zeichnen (je 4 Laufbilder). Sag mir, für welche sich das lohnt.

Neue Gegner fürs Spiel: erst Skelett (fertig), dann Schleim-Gruppen (leicht), Fledermäuse (schnell, schwach), Pilze (zäh), Geister (stark, erst später).

## 4. Biome
Vorschau (Doppelklick): `vorschlaege/biome.html?b=wald&v=a` (b: wald, wueste, schnee, strand, gebirge, ruine, vulkan; v: a, b). Die freigegebene Wiese bleibt unverändert, hier sind nur Farben und Gegenstände getauscht.

| Biom | A | B | Empfehlung |
|---|---|---|---|
| Wald | ![](vorschlaege/biom_wald_a.png) | ![](vorschlaege/biom_wald_b.png) | **A** als Hauptwald (gleiche Farbwelt wie die Wiese), B später als zweite Zone |
| Wüste | ![](vorschlaege/biom_wueste_a.png) | ![](vorschlaege/biom_wueste_b.png) | **B**: Figuren heben sich besser ab als auf hellem Sand |
| Schnee | ![](vorschlaege/biom_schnee_a.png) | ![](vorschlaege/biom_schnee_b.png) | **A**: B ist stimmungsvoll, aber der Ninja wird dunkel |
| Strand | ![](vorschlaege/biom_strand_a.png) | ![](vorschlaege/biom_strand_b.png) | **A**: klare Farben; B als Abendstimmung per Wetter-Ebene |
| Gebirge | ![](vorschlaege/biom_gebirge_a.png) | ![](vorschlaege/biom_gebirge_b.png) | **A**: unterscheidet sich klar von der Wiese |
| Burgruine | ![](vorschlaege/biom_ruine_a.png) | ![](vorschlaege/biom_ruine_b.png) | **B**: lebendiger, Wege bleiben gut sichtbar |
| Vulkan | ![](vorschlaege/biom_vulkan_a.png) | ![](vorschlaege/biom_vulkan_b.png) | **A**: die Lavaströme machen das Biom erkennbar |

Kachel-Blätter der empfohlenen Variante (Boden, Deko, Weg, Wasser, Klippe, Brücke, alle Dinge, Ninja als Maßstab): [Wald](vorschlaege/blatt_wald.png) · [Wüste](vorschlaege/blatt_wueste.png) · [Schnee](vorschlaege/blatt_schnee.png) · [Strand](vorschlaege/blatt_strand.png) · [Gebirge](vorschlaege/blatt_gebirge.png) · [Burgruine](vorschlaege/blatt_ruine.png) · [Vulkan](vorschlaege/blatt_vulkan.png). Andere Variante: `biome.html?blatt=1&b=wald&v=b`.

Noch nicht gemacht: Die Biome sind nur Bilder. Kollision, Karten und Gegner je Biom kommen nach deiner Wahl (Schritt 7).

## Vorschläge zu schon freigegebenen Dingen (nicht geändert)
- Die Gürteltasche des Ninjas sitzt in der Rückansicht und im Profil nach rechts auf der falschen Seite. Soll ich sie umsetzen? Dabei ändern sich auch die Laufbilder.

## 5. Neu in der Verbesserungsphase (vorläufig, bitte abstimmen)
Das habe ich nach meinem Geschmack eingebaut. Sag je Punkt „behalten“, „ändern“ oder „weg“.

| Was | Meine Empfehlung | Ohne ausprobieren |
|---|---|---|
| Klänge (im Programm erzeugt, keine Dateien) | behalten, später schönere | Taste M |
| Kurzes Einfrieren beim Treffer (45 ms, kritisch 90 ms) | behalten | `index.html?stopp=0` |
| Ring am Klickziel | behalten | nur im Code |
| Lichtring beim Stufenaufstieg | behalten | nur im Code |
| Gegner und Ninja schimmern durch Baumkronen | behalten | nur im Code |
| Tasten im Esc-Menü statt oben im Bild | behalten | nur im Code |
| Fledermaus (65 %) und Schleim (80 %) kleiner | behalten | nur im Code |
| Text beim Tod: „Du bist gefallen“, Countdown | Wortlaut nach Wunsch | nur im Code |

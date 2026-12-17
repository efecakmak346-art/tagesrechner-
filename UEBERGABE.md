# Übergabe: Tagesrechner Roguelike (Stand 17.12.2026)

Diese Datei kannst du dem nächsten Chat schicken. Sie sagt, was die App ist, was fertig ist und was offen ist.

## Was die App ist
Eine Ernährungs-App („Tagesrechner“), die als Roguelike-Spiel gebaut ist. Dein Tagesziel in Kalorien sind die Lebenspunkte des Tages-Gegners. Jede Mahlzeit, die du einträgst, ist ein Angriff. Dazu kommen Zonen, Relikte, XP und Gold, 7 Klassen, Shop/Schmiede, Fokus-Ziele, Gegner-Wechsel, Bestiarium und eine Tag-/Nacht-Szene.
Ein einzelnes `index.html` (kein Server nötig), läuft auch als Web-App (PWA, offline).

## Wo alles liegt
- **GitHub (Web-Version, öffentlich):** https://github.com/efecakmak346-art/tagesrechner-
- **Test-Version für den Freund (öffentlich, claude.ai):** https://claude.ai/artifact/KorWzPYpyNoNQWhPd4E8z7
- **Meine Version (privat, claude.ai):** https://claude.ai/artifact/S9rjZWcLV2cwv4sWpvyJ8G
- **Ordner mit Quellen:** `Tagesrechner-Roguelike/` mit `app/` (Quellen), `web/` (fertige Web-Version), `pixelkunst/` (Zeichen-Skripte für die Grafik), `README.md`.
- Die alte Vorschau-Version (`2a78a5e9-…`) habe ich auf deinen Wunsch nicht angefasst.

## Was fertig ist (diese Runde)
- **Fix Angriffsanimation:** Nach dem Eintragen läuft die Animation sichtbar, bevor die Lebenspunkte sinken. Vorher wurde die Szene mitten im Angriff neu gezeichnet.
- **Neue Pixel-Art im Referenz-Stil (mit eigener Zeichen-Engine):** alle 7 Helden (Krieger, Oger, Bogenschütze, Magier, Prinz, Pirat, Ninja), 24 Monster, 8 Landschaften mit Boden-Spiegelung, Angriffs-Effekte und 16 Pixel-Icons.
- **Dynamische Angriffsposen:** Ninja, Krieger, Oger und Prinz bewegen im Angriff den ganzen Körper (Hocke, Ausfallschritt). Der Ninja springt beim Wurf. Nahkampf-Angriffe haben Nachbilder.
- **Bedienung:** Rückgängig-Leiste, Klassenwahl mit Bestätigung, große Tipp-Flächen, saubere Fenster-Steuerung, Desktop- und Querformat-Layout.
- **Robustheit:** Datenprüfung beim Laden, sichtbare Meldung bei Speicherfehlern, sicherer Import.
- **Spielmechanik:** Volle Beute bei 85–110 % des Ziels, Teil-Beute ab 70 %, Overkill kostet nichts (kein Fluch, kein Schildverlust), neue Comeback-Quest.
- **Test-Version:** Die Bilder sind auf 8 Dateien (`grafik-pack0..7.js`) verteilt. Vorher konnten Leute außerhalb der Organisation sie nicht öffnen.
- Eine Testreihe (Skripte im Ordner `pixelkunst/tests/`) lief zuletzt ohne Fehler.

## Was offen oder nicht sicher ist
- **Freund:** Ob die Test-Version bei ihm lädt, ist nicht bestätigt. Alternative: die GitHub-Web-Version.
- **Posen:** Bogenschütze, Magier und Pirat haben keine eigene Ganzkörper-Pose. Die Sprungpose der Referenz (Figur in der Luft, verdrehter Oberkörper) fehlt weiterhin.
- **Ton/Musik:** unverändert. Ich kann hier nichts hören. Hier brauche ich deine konkreten Wünsche.
- **Datensicherung (Download):** Im claude.ai-Viewer tut der Download-Link nichts. In der GitHub-Web-Version funktioniert er.
- **Nicht prüfbar von hier:** echtes Handy/iOS, echter Ton, die echte Datenbank, Garmin-Anbindung.
- **Design:** Die Helden sind klar besser als vorher, erreichen die Referenz aber nicht ganz (Posen eher starr, Gesichter klein).

## Regeln, die du mir gegeben hast
- Nichts bezahlen, keine Kosten.
- Keine Pull Requests, außer du verlangst es.
- Deine E-Mail und persönliche Daten nie in externe Dienste oder veröffentlichte Dateien.
- Keine Passwörter oder API-Schlüssel im Chat.
- Referenz-Kunst nur im Stil nachbauen, nicht kopieren.
- Nicht zu viele Agenten parallel (das Nutzungs-Limit wird sonst schnell leer).

## Für den nächsten Chat (Technik, kurz)
- Quellen: `app/index.html` plus `app/quellen/*.js` und `game.css`. Nach Änderungen: `cd app && python3 bauen.py && python3 bauen_web.py` (Marker `GAME-CSS/JS-START…END` nicht von Hand ändern).
- Grafik neu erzeugen: `python3 pixelkunst/gen2.py app/grafik --only ninja` (oder `krieger,oger,prinz,bogen,magier,pirat,mon2,fx2`). Doku der Engine: `pixelkunst/PIX2_API.md`.
- Wenn sich Bilder in `app/grafik` ändern, muss für die claude.ai-Test-Version das Bilderpaket (`grafik-pack0..7.js`, je ~100 Bilder) neu gebaut werden. Die Artefakt-Version hat eine Datei-Obergrenze.
- Dynamische Posen: in `app/quellen/2b-grafik.js` steht `DYNC` (Klassen mit `_d0..2`-Bildern), in `pixelkunst/rig2.py` die Funktion `dynify`.

## Nachtrag (aus dem Chat vom 17.12.2026)
- Im Git-Repo liegt nur die **fertig gebaute Web-Version** (`index.html`, `grafik/`, `icons/`, `fonts/`, `lib/`, `sw.js`, `manifest.webmanifest`, `products.json`).
- Die Ordner `app/` (Quellen, `bauen.py`, `bauen_web.py`) und `pixelkunst/` (Zeichen-Skripte, `gen2.py`, `rig2.py`) liegen **nicht** im Repo, nur auf dem Rechner des Nutzers. Wer die Grafik neu erzeugen will, braucht sie lokal.
- `grafik/` enthaelt ~918 Dateien: 832 `held_*` (Helden als **Ebenen**: Kopf, Koerper, Kleidung getrennt, werden in der App zusammengesetzt), 48 `gegner_*` (24 Monster, je normal/wuetend, `_b` = gespiegelt), 14 `fx_*`, 22 `wpn_*`, dazu `anim.json` und `fx.json`.
- Eindruck der Pixel-Art: Gegner (z. B. Drache, Golem) sind sauber gezeichnet, mit Licht und Schatten. Helden-Koepfe wirken im Verhaeltnis klein.
- Naechster Wunsch des Nutzers: das Projekt erweitern und im Terminal weiterarbeiten (dort sind eigene Programme installiert). Fehlende Posen (Bogenschuetze, Magier, Pirat, Sprungpose) sind weiter offen.

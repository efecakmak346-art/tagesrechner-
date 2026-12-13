# KI für deinen Freund: Anleitung (ca. 15 Minuten, kostet nichts)

Ziel: Dein Gemini-Schlüssel bleibt privat bei Cloudflare. Dein Freund bekommt einen Link und muss nichts eingeben.

## 1. Gemini-Schlüssel holen (nur im kostenlosen Kontingent!)
1. Öffne https://aistudio.google.com/apikey und melde dich mit deinem Google-Konto an.
2. Tippe auf "Create API key". Nimm KEIN Projekt, für das du Abrechnung (Billing) eingerichtet hast. Dann kann nichts kosten.
3. Kopiere den Schlüssel. Zeig ihn niemandem, auch nicht mir.

Hinweis: Im kostenlosen Kontingent darf Google Eingaben und Fotos laut seinen Bedingungen eventuell auswerten. Das gilt dann auch für die Fotos deines Freundes.

## 2. Gratis-Konto bei Cloudflare
1. https://dash.cloudflare.com/sign-up, Konto anlegen (Mail + Passwort, keine Kreditkarte nötig).

## 3. Den Dienst anlegen
1. Im Dashboard: Workers & Pages > Create > Create Worker. Name zum Beispiel "tagesrechner-ki". Deploy.
2. "Edit code": Alles löschen und den Inhalt der Datei `worker/worker.js` aus diesem Projekt einfügen. Deploy.
3. Settings > Variables and Secrets > Add:
   - `GEMINI_KEY` als **Secret**: dein Gemini-Schlüssel
   - `ACCESS_CODE` als **Secret**: ein langer Code, den du dir ausdenkst (mindestens 20 Zeichen, Buchstaben und Zahlen)
   - `ALLOWED_ORIGIN` als **Text**: `https://efecakmak346-art.github.io`
4. Deploy. Notiere die Adresse (endet auf `.workers.dev`).

## 4. Link für deinen Freund bauen
1. Öffne `https://efecakmak346-art.github.io/tagesrechner-/zugang.html`.
2. Trage die Adresse und den Zugangscode ein, tippe "Link bauen".
3. Schick den Link nur deinem Freund. Wenn er ihn öffnet, ist die KI sofort eingerichtet.

## Wenn der Link in falsche Hände gerät
Ändere in Cloudflare den `ACCESS_CODE`, baue einen neuen Link und gib ihn nur deinem Freund. Der alte Link funktioniert dann nicht mehr.

## Grenzen
- Gemini hat im kostenlosen Kontingent Limits pro Minute und Tag. Sind sie aufgebraucht, kommt eine Fehlermeldung und es geht später wieder.
- Wer Link oder Code hat, kann die KI nutzen. Gib ihn nur Leuten, denen du vertraust.

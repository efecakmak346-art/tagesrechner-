// Packt das ganze Spiel in eine HTML-Datei (für die Online-Seite): node spiel/zeichnen/eine_datei.js ziel.html
const fs = require("fs"), path = require("path");
const ziel = process.argv[2];
if (!ziel) throw new Error("Zieldatei fehlt: node eine_datei.js ziel.html");
const lies = (f, k) => fs.readFileSync(path.join(__dirname, "..", f), k || "utf8");
const bilder = Object.fromEntries(fs.readdirSync(path.join(__dirname, "..", "grafik")).map(f => ["grafik/" + f, "data:image/png;base64," + lies("grafik/" + f, "base64")]));
// Bildpfade auf die eingebetteten Daten umlenken, ohne den Spielcode zu ändern
let davor = `<script>(function(){var B=${JSON.stringify(bilder)},d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{get:d.get,set:function(v){d.set.call(this,B[v]||v)}})})()</script>\n`;
const html = lies("index.html")
  .replace("<title>Spiel – Wiese</title>", '<title>Ninja-Spiel</title>\n<meta name="claude:search" content="Ein Pixel-Action-Spiel: Ein Ninja läuft über eine Wiese, kämpft gegen Skelette, sammelt Beute und steigt Stufen auf. Gesteuert mit Maus und Tastatur.">')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
    const code = lies(f); if (/<\/script/i.test(code)) throw new Error(f);
    const v = davor; davor = ""; return v + "<script>\n" + code + "</script>";
  });
fs.writeFileSync(ziel, html);

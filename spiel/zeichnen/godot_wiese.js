// Speichert den Wiesenboden der Browser-Fassung als godot/grafik/wiese.png (braucht Playwright)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), url = require("url");
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(url.pathToFileURL(path.join(__dirname, "..", "index.html")) + "?neu=1");
  await p.waitForFunction("welt !== null", null, { timeout: 60000 });
  const daten = await p.evaluate("welt.boden.toDataURL()");
  fs.writeFileSync(path.join(__dirname, "../../godot/grafik/wiese.png"), Buffer.from(daten.split(",")[1], "base64"));
  await b.close();
})();

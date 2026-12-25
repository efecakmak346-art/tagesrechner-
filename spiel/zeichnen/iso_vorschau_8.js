// Vorschaubild zum Umbau auf Blick über Eck (Rauten, zwei Hauswände, Lichtkreis). Braucht Playwright.
// node spiel/zeichnen/iso_vorschau_8.js  ->  iso_vorschau_8_tag.png, iso_vorschau_8_nacht.png
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), url = require("url");

function male() { // läuft im Browser, mit den Grafiken aus dem Spiel
  const B = 1920, H = 1080, c = document.createElement("canvas"); c.width = B; c.height = H;
  const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  const cu = START.x, cv = START.y + 20, cx = B / 2, cy = H / 2 + 40; // Weltpunkt in der Bildmitte
  const P = (u, v, h) => [Math.round(cx + (u - cu) - (v - cv)), Math.round(cy + ((u - cu) + (v - cv)) / 2 - (h || 0))];

  // Boden: jedes Bildpixel holt sich seinen Punkt aus dem flachen Wiesenboden
  const W = welt.boden, q = W.getContext("2d").getImageData(0, 0, W.width, W.height).data;
  const ziel = g.createImageData(B, H), z = ziel.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let u = Math.floor(cu + (y - cy) + (x - cx) / 2), v = Math.floor(cv + (y - cy) - (x - cx) / 2);
    u = ((u % W.width) + W.width) % W.width; v = ((v % W.height) + W.height) % W.height;
    const i = (y * B + x) * 4, j = (v * W.width + u) * 4;
    z[i] = q[j]; z[i + 1] = q[j + 1]; z[i + 2] = q[j + 2]; z[i + 3] = 255;
  }
  g.putImageData(ziel, 0, 0);

  const px = (x, y, f, w, h) => { g.fillStyle = f; g.fillRect(x, y, w || 1, h || 1); };
  const rausch = (a, b) => { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); };
  const rand = "#3a2233";

  function haus(u0, u1, v0, v1) {
    const hoch = 170, dach = 110, ueber = 22, vm = (v0 + v1) / 2;
    // Wandfarbe: a = Weg entlang der Wand, h = Höhe
    function wand(a, h, lang, schatten, teile) {
      if (a < 2 || a >= lang - 2) return rand;
      if (h < 26) { const s = (a + (Math.floor(h / 9) % 2) * 12) % 24; return h % 9 === 0 || s === 0 ? "#5d566b" : schatten ? "#7a728a" : "#958ca0"; }
      for (const t of teile) { const f = t(a, h); if (f) return f; }
      if (a < 14 || a >= lang - 14 || h > hoch - 14 || (h >= 26 && h < 36)) return schatten ? "#6d4428" : "#8a5a34";
      const r = rausch(a >> 1, h >> 1);
      return schatten ? (r < .08 ? "#b59f74" : "#c4ae80") : (r < .08 ? "#d6c08f" : "#e8d5a6");
    }
    const tuer = (a, h) => { const d = a - 80; if (d < 0 || d >= 64 || h >= 128) return null; if (d < 6 || d >= 58 || h >= 121) return "#5a3620"; if (d % 13 === 0) return "#7a4a28"; if ((h > 34 && h < 41) || (h > 90 && h < 97)) return "#5d566b"; if (d > 46 && d < 53 && h > 62 && h < 70) return "#f2c14e"; return "#a9723f"; };
    const fenster = von => (a, h) => { const d = a - von; if (d < -6 || d >= 62 || h < 58 || h >= 130) return null; if (h < 66) return "#5a3620"; if (h < 70) return (d + 8) % 12 < 6 ? ["#e8607a", "#f2e9d8", "#f2c14e"][Math.floor((d + 8) / 12) % 3] : "#3f7a3a"; if (d < 0 || d >= 56) return null; if (d < 6 || d >= 50 || h >= 123 || h < 76 || (d > 25 && d < 31) || (h > 97 && h < 103)) return "#8a5a34"; return (d + h) % 40 < 9 ? "#8fb4d8" : "#4a6590"; };
    function flaeche(start, steil, lang, schatten, teile) {
      for (let a = 0; a < lang; a++) { const bx = start[0] + a, by = start[1] + Math.floor(a * steil);
        for (let h = 0; h < hoch; h++) px(bx, by - h, wand(a, h, lang, schatten, teile)); px(bx, by, rand); }
    }
    function dreieck(u) { // Giebel über der rechten Wand
      for (let v = v0; v <= v1; v += .5) { const oben = dach * (1 - Math.abs(v - vm) / ((v1 - v0) / 2));
        for (let h = 0; h <= oben; h++) { const p = P(u, v, hoch + h); px(p[0], p[1], h > oben - 4 || h < 8 || Math.abs(v - vm) < 4 ? "#6d4428" : "#bfa97c"); } }
    }
    function dachflaeche(rvon, dunkel) { // rvon: Traufe (v), läuft zum First in der Mitte
      for (let u = u0 - ueber; u <= u1 + ueber; u += .5) for (let t = 0; t <= 1; t += .0035) {
        const p = P(u, rvon + (vm - rvon) * t, hoch - 12 + t * (dach + 14));
        const reihe = Math.floor(t * 12), s = Math.floor((u + (reihe % 2) * 9) / 18), fuge = (t * 12) % 1 < .14 || ((u + (reihe % 2) * 9) % 18 + 18) % 18 < 2;
        const kante = u < u0 - ueber + 3 || u > u1 + ueber - 3 || t < .02 || t > .97;
        px(p[0], p[1], kante ? rand : fuge ? (dunkel ? "#5e2a2c" : "#8a3a30") : rausch(s, reihe) < .3 ? (dunkel ? "#8a4236" : "#cf6b4a") : (dunkel ? "#773631" : "#b5533c"), 2, 2);
      }
    }
    const a = P(u0, v1), b = P(u1, v1);
    g.fillStyle = "rgba(20,14,30,.35)"; g.beginPath();
    [P(u0, v1), P(u1, v1), P(u1, v0), P(u1 + 90, v0), P(u1 + 90, v1 + 50), P(u0 + 60, v1 + 50)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill();
    flaeche(a, .5, u1 - u0, false, [tuer, fenster(190)]);
    flaeche(b, -.5, v1 - v0, true, [fenster(70)]);
    dreieck(u1);
    dachflaeche(v1 + ueber, false);
  }

  function schatten(x, y, b) { g.fillStyle = "rgba(20,14,30,.35)"; g.beginPath(); g.ellipse(x, y, b, b / 2.4, 0, 0, 7); g.fill(); }
  const dinge = [];
  const ding = (u, v, bild, fx, fy, b) => dinge.push({ t: u + v, m: () => { const p = P(u, v); schatten(p[0], p[1], b); g.drawImage(bild, p[0] - fx, p[1] - fy); } });
  const baum = DINGE.baum(0), tanne = DINGE.tanne(0), busch = DINGE.busch(0), fels = DINGE.fels(0);
  const zelle = (img, spalte) => { const k = document.createElement("canvas"); k.width = 96; k.height = 144; const t = k.getContext("2d"); t.imageSmoothingEnabled = false; t.drawImage(img, spalte * 192, 0, 192, 288, 0, 0, 96, 144); return k; };
  // Lage der Dinge relativ zum Ninja: (rechts, unten) im Bild
  const bei = (x, y) => [cu + y + x / 2, cv + y - x / 2];
  [[-760, -120], [-640, 260], [620, -300], [800, -60]].forEach(([x, y]) => ding(...bei(x, y), baum, baum.fussX || 168, baum.fussY || 430, 90));
  [[760, 90], [870, 140], [690, 150], [-850, -360], [-730, -420], [330, -470], [480, -450]].forEach(([x, y]) => ding(...bei(x, y), tanne, tanne.fussX || tanne.width / 2, tanne.fussY || tanne.height - 8, 55));
  [[-300, 300], [250, 200], [-520, 60], [430, -120]].forEach(([x, y]) => ding(...bei(x, y), busch, busch.fussX || 24, busch.fussY || 44, 18));
  [[150, 330], [-80, -60], [520, 160]].forEach(([x, y]) => ding(...bei(x, y), fels, fels.fussX || 24, fels.fussY || 40, 14));
  const hb = bei(-290, -150); // vordere Hausecke
  dinge.push({ t: hb[0] + hb[1] - 60, m: () => haus(hb[0] - 280, hb[0], hb[1] - 210, hb[1]) });
  ding(cu, cv, zelle(roh.unten, 0), 48, 140, 26);
  const skelett = gegnerBild("skelett").normal;
  [[360, 40], [440, 90], [395, 130]].forEach(([x, y]) => ding(...bei(x, y), skelett, 60, 112, 26));
  const fackeln = [bei(-360, -20), bei(230, -170)];
  fackeln.forEach(([u, v]) => dinge.push({ t: u + v, m: () => { const [x, y] = P(u, v); schatten(x, y, 12);
    px(x - 3, y - 62, "#5a3620", 7, 62); px(x - 5, y - 66, "#3a2233", 11, 6); px(x - 6, y - 84, "#d8552a", 13, 18); px(x - 4, y - 90, "#f2a23a", 9, 18); px(x - 2, y - 86, "#ffe27a", 5, 12); } }));
  dinge.sort((a, b) => a.t - b.t).forEach(d => d.m());

  // Licht in Stufen mit Punktraster, damit es zum Pixelstil passt
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const roher = g.getImageData(0, 0, B, H);
  function licht(nacht) {
    const bild = new ImageData(new Uint8ClampedArray(roher.data), B, H), d = bild.data;
    const quellen = [[...P(cu, cv), nacht ? 520 : 1150, 0]].concat(nacht ? fackeln.map(([u, v]) => { const p = P(u, v); return [p[0], p[1] - 40, 330, 1]; }) : []);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      let hell = 0, warm = 0;
      for (const [lx, ly, r, f] of quellen) { const k = Math.max(0, 1 - Math.hypot(x - lx, (y - ly) * 1.6) / r); const w = Math.min(1, k * 1.7); if (w > hell) hell = w; if (f) warm = Math.max(warm, w); }
      const stufen = 9, s = Math.min(1, Math.floor(hell * stufen + bayer[(y >> 1 & 3) * 4 + (x >> 1 & 3)] / 16) / stufen);
      const min = nacht ? .07 : .5, m = min + (1 - min) * s, i = (y * B + x) * 4;
      d[i] *= m * (1 + .12 * warm); d[i + 1] *= m; d[i + 2] *= m * (nacht ? 1.12 - .25 * s : 1);
    }
    g.putImageData(bild, 0, 0); return c.toDataURL();
  }
  return [licht(false), licht(true)];
}

(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }), p = await b.newPage();
  await p.goto(url.pathToFileURL(path.join(__dirname, "..", "index.html")) + "?neu=1");
  await p.waitForFunction("welt !== null && bereit >= 1 + Object.keys(roh).length + Object.keys(gegnerRoh).length", null, { timeout: 60000 });
  const bilder = await p.evaluate(male);
  ["tag", "nacht"].forEach((n, i) => fs.writeFileSync(path.join(__dirname, "iso_vorschau_8_" + n + ".png"), Buffer.from(bilder[i].split(",")[1], "base64")));
  await b.close();
})();

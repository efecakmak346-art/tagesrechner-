// Welt für die Godot-Fassung aus der Browser-Fassung: godot/welt.json und godot/grafik/ding_*.png (braucht Playwright).
// Bild = (u - v, (u + v) / 2), 1 Bildpunkt = 1 Weltpunkt. Danach: godot --headless --path godot --import
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), url = require("url");

function male() { // läuft im Browser, mit den Grafiken aus dem Spiel
  const SCHATTEN = "rgba(20,14,30,.35)";
  const bilder = {}, fuss = {};
  const merke = (name, c, fx, fy) => { bilder[name] = c.toDataURL(); fuss[name] = [fx, fy]; };

  // Freistehende Dinge: weicher ovaler Bodenschatten wie in iso_vorschau_8.js
  function stehend(name, o, r) {
    const fx = Math.max(o.fussX, r + 1), fy = o.fussY, c = leinwand(Math.max(o.width - o.fussX, r + 1) + fx, Math.max(o.height, fy + Math.ceil(r / 2.4) + 1)), g = c.getContext("2d");
    g.fillStyle = SCHATTEN; g.beginPath(); g.ellipse(fx, fy, r, r / 2.4, 0, 0, 7); g.fill();
    g.drawImage(o, fx - o.fussX, 0);
    merke(name, c, fx, fy);
  }

  // Zaun und Hecke: 48 Weltpunkte entlang +u. s = Strecke ab Stückanfang, boden(s) = Bodenzeile dort.
  // Die Nachbarstücke werden mitgemalt und wieder abgeschnitten, damit Kontur und Laub nahtlos passen.
  const M = 24, BREIT = 48 + 2 * M, HOCH = 120, FY = 90;
  const boden = s => FY + Math.floor((s - 24) / 2);
  function stueck(name, links, rechts, male) {
    const roh = leinwand(BREIT, HOCH), f = stift(roh.getContext("2d"));
    male((farbe, x, y, b, h) => f(farbe, x + M, y, b, h));
    umrande(roh);
    const c = leinwand(BREIT, HOCH), g = c.getContext("2d"), x0 = links ? M : 0, x1 = rechts ? M + 48 : BREIT;
    g.drawImage(roh, x0, 0, x1 - x0, HOCH, x0, 0, x1 - x0, HOCH);
    g.globalCompositeOperation = "destination-over"; g.fillStyle = SCHATTEN;
    for (let x = x0 + (links ? 0 : M - 3); x < x1 - (rechts ? 0 : M - 8); x++) g.fillRect(x, boden(x - M) - 4, 1, 10);
    merke(name, c, M + 24, FY);
  }

  function zaun(v) {
    const links = (v & 1) > 0, rechts = (v & 2) > 0;
    stueck("ding_zaun_" + v, links, rechts, f => {
      const latte = (von, bis, h) => { for (let s = von; s < bis; s++) { const y = boden(s) - h; f(HOLZ[3], s, y, 1, 3); f(HOLZ[2], s, y + 3, 1, 5); f(HOLZ[1], s, y + 8, 1, 3); } };
      for (const n of [-1, 0, 1]) {
        if (n === -1 && !links || n === 1 && !rechts) continue;
        const a = n * 48;
        if (n || links) { latte(a, a + 20, 42); latte(a, a + 20, 22); }
        if (n || rechts) { latte(a + 28, a + 48, 42); latte(a + 28, a + 48, 22); }
      }
      for (const n of [-1, 0, 1]) {
        if (n === -1 && !links || n === 1 && !rechts) continue;
        const a = n * 48 + 18;
        for (let s = a; s < a + 10; s++) { const y = boden(s); f(s < a + 3 ? HOLZ[3] : s < a + 7 ? HOLZ[2] : HOLZ[1], s, y - 56, 1, 56); }
        for (let k = 0; k <= 6; k++) { // rechte Seite und Deckel
          const s = a + 9 + k, y = boden(a + 9) - (k >> 1);
          if (k) f(k < 5 ? HOLZ[1] : HOLZ[0], s, y - 56, 1, 56);
          for (let i = a; i < a + 10; i++) f(HOLZ[4], i + k, boden(i) - (k >> 1) - 58, 1, 3);
        }
        for (const h of [36, 16]) f(STAMM[0], a + 4, boden(a + 4) - h, 3, 3);
      }
    });
  }

  function hecke(v) {
    const links = v > 0, rechts = v < 5, H = 30, T = 16; // Höhe, Tiefe nach hinten
    stueck("ding_hecke_" + v, links, rechts, roh => {
      // in Weltkoordinaten der ganzen Hecke rechnen, damit beide Nachbarn an der Naht dasselbe malen
      const f = (farbe, x, y, b, h) => roh(farbe, x - v * 48, y - v * 24, b, h);
      const von = links ? -48 : 0, bis = rechts ? 96 : 48, g = x => boden(x - v * 48) + v * 24;
      for (let x = v * 48 + von; x < v * 48 + bis; x++) {
        for (let k = 0; k <= T; k++) f(LAUB2[2], x + k, g(x) - (k >> 1) - H, 1, 3);
        f(LAUB2[1], x, g(x) - H, 1, H);
      }
      if (!rechts) for (let k = 1; k <= T; k++) f(LAUB2[0], v * 48 + 47 + k, g(v * 48 + 47) - (k >> 1) - H, 1, H);
      const laub = [];
      for (let n = v + von / 48; n < v + bis / 48; n++) for (let i = 0; i < 26; i++) {
        const oben = i < 18, x = n * 48 + Math.floor(oben ? streu(i, n, 40) * 48 : (i - 18) * 6 + streu(i, n, 40) * 4), k = oben ? Math.floor((i % 3 + streu(i, n, 41)) / 3 * T) : 0;
        laub.push([k, x, g(x) - (k >> 1) - H + (oben ? 1 : 5 + Math.floor(streu(i, n, 43) * 5)), 4 + Math.floor(streu(i, n, 42) * 3), streu(i, n, 45) > (oben ? .3 : .7) ? LAUB : LAUB2]);
      }
      laub.sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(l => bueschel(f, l[1] + l[0], l[2], l[3], l[4]));
      for (let n = v + von / 48; n < v + bis / 48; n++) for (let i = 0; i < 22; i++) { // dunkle Vorderseite
        const x = n * 48 + Math.floor(streu(i, n + 3, 41) * 46);
        f(i % 3 ? LAUB2[0] : LAUB2[2], x, g(x) - 3 - Math.floor(streu(i, n + 9, 41) * 14), 3, 2);
      }
    });
  }

  // Das schräge Haus aus iso_vorschau_8.js auf dem echten Grundriss
  function haus(d) {
    const u0 = d.x - 192, u1 = d.x + 192, v0 = d.y - 240, v1 = d.y, FX = 240, FY = 460;
    const c = leinwand(770, 640), g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    const P = (u, v, h) => [Math.round(FX + (u - d.x) - (v - d.y)), Math.round(FY + ((u - d.x) + (v - d.y)) / 2 - (h || 0))];
    const px = (x, y, f, w, h) => { g.fillStyle = f; g.fillRect(x, y, w || 1, h || 1); };
    const rausch = (a, b) => { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); };
    const rand = "#3a2233";
    const hoch = 170, dach = 110, ueber = 22, vm = (v0 + v1) / 2;
    function wand(a, h, lang, schatten, teile) {
      if (a < 2 || a >= lang - 2) return rand;
      if (h < 26) { const s = (a + (Math.floor(h / 9) % 2) * 12) % 24; return h % 9 === 0 || s === 0 ? "#5d566b" : schatten ? "#7a728a" : "#958ca0"; }
      for (const t of teile) { const f = t(a, h); if (f) return f; }
      if (a < 14 || a >= lang - 14 || h > hoch - 14 || (h >= 26 && h < 36)) return schatten ? "#6d4428" : "#8a5a34";
      const r = rausch(a >> 1, h >> 1);
      return schatten ? (r < .08 ? "#b59f74" : "#c4ae80") : (r < .08 ? "#d6c08f" : "#e8d5a6");
    }
    const tuer = (a, h) => { const d = a - 160; if (d < 0 || d >= 64 || h >= 128) return null; if (d < 6 || d >= 58 || h >= 121) return "#5a3620"; if (d % 13 === 0) return "#7a4a28"; if ((h > 34 && h < 41) || (h > 90 && h < 97)) return "#5d566b"; if (d > 46 && d < 53 && h > 62 && h < 70) return "#f2c14e"; return "#a9723f"; };
    const fenster = von => (a, h) => { const d = a - von; if (d < -6 || d >= 62 || h < 58 || h >= 130) return null; if (h < 66) return "#5a3620"; if (h < 70) return (d + 8) % 12 < 6 ? ["#e8607a", "#f2e9d8", "#f2c14e"][Math.floor((d + 8) / 12) % 3] : "#3f7a3a"; if (d < 0 || d >= 56) return null; if (d < 6 || d >= 50 || h >= 123 || h < 76 || (d > 25 && d < 31) || (h > 97 && h < 103)) return "#8a5a34"; return (d + h) % 40 < 9 ? "#8fb4d8" : "#4a6590"; };
    function flaeche(start, steil, lang, schatten, teile) {
      for (let a = 0; a < lang; a++) { const bx = start[0] + a, by = start[1] + Math.floor(a * steil);
        for (let h = 0; h < hoch; h++) px(bx, by - h, wand(a, h, lang, schatten, teile)); px(bx, by, rand); }
    }
    function dreieck(u) {
      for (let v = v0; v <= v1; v += .5) { const oben = dach * (1 - Math.abs(v - vm) / ((v1 - v0) / 2));
        for (let h = 0; h <= oben; h++) { const p = P(u, v, hoch + h); px(p[0], p[1], h > oben - 4 || h < 8 || Math.abs(v - vm) < 4 ? "#6d4428" : "#bfa97c"); } }
    }
    function dachflaeche(rvon) {
      for (let u = u0 - ueber; u <= u1 + ueber; u += .5) for (let t = 0; t <= 1; t += .0035) {
        const p = P(u, rvon + (vm - rvon) * t, hoch - 12 + t * (dach + 14));
        const reihe = Math.floor(t * 12), s = Math.floor((u + (reihe % 2) * 9) / 18), fuge = (t * 12) % 1 < .14 || ((u + (reihe % 2) * 9) % 18 + 18) % 18 < 2;
        const kante = u < u0 - ueber + 3 || u > u1 + ueber - 3 || t < .02 || t > .97;
        px(p[0], p[1], kante ? rand : fuge ? "#8a3a30" : rausch(s, reihe) < .3 ? "#cf6b4a" : "#b5533c", 2, 2);
      }
    }
    g.fillStyle = SCHATTEN; g.beginPath();
    [P(u0, v1), P(u1, v1), P(u1, v0), P(u1 + 90, v0), P(u1 + 90, v1 + 50), P(u0 + 60, v1 + 50)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill();
    flaeche(P(u0, v1), .5, u1 - u0, false, [tuer, fenster(52), fenster(276)]);
    flaeche(P(u1, v1), -.5, v1 - v0, true, [fenster(92)]);
    dreieck(u1);
    dachflaeche(v1 + ueber);
    merke("ding_haus", c, FX, FY);
  }

  const RADIUS = { baum: 90, tanne: 55, busch: 18, fels: 14, stumpf: 18 };
  const dinge = DINGE_ORTE.map(d => {
    const name = "ding_" + d.art + (["tanne", "zaun", "hecke"].includes(d.art) ? "_" + d.v : "");
    if (!bilder[name]) {
      if (d.art === "haus") haus(d);
      else if (d.art === "zaun") zaun(d.v);
      else if (d.art === "hecke") hecke(d.v);
      else stehend(name, DINGE[d.art](d.v), RADIUS[d.art]);
    }
    return { bild: name, x: d.x, y: d.y, abdruck: ABDRUCK[d.art] };
  });
  return { bilder, welt: { start: [START.x, START.y], karte: KARTE.map(z => z.join("")), bilder: fuss, dinge } };
}

(async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }), p = await b.newPage();
  await p.goto(url.pathToFileURL(path.join(__dirname, "..", "index.html")) + "?neu=1");
  await p.waitForFunction("welt !== null", null, { timeout: 60000 });
  const { bilder, welt } = await p.evaluate(male);
  const ziel = path.join(__dirname, "../../godot");
  for (const n in bilder) fs.writeFileSync(path.join(ziel, "grafik", n + ".png"), Buffer.from(bilder[n].split(",")[1], "base64"));
  fs.writeFileSync(path.join(ziel, "welt.json"), JSON.stringify(welt));
  await b.close();
})();

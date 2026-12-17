// PNG lesen/schreiben ohne Zusatzpakete. Bild = { w, h, d: RGBA-Buffer }.
const fs = require("fs"), zlib = require("zlib");

function lies(datei) {
  const b = fs.readFileSync(datei);
  let o = 8, w, h, typ, plte, trns;
  const idat = [];
  while (o < b.length) {
    const l = b.readUInt32BE(o), name = b.toString("ascii", o + 4, o + 8), c = b.subarray(o + 8, o + 8 + l);
    if (name === "IHDR") { w = c.readUInt32BE(0); h = c.readUInt32BE(4); typ = c[9]; if (c[8] !== 8) throw new Error(datei + ": nur 8 Bit"); }
    if (name === "PLTE") plte = c;
    if (name === "tRNS") trns = c;
    if (name === "IDAT") idat.push(c);
    o += 12 + l;
  }
  const n = { 6: 4, 2: 3, 3: 1 }[typ], s = w * n, roh = zlib.inflateSync(Buffer.concat(idat)), z = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) {
    const f = roh[y * (s + 1)];
    for (let x = 0; x < s; x++) {
      const a = x >= n ? z[y * s + x - n] : 0, u = y ? z[(y - 1) * s + x] : 0, c = x >= n && y ? z[(y - 1) * s + x - n] : 0;
      let p = 0;
      if (f === 1) p = a; else if (f === 2) p = u; else if (f === 3) p = (a + u) >> 1;
      else if (f === 4) { const q = a + u - c, A = Math.abs(q - a), B = Math.abs(q - u), C = Math.abs(q - c); p = A <= B && A <= C ? a : B <= C ? u : c; }
      z[y * s + x] = roh[y * (s + 1) + 1 + x] + p;
    }
  }
  const d = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    if (typ === 3) { const k = z[i]; plte.copy(d, i * 4, k * 3, k * 3 + 3); d[i * 4 + 3] = trns && k < trns.length ? trns[k] : 255; }
    else { z.copy(d, i * 4, i * n, i * n + 3); d[i * 4 + 3] = n === 4 ? z[i * n + 3] : 255; }
  }
  return { w, h, d };
}

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function block(name, daten) {
  const kopf = Buffer.concat([Buffer.from(name), daten]), l = Buffer.alloc(4), p = Buffer.alloc(4);
  let c = 0xffffffff;
  for (const x of kopf) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  l.writeUInt32BE(daten.length); p.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([l, kopf, p]);
}

function schreibe(datei, { w, h, d }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const roh = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) d.copy(roh, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  fs.writeFileSync(datei, Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), block("IHDR", ihdr), block("IDAT", zlib.deflateSync(roh, { level: 9 })), block("IEND", Buffer.alloc(0))]));
}

module.exports = { lies, schreibe };

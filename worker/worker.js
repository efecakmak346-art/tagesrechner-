// Vermittler-Dienst für den Tagesrechner (Cloudflare Worker).
// Er hält deinen Gemini-Schlüssel geheim und leitet nur Anfragen weiter, die den richtigen Zugangscode mitschicken.
//
// Einstellungen im Cloudflare-Dashboard (Settings > Variables and Secrets):
//   GEMINI_KEY      (Secret)  dein Gemini-Schlüssel aus Google AI Studio
//   ACCESS_CODE     (Secret)  ein langer Zugangscode, den du dir ausdenkst (mindestens 20 Zeichen)
//   ALLOWED_ORIGIN  (Text)    https://efecakmak346-art.github.io
const MODEL = "gemini-flash-latest";
const MAX_BYTES = 8 * 1024 * 1024;

function same(a, b) { // Vergleich ohne Zeitunterschied
  a = String(a || ""); b = String(b || "");
  let d = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": originOk && origin ? origin : (allowed[0] || "*"),
      "Access-Control-Allow-Headers": "content-type, x-access-code",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };
    const out = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "content-type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return out(405, { error: "nur POST" });
    if (!originOk) return out(403, { error: "Herkunft nicht erlaubt" });
    if (!env.GEMINI_KEY || !env.ACCESS_CODE) return out(500, { error: "Dienst ist nicht fertig eingerichtet" });
    if (!same(req.headers.get("x-access-code"), env.ACCESS_CODE)) return out(401, { error: "Zugangscode falsch" });

    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX_BYTES) return out(413, { error: "Anfrage zu groß" });
    let body;
    try { const txt = await req.text(); if (txt.length > MAX_BYTES) return out(413, { error: "Anfrage zu groß" }); body = JSON.parse(txt); }
    catch (e) { return out(400, { error: "kein JSON" }); }
    if (!body || !Array.isArray(body.contents)) return out(400, { error: "contents fehlt" });

    // Nur das Nötige weitergeben: keine Werkzeuge, keine anderen Modelle
    const gc = body.generationConfig || {};
    const payload = {
      contents: body.contents,
      generationConfig: {
        temperature: typeof gc.temperature === "number" ? Math.min(Math.max(gc.temperature, 0), 1) : 0.2,
        responseMimeType: gc.responseMimeType === "application/json" ? "application/json" : "text/plain",
        maxOutputTokens: 4096
      }
    };
    let up;
    try {
      up = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify(payload)
      });
    } catch (e) { return out(502, { error: "KI nicht erreichbar" }); }
    const txt = await up.text();
    return new Response(txt, { status: up.status, headers: { ...cors, "content-type": "application/json" } });
  }
};

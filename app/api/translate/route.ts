export const runtime = "nodejs";

const LANG_NAMES: Record<string, string> = { en: "en", uz: "uz", ru: "ru" };

function decodeEntities(value: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return value
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (entity, name: string) => named[name.toLowerCase()] ?? entity)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectLanguage(text: string): string {
  if (/[^\x00-\x7F]/.test(text) && /[А-Яа-яЁёЎўҚқҒғҲҳ]/.test(text)) {
    if (/[ЎўҚқҒғҲҳ]/.test(text)) return "uz";
    return "ru";
  }
  if (/[oʻ‘’gʻ‘’]/i.test(text) || /\b(va|bilan|uchun|haqida|bor|emas)\b/i.test(text)) return "uz";
  return "en";
}

async function libreTranslate(text: string, source: string, target: string, endpoint: string, apiKey?: string) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: text, source, target, format: "text", api_key: apiKey || undefined }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("LibreTranslate unavailable");
  const data = await response.json();
  if (typeof data.translatedText !== "string") throw new Error("No translation returned");
  return decodeEntities(data.translatedText);
}

async function myMemoryTranslate(text: string, source: string, target: string) {
  const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}%7C${target}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Translation provider unavailable");
  const data = await response.json();
  const translated = data?.responseData?.translatedText;
  if (typeof translated !== "string") throw new Error("No translation returned");
  return decodeEntities(translated);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const target = LANG_NAMES[body.target] ? body.target : "uz";
    const source = LANG_NAMES[body.source] ? body.source : detectLanguage(text);
    if (!text) return Response.json({ error: "Text is required." }, { status: 400 });
    if (text.length > 5000) return Response.json({ error: "Selection is too long." }, { status: 413 });
    if (source === target) return Response.json({ translation: text, source, target });

    const endpoint = process.env.LIBRETRANSLATE_URL || "https://libretranslate.com/translate";
    try {
      const translation = await libreTranslate(text, source, target, endpoint, process.env.LIBRETRANSLATE_API_KEY);
      return Response.json({ translation, source, target });
    } catch {
      try {
        const translation = await myMemoryTranslate(text, source, target);
        return Response.json({ translation, source, target });
      } catch {
        return Response.json({ error: "Translation service is temporarily unavailable." }, { status: 502 });
      }
    }
  } catch {
    return Response.json({ error: "Unable to reach the translation service." }, { status: 502 });
  }
}

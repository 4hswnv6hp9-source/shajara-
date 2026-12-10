export const runtime = "nodejs";

function decodeEntities(value: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return value
    .replace(/&#(\d+);/g, (_, decimal: string) => String.fromCodePoint(Number(decimal)))
    .replace(/&#x([\da-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&([a-z]+);/gi, (entity, name: string) => named[name.toLowerCase()] ?? entity)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(request: Request) {
  try {
    const { text, target } = await request.json();
    if (!text || typeof text !== "string") return Response.json({ error: "Text is required." }, { status: 400 });
    if (text.length > 1200) return Response.json({ error: "Selection is too long." }, { status: 400 });

    const targetLanguage = target === "ru" ? "ru" : "uz";
    const endpoint = process.env.LIBRETRANSLATE_URL || "https://libretranslate.com/translate";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text, source: "en", target: targetLanguage, format: "text", api_key: process.env.LIBRETRANSLATE_API_KEY || undefined }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const data = await response.json();
        if (typeof data.translatedText === "string" && data.translatedText.trim()) {
          return Response.json({ translation: decodeEntities(data.translatedText), source: text, target: targetLanguage });
        }
      }
    } catch { /* Continue to the public fallback provider. */ }

    const fallbackUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en%7C${targetLanguage}`;
    const fallbackResponse = await fetch(fallbackUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (fallbackResponse.ok) {
      const fallbackData = await fallbackResponse.json();
      const translated = fallbackData?.responseData?.translatedText;
      if (typeof translated === "string" && translated.trim()) {
        return Response.json({ translation: decodeEntities(translated), source: text, target: targetLanguage });
      }
    }
    return Response.json({ error: "Translation service is temporarily unavailable." }, { status: 502 });
  } catch {
    return Response.json({ error: "Unable to reach the translation service." }, { status: 502 });
  }
}

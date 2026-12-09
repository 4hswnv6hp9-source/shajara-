export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { text, target } = await request.json();
    if (!text || typeof text !== "string") {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }
    if (text.length > 1200) {
      return Response.json({ error: "Selection is too long." }, { status: 400 });
    }

    const targetLanguage = target === "ru" ? "ru" : "uz";

    const endpoint = process.env.LIBRETRANSLATE_URL || "https://libretranslate.com/translate";
    const libreResponse = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source: "en",
        target: targetLanguage,
        format: "text",
        api_key: process.env.LIBRETRANSLATE_API_KEY || undefined,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (libreResponse.ok) {
      const libreData = await libreResponse.json();
      if (libreData.translatedText) {
        return Response.json({ translation: libreData.translatedText, source: text, target: targetLanguage });
      }
    }

    const fallbackEndpoint = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en%7C${targetLanguage}`;
    const fallbackResponse = await fetch(fallbackEndpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (fallbackResponse.ok) {
      const fallbackData = await fallbackResponse.json();
      const translated = fallbackData?.responseData?.translatedText;
      if (typeof translated === "string" && translated.trim()) {
        return Response.json({ translation: translated, source: text, target: targetLanguage });
      }
    }

    return Response.json({ error: "Translation service is temporarily unavailable." }, { status: 502 });
  } catch {
    return Response.json({ error: "Unable to reach the translation service." }, { status: 502 });
  }
}

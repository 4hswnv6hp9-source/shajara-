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
    const response = await fetch(endpoint, {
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
    });

    if (!response.ok) {
      return Response.json({ error: "Translation service is temporarily unavailable." }, { status: 502 });
    }

    const data = await response.json();
    if (!data.translatedText) {
      return Response.json({ error: "Translation unavailable for this text." }, { status: 404 });
    }

    return Response.json({ translation: data.translatedText, source: text, target: targetLanguage });
  } catch {
    return Response.json({ error: "Unable to reach the translation service." }, { status: 502 });
  }
}

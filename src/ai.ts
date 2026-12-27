import { NewsItem } from "./news";

// Birinchisi band bo'lsa, keyingisi sinaladi
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.1-flash-lite"];
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

async function askGemini(body: object): Promise<any> {
  for (const model of MODELS) {
    const res = await fetch(`${BASE}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY as string,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    }).catch((err) => {
      console.log(model, "ulanmadi:", err.message);
    });

    if (res?.ok) return res.json();
    if (res) console.log(model, "javob bermadi:", res.status);
    await new Promise((resolve) => setTimeout(resolve, 2000)); // 2 soniya kutish
  }
  throw new Error("Gemini modellarining hech biri javob bermadi");
}

// Har bir yangilik uchun o'zbekcha matn qaytaradi (tartibi o'zgarmaydi)
export async function toUzbek(items: NewsItem[]): Promise<string[]> {
  const list = items
    .map((item, i) => `${i + 1}. ${item.title}\n${item.text}`)
    .join("\n\n");

  const prompt = `Quyidagi ${items.length} ta AI yangiligini o'zbek tiliga (lotin yozuvida) o'gir.
Har biri uchun: title - qisqa sarlavha, summary - 1-2 gaplik sodda xulosa.
Faqat berilgan ma'lumotdan foydalan, o'zingdan qo'shma. Kompaniya va mahsulot nomlarini o'zgartirma.
Javobda aynan ${items.length} ta element bo'lsin, tartibini o'zgartirma.

${list}`;

  const data = await askGemini({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      // Javob shakli: [{ title, summary }, ...]
      responseSchema: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: { title: { type: "STRING" }, summary: { type: "STRING" } },
          required: ["title", "summary"],
        },
      },
    },
  });

  const result: { title: string; summary: string }[] = JSON.parse(
    data.candidates[0].content.parts[0].text,
  );
  if (!Array.isArray(result) || result.length !== items.length) {
    throw new Error("Gemini javobi kutilgan shaklda emas");
  }
  return result.map((r) => `${r.title}\n${r.summary}`);
}

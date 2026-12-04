// Обращение к Google Gemini API. Работает только на сервере: ключ не попадает в браузер.

const DEFAULT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.1-flash-lite"];

export type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };
export type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

export class GeminiUnavailable extends Error {}

function modelList(): string[] {
  const fromEnv = process.env.GEMINI_MODEL?.trim();
  return fromEnv ? [fromEnv, ...DEFAULT_MODELS.filter((m) => m !== fromEnv)] : DEFAULT_MODELS;
}

// Пробует модели по очереди. Если модель недоступна или превышен лимит, переходит к следующей.
export async function generate(options: {
  system: string;
  contents: GeminiContent[];
  json?: boolean;
  temperature?: number;
}): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new GeminiUnavailable("GEMINI_API_KEY is not set");

  const body = {
    systemInstruction: { parts: [{ text: options.system }] },
    contents: options.contents,
    generationConfig: {
      temperature: options.temperature ?? 0.4,
      ...(options.json ? { responseMimeType: "application/json" } : {}),
    },
  };

  let lastError = "";
  for (const model of modelList()) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000),
        },
      );
      if (!res.ok) {
        lastError = `${model}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`;
        console.error("Gemini error", lastError);
        // Неверный ключ: другие модели тоже не помогут
        if (res.status === 400 && lastError.includes("API_KEY_INVALID")) break;
        continue;
      }
      const data = await res.json();
      const text: string | undefined = data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("");
      if (text && text.trim()) return text.trim();
      lastError = `${model}: empty response`;
    } catch (e) {
      lastError = `${model}: ${(e as Error).message}`;
      console.error("Gemini request failed", lastError);
    }
  }
  throw new GeminiUnavailable(lastError || "all models failed");
}

// Достаёт JSON из ответа модели, даже если он обёрнут в ```json ... ```
export function parseJson<T>(text: string): T {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  return JSON.parse(start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned) as T;
}

// Убирает длинные тире и лишнюю разметку из текста модели
export function tidy(s: string): string {
  return s
    .replace(/\s*—\s*/g, " - ")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#+\s*/gm, "")
    .trim();
}

// POST /api/chat - ответы на вопросы пользователя по его отчёту
import { NextResponse } from "next/server";
import { describeForAi, LANG_NAMES } from "@/lib/conclusion";
import { generate, tidy, type GeminiContent } from "@/lib/gemini";
import { readAnalyzeRequest } from "@/lib/validate";

export const maxDuration = 60;

type Msg = { role: "user" | "bot"; text: string };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const req = readAnalyzeRequest(body);
  const messages: Msg[] = Array.isArray(body?.messages) ? body.messages : [];
  const history = messages
    .filter((m) => (m.role === "user" || m.role === "bot") && typeof m.text === "string" && m.text.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
  if (!req || history.length === 0 || history[history.length - 1].role !== "user") {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const system = `Ты финансовый консультант сервиса RPP Business. Пользователь - владелец или бухгалтер малого бизнеса в Казахстане. Ниже его финансовые данные и рассчитанные показатели (суммы в тысячах тенге).

${describeForAi(req)}

Правила:
- Отвечай на ${LANG_NAMES[req.lang]} языке, коротко: обычно 3-6 предложений.
- Опирайся на цифры выше. Если пользователь спрашивает «что будет, если...», посчитай, как изменятся показатели, и покажи расчёт в одну-две строки.
- Если вопрос не о финансах компании, вежливо верни разговор к отчёту.
- Не давай гарантий (например, что банк точно одобрит кредит) и не советуй конкретные банки или ценные бумаги.
- Пиши простым текстом без markdown и без длинного тире. Для списка используй строки, начинающиеся с "- ".`;

  const contents: GeminiContent[] = history.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }],
  }));

  try {
    const text = await generate({ system, contents, temperature: 0.5 });
    return NextResponse.json({ reply: tidy(text) });
  } catch (e) {
    console.error("chat failed", (e as Error).message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

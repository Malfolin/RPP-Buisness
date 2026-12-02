// POST /api/analyze - заключение ИИ по рассчитанным показателям
import { NextResponse } from "next/server";
import { describeForAi, LANG_NAMES, ruleBasedConclusion, type Conclusion } from "@/lib/conclusion";
import { generate, parseJson, tidy } from "@/lib/gemini";
import { readAnalyzeRequest } from "@/lib/validate";

export const maxDuration = 60;

export async function POST(request: Request) {
  const req = readAnalyzeRequest(await request.json().catch(() => null));
  if (!req) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const system = `Ты финансовый аналитик, который помогает владельцам малого и среднего бизнеса в Казахстане понять их финансовую отчётность.
Тебе дают исходные цифры компании и уже рассчитанные показатели. Показатели посчитаны правильно: не пересчитывай их и не придумывай цифр, которых нет в данных.
Пиши на ${LANG_NAMES[req.lang]} языке, просто и конкретно, как для владельца бизнеса без экономического образования. Называй конкретные цифры из данных. Учитывай отрасль: например, в торговле нормальны большие запасы, в услугах их почти нет.
Не используй длинное тире, markdown, эмодзи, вводные фразы вроде «Конечно» или «Важно отметить».
Ответ строго в JSON:
{"summary": "2-3 предложения: общее состояние и главная проблема или главное преимущество",
 "strengths": ["до 3 пунктов"],
 "risks": ["до 4 пунктов, самые серьёзные первыми"],
 "recommendations": ["3-5 конкретных действий, которые владелец может сделать в ближайшие месяцы"]}
Каждый пункт - одно-два предложения. Если сильных сторон нет, верни пустой массив strengths.`;

  try {
    const text = await generate({
      system,
      contents: [{ role: "user", parts: [{ text: describeForAi(req) }] }],
      json: true,
      temperature: 0.4,
    });
    const p = parseJson<Partial<Conclusion>>(text);
    const list = (v: unknown) =>
      Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => tidy(x)).slice(0, 6) : [];
    if (typeof p.summary !== "string" || !p.summary.trim()) throw new Error("no summary");
    const result: Conclusion = {
      summary: tidy(p.summary),
      strengths: list(p.strengths),
      risks: list(p.risks),
      recommendations: list(p.recommendations),
      source: "ai",
    };
    return NextResponse.json(result);
  } catch (e) {
    console.error("analyze: fallback to rules", (e as Error).message);
    return NextResponse.json(ruleBasedConclusion(req));
  }
}

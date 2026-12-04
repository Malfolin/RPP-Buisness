// POST /api/analyze - заключение ИИ по рассчитанным показателям
import { NextResponse } from "next/server";
import { describeForAi, LANG_NAMES, ruleBasedConclusion, type Conclusion } from "@/lib/conclusion";
import { generate, parseJson, tidy } from "@/lib/gemini";
import { readAnalyzeRequest } from "@/lib/validate";

export const maxDuration = 60;

export async function POST(request: Request) {
  const req = readAnalyzeRequest(await request.json().catch(() => null));
  if (!req) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const multi = req.periods.length > 1;
  const system = `Ты финансовый аналитик, который помогает владельцам малого и среднего бизнеса в Казахстане понять их финансовую отчётность.
Тебе дают исходные цифры компании${multi ? " за несколько лет" : ""}, уже рассчитанные показатели и рассчитанные эффекты возможных действий. Всё посчитано правильно: не пересчитывай и не придумывай цифр, которых нет в данных.
Пиши на ${LANG_NAMES[req.lang]} языке, просто и конкретно, для владельца бизнеса без экономического образования. Называй конкретные цифры из данных, суммы указывай в тех же единицах, что в данных. Учитывай отрасль.
Причины проблем называй только как возможные гипотезы для проверки ("возможно", "стоит проверить"), не утверждай то, чего нет в данных.
В рекомендациях, где это возможно, указывай расчётный эффект строго из блока "Рассчитанные эффекты". Сам эффекты не считай.
Не используй длинное тире, markdown, эмодзи, вводные фразы вроде "Конечно" или "Важно отметить".
Ответ строго в JSON:
{"summary": "2-3 предложения: общее состояние за последний год и главная проблема или главное преимущество",
 "dynamics": "${multi ? "2-3 предложения о динамике по годам: что растёт, что падает, как меняется маржа, на что обратить внимание" : "пустая строка"}",
 "strengths": ["до 3 пунктов"],
 "risks": ["до 4 пунктов, самые серьёзные первыми; в каждом риск и его возможная причина"],
 "recommendations": ["3-5 конкретных действий на ближайшие месяцы, с расчётным эффектом, если он есть"]}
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
      dynamics: multi && typeof p.dynamics === "string" ? tidy(p.dynamics) : "",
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

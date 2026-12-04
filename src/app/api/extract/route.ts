// POST /api/extract - распознавание цифр из PDF или фото финансовой отчётности
import { NextResponse } from "next/server";
import { ALL_FIELDS, INDUSTRIES } from "@/lib/finance";
import { generate, parseJson } from "@/lib/gemini";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "no file" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "too big" }, { status: 413 });
  const mime = file.type || "application/octet-stream";
  if (!ALLOWED.includes(mime)) return NextResponse.json({ error: "type" }, { status: 415 });

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  const system = `Ты извлекаешь данные из финансовой отчётности компании (бухгалтерский баланс и отчёт о прибылях и убытках, обычно по формам Казахстана, на русском, казахском или английском).
В отчётности обычно две колонки: отчётный период и предыдущий (баланс: на конец и на начало периода; отчёт о прибылях: текущий и предыдущий год). Извлеки обе, если они есть.
Все суммы верни в ТЫСЯЧАХ тенге: если в документе тенге, раздели на 1000; если миллионы, умножь на 1000.
Убыток, отрицательный капитал и непокрытый убыток записывай отрицательным числом. Если строки нет, верни null. Не придумывай значения.
Поля каждого периода:
year - год, к которому относятся цифры (год конца периода)
cash - денежные средства и их эквиваленты
receivables - краткосрочная дебиторская задолженность (сумма всех строк краткосрочной дебиторской задолженности)
inventory - запасы
otherCurrent - все остальные краткосрочные (оборотные) активы, то есть итог оборотных активов минус cash, receivables и inventory
nonCurrent - итого долгосрочные активы
equity - итого собственный капитал
retainedEarnings - нераспределённая прибыль (непокрытый убыток)
longTermLiabilities - итого долгосрочные обязательства
shortTermLiabilities - итого краткосрочные обязательства
revenue - выручка от реализации
operatingProfit - операционная прибыль (если её нет, прибыль до налогообложения плюс расходы на финансирование)
netProfit - чистая прибыль (убыток) за период
Ответ строго в JSON:
{"company": "название, если указано, иначе пустая строка",
 "industry": "одно из: ${INDUSTRIES.join(", ")} (по виду деятельности, иначе other)",
 "periods": [ {период}, ... ] }
periods упорядочи от старого к новому, максимум 2 периода.`;

  try {
    const text = await generate({
      system,
      contents: [
        {
          role: "user",
          parts: [{ inline_data: { mime_type: mime, data: base64 } }, { text: "Извлеки данные из этого документа." }],
        },
      ],
      json: true,
      temperature: 0,
    });
    const p = parseJson<{ company?: unknown; industry?: unknown; periods?: Record<string, unknown>[] }>(text);
    const rawPeriods = Array.isArray(p.periods) ? p.periods.slice(-2) : [];
    const periods: { year: number | null; data: Record<string, number | null> }[] = [];
    for (const rp of rawPeriods) {
      const data: Record<string, number | null> = {};
      let found = 0;
      for (const k of ALL_FIELDS) {
        const v = rp?.[k] === null || rp?.[k] === undefined ? null : Number(rp[k]);
        data[k] = v !== null && Number.isFinite(v) ? Math.round(v * 10) / 10 : null;
        if (data[k] !== null) found++;
      }
      const y = Number(rp?.year);
      if (found >= 3) periods.push({ year: Number.isFinite(y) && y > 1990 && y < 2100 ? Math.round(y) : null, data });
    }
    if (periods.length === 0) return NextResponse.json({ error: "not a statement" }, { status: 422 });
    return NextResponse.json({
      periods,
      company: typeof p.company === "string" ? p.company.slice(0, 120) : "",
      industry: INDUSTRIES.includes(p.industry as never) ? p.industry : null,
    });
  } catch (e) {
    console.error("extract failed", (e as Error).message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

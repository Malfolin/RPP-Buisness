// Проверка данных, пришедших из браузера, перед отправкой в ИИ
import { ALL_FIELDS, INDUSTRIES, UNITS, type FinancialData, type Industry, type Unit } from "./finance";
import type { Lang } from "./i18n";
import type { AnalyzeRequest } from "./conclusion";

export function readAnalyzeRequest(body: unknown): AnalyzeRequest | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const lang: Lang = b.lang === "ru" || b.lang === "en" ? b.lang : "kk";
  const industry: Industry = INDUSTRIES.includes(b.industry as Industry) ? (b.industry as Industry) : "other";
  const unit: Unit = UNITS.includes(b.unit as Unit) ? (b.unit as Unit) : "thousand";
  const company = typeof b.company === "string" ? b.company.slice(0, 120) : "";
  if (!Array.isArray(b.periods) || b.periods.length < 1 || b.periods.length > 3) return null;
  if (!Array.isArray(b.years) || b.years.length !== b.periods.length) return null;
  const years = b.years.map((y) => Math.round(Number(y)));
  if (years.some((y) => !Number.isFinite(y) || y < 1990 || y > 2100)) return null;
  const periods: FinancialData[] = [];
  for (const raw of b.periods as Record<string, unknown>[]) {
    if (!raw || typeof raw !== "object") return null;
    const data = {} as FinancialData;
    for (const k of ALL_FIELDS) {
      const v = Number(raw[k]);
      if (!Number.isFinite(v) || Math.abs(v) > 1e13) return null;
      data[k] = v;
    }
    periods.push(data);
  }
  return { lang, industry, unit, company, years, periods };
}

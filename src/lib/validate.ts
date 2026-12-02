// Проверка данных, пришедших из браузера, перед отправкой в ИИ
import { ALL_FIELDS, INDUSTRIES, type FinancialData, type Industry } from "./finance";
import type { Lang } from "./i18n";
import type { AnalyzeRequest } from "./conclusion";

export function readAnalyzeRequest(body: unknown): AnalyzeRequest | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const lang: Lang = b.lang === "kk" || b.lang === "en" ? b.lang : "ru";
  const industry: Industry = INDUSTRIES.includes(b.industry as Industry) ? (b.industry as Industry) : "other";
  const company = typeof b.company === "string" ? b.company.slice(0, 120) : "";
  const raw = b.data as Record<string, unknown> | undefined;
  if (!raw || typeof raw !== "object") return null;
  const data = {} as FinancialData;
  for (const k of ALL_FIELDS) {
    const v = Number(raw[k]);
    if (!Number.isFinite(v) || Math.abs(v) > 1e13) return null;
    data[k] = v;
  }
  return { lang, industry, company, data };
}

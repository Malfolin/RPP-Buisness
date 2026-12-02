// Формат заключения и запасной вариант, который собирается по правилам,
// если ИИ недоступен (нет ключа, нет интернета, превышен лимит).

import { analyze, formatNorm, formatRatio, type FinancialData, type Industry } from "./finance";
import { DICTS, fill, type Lang } from "./i18n";

export interface Conclusion {
  summary: string;
  strengths: string[];
  risks: string[];
  recommendations: string[];
  source: "ai" | "rules";
}

export interface AnalyzeRequest {
  lang: Lang;
  company: string;
  industry: Industry;
  data: FinancialData;
}

export function ruleBasedConclusion(req: AnalyzeRequest): Conclusion {
  const t = DICTS[req.lang];
  const res = analyze(req.data);
  const company = req.company.trim() || t.companyLabel;
  const z = res.z.value === null ? "-" : res.z.value.toFixed(2).replace(".", req.lang === "en" ? "." : ",");

  const strengths = res.ratios
    .filter((r) => r.status === "green")
    .map((r) => fill(t.fbStrength, { name: t.ratios[r.key].name, value: formatRatio(r) }));

  // Сначала красные, потом жёлтые
  const weak = [...res.ratios.filter((r) => r.status === "red"), ...res.ratios.filter((r) => r.status === "yellow")];
  const risks = weak.map((r) =>
    fill(t.fbRisk, { name: t.ratios[r.key].name, value: formatRatio(r), norm: formatNorm(r.key) }),
  );
  const recommendations = weak.slice(0, 4).map((r) => t.fbRecs[r.key]);
  recommendations.push(t.fbRecGeneral);

  return {
    summary: fill(t.fbSummary[res.z.status], { company, z, n: res.greenCount }),
    strengths: strengths.length ? strengths : [t.fbNoStrengths],
    risks: risks.length ? risks : [t.fbNoRisks],
    recommendations,
    source: "rules",
  };
}

// Текстовое описание компании для ИИ: исходные цифры, итоги и показатели
export function describeForAi(req: AnalyzeRequest): string {
  const ru = DICTS.ru;
  const res = analyze(req.data);
  const lines: string[] = [];
  lines.push(`Компания: ${req.company.trim() || "не указано"}`);
  lines.push(`Отрасль: ${ru.industries[req.industry]}`);
  lines.push("Исходные данные (тыс. тенге):");
  (Object.keys(req.data) as (keyof FinancialData)[]).forEach((k) => {
    lines.push(`- ${ru.fields[k].label}: ${req.data[k]}`);
  });
  lines.push(`- Итого оборотные активы: ${res.totals.currentAssets}`);
  lines.push(`- Итого активы: ${res.totals.totalAssets}`);
  lines.push(`- Итого обязательства: ${res.totals.totalLiabilities}`);
  lines.push(`- Баланс сходится: ${res.totals.balanced ? "да" : `нет, разница ${res.totals.balanceDiff}`}`);
  lines.push("Рассчитанные показатели (значение / норма / оценка):");
  res.ratios.forEach((r) => {
    lines.push(
      `- ${ru.ratios[r.key].name}: ${formatRatio(r)} / ${formatNorm(r.key)} / ${ru.statusWord[r.status]}`,
    );
  });
  const f = (n: number | null) => (n === null ? "н/д" : n.toFixed(3));
  lines.push(
    `Z''-модель Альтмана: Z'' = ${f(res.z.value)} (X1=${f(res.z.x1)}, X2=${f(res.z.x2)}, X3=${f(res.z.x3)}, X4=${f(res.z.x4)}); зона: ${ru.zoneTitle[res.z.status]}. Пороги: выше 2,6 устойчиво, 1,1-2,6 серая зона, ниже 1,1 высокий риск.`,
  );
  return lines.join("\n");
}

export const LANG_NAMES: Record<Lang, string> = {
  ru: "русском",
  kk: "казахском (қазақ тілі, кириллица)",
  en: "английском",
};

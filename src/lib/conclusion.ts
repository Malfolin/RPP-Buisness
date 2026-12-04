// Формат заключения, описание компании для ИИ и запасной вариант заключения по правилам,
// если ИИ недоступен (нет ключа, нет интернета, превышен лимит).

import {
  ALL_FIELDS,
  analyze,
  computeEffects,
  formatNorm,
  formatRatio,
  groupResults,
  money,
  pctChange,
  type Effect,
  type FinancialData,
  type Industry,
  type Unit,
} from "./finance";
import { DICTS, fill, type Lang } from "./i18n";

export interface Conclusion {
  summary: string;
  dynamics: string;
  strengths: string[];
  risks: string[];
  recommendations: string[];
  source: "ai" | "rules";
}

export interface AnalyzeRequest {
  lang: Lang;
  company: string;
  industry: Industry;
  unit: Unit;
  years: number[];
  periods: FinancialData[]; // тыс. тенге, от старого года к новому
}

const pct = (v: number | null, lang: Lang) =>
  v === null ? "-" : (v >= 0 ? "+" : "") + (v * 100).toFixed(1).replace(".", lang === "en" ? "." : ",") + "%";

const num = (v: number, lang: Lang) => v.toFixed(2).replace(".", lang === "en" ? "." : ",");

export function effectText(e: Effect, lang: Lang, unit: Unit): string {
  const t = DICTS[lang];
  const isPct = e.ratio === "ros";
  const f = (v: number) => (isPct ? pct(v, lang).replace("+", "") : num(v, lang));
  return fill(t.effects[e.key], {
    amount: money(e.amount, unit) + " " + t.unitShort[unit],
    from: f(e.from),
    to: f(e.to),
  });
}

export function ruleBasedConclusion(req: AnalyzeRequest): Conclusion {
  const t = DICTS[req.lang];
  const last = req.periods[req.periods.length - 1];
  const res = analyze(last);
  const company = req.company.trim() || t.companyLabel;
  const z = res.z.value === null ? "-" : num(res.z.value, req.lang);

  const strengths = res.ratios
    .filter((r) => r.status === "green")
    .map((r) => fill(t.fbStrength, { name: t.ratios[r.key].name, value: formatRatio(r) }));

  const weak = [...res.ratios.filter((r) => r.status === "red"), ...res.ratios.filter((r) => r.status === "yellow")];
  const risks = weak.map((r) =>
    fill(t.fbRisk, { name: t.ratios[r.key].name, value: formatRatio(r), norm: formatNorm(r.key) }),
  );

  const effects = computeEffects(last);
  const recommendations = effects.map((e) => effectText(e, req.lang, req.unit));
  weak
    .filter((r) => !effects.some((e) => e.ratio === r.key))
    .slice(0, Math.max(0, 4 - effects.length))
    .forEach((r) => recommendations.push(t.fbRecs[r.key]));
  recommendations.push(t.fbRecGeneral);

  let dynamics = "";
  if (req.periods.length > 1) {
    const first = req.periods[0];
    dynamics = fill(t.fbDynamics, {
      from: req.years[0],
      to: req.years[req.years.length - 1],
      rev: pct(pctChange(first.revenue, last.revenue), req.lang),
      np0: money(first.netProfit, req.unit),
      np1: money(last.netProfit, req.unit),
      unit: t.unitShort[req.unit],
    });
  }

  return {
    summary: fill(t.fbSummary[res.z.status], { company, z, n: res.greenCount }),
    dynamics,
    strengths: strengths.length ? strengths : [t.fbNoStrengths],
    risks: risks.length ? risks.slice(0, 5) : [t.fbNoRisks],
    recommendations,
    source: "rules",
  };
}

// Текстовое описание компании для ИИ: исходные цифры по годам, показатели, группы, динамика, эффекты
export function describeForAi(req: AnalyzeRequest): string {
  const ru = DICTS.ru;
  const u = ru.unitShort[req.unit];
  const lines: string[] = [];
  const last = req.periods[req.periods.length - 1];
  lines.push(`Компания: ${req.company.trim() || "не указано"}`);
  lines.push(`Отрасль: ${ru.industries[req.industry]}`);
  lines.push(`Годы: ${req.years.join(", ")}. Все суммы в ${u}.`);
  lines.push("");
  lines.push(`Исходные данные (${u}), по годам ${req.years.join(" / ")}:`);
  for (const k of ALL_FIELDS) {
    lines.push(`- ${ru.fields[k].label}: ${req.periods.map((p) => money(p[k], req.unit)).join(" / ")}`);
  }
  const results = req.periods.map((p) => analyze(p));
  lines.push(`- Итого активы: ${results.map((r) => money(r.totals.totalAssets, req.unit)).join(" / ")}`);
  lines.push(
    `- Баланс сходится: ${results.map((r) => (r.totals.balanced ? "да" : "нет, разница " + money(r.totals.balanceDiff, req.unit))).join(" / ")}`,
  );
  lines.push("");
  lines.push(`Рассчитанные показатели по годам ${req.years.join(" / ")} (норма; оценка за последний год):`);
  const lastRes = results[results.length - 1];
  lastRes.ratios.forEach((r, i) => {
    const vals = results.map((x) => formatRatio(x.ratios[i])).join(" / ");
    lines.push(`- ${ru.ratios[r.key].name}: ${vals} (норма ${formatNorm(r.key)}; ${ru.statusWord[r.status]})`);
  });
  const f = (n: number | null) => (n === null ? "н/д" : n.toFixed(2));
  lines.push(
    `- Z'' Альтмана: ${results.map((r) => f(r.z.value)).join(" / ")}; зона за последний год: ${ru.zoneTitle[lastRes.z.status]} (выше 2,6 устойчиво, 1,1-2,6 серая зона, ниже 1,1 высокий риск)`,
  );
  lines.push(
    "Группы за последний год: " +
      groupResults(lastRes.ratios)
        .map((g) => `${ru.groups[g.key]} - ${ru.statusWord[g.status]}`)
        .join("; "),
  );
  if (req.periods.length > 1) {
    const first = req.periods[0];
    const margin = (p: FinancialData) => (p.revenue ? ((p.netProfit / p.revenue) * 100).toFixed(1) + "%" : "н/д");
    lines.push("");
    lines.push(
      `Динамика ${req.years[0]}-${req.years[req.years.length - 1]}: выручка ${pct(pctChange(first.revenue, last.revenue), "ru")}, ` +
        `чистая прибыль ${money(first.netProfit, req.unit)} -> ${money(last.netProfit, req.unit)} ${u}, ` +
        `чистая маржа ${req.periods.map(margin).join(" -> ")}, ` +
        `краткосрочные обязательства ${pct(pctChange(first.shortTermLiabilities, last.shortTermLiabilities), "ru")}.`,
    );
  }
  const effects = computeEffects(last);
  if (effects.length) {
    lines.push("");
    lines.push("Рассчитанные эффекты возможных действий (посчитаны кодом, используй эти цифры как есть):");
    effects.forEach((e) => lines.push("- " + effectText(e, "ru", req.unit)));
  }
  return lines.join("\n");
}

export const LANG_NAMES: Record<Lang, string> = {
  ru: "русском",
  kk: "казахском (қазақ тілі, кириллица)",
  en: "английском",
};

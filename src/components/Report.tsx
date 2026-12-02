"use client";

// Результат анализа: итоговая оценка риска, шкала Z'', таблица показателей и заключение ИИ.

import {
  RATIO_KEYS,
  Z_DISTRESS,
  Z_SAFE,
  formatNorm,
  formatRatio,
  type AnalysisResult,
  type Status,
} from "@/lib/finance";
import { fill, type Dict, type Lang } from "@/lib/i18n";
import type { AnalyzeRequest, Conclusion } from "@/lib/conclusion";

const STATUS_BAR: Record<Status, string> = {
  green: "bg-ok",
  yellow: "bg-warn",
  red: "bg-bad",
  na: "bg-line-strong",
};
const STATUS_TEXT: Record<Status, string> = {
  green: "text-ok",
  yellow: "text-warn",
  red: "text-bad",
  na: "text-muted",
};
const STATUS_SOFT: Record<Status, string> = {
  green: "bg-ok-soft",
  yellow: "bg-warn-soft",
  red: "bg-bad-soft",
  na: "bg-paper",
};

// Шкала от -2 до 6: этого хватает, чтобы показать все три зоны
const SCALE_MIN = -2;
const SCALE_MAX = 6;
const pos = (z: number) => ((Math.min(SCALE_MAX, Math.max(SCALE_MIN, z)) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

function fmt(n: number, lang: Lang, digits = 2) {
  const s = n.toFixed(digits);
  return lang === "en" ? s : s.replace(".", ",");
}

interface Props {
  t: Dict;
  lang: Lang;
  request: AnalyzeRequest;
  result: AnalysisResult;
  conclusion: Conclusion | null;
  loading: boolean;
  onRetry: () => void;
  onEdit: () => void;
}

export default function Report({ t, lang, request, result, conclusion, loading, onRetry, onEdit }: Props) {
  const z = result.z;
  const date = new Date().toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU");
  const company = request.company.trim() || "-";
  const weights = [6.56, 3.26, 6.72, 1.05];
  const xs = [z.x1, z.x2, z.x3, z.x4];

  return (
    <section className="print-sheet mt-12 border border-line bg-sheet">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b-2 border-ink px-4 py-3 sm:px-6">
        <h2 className="font-serif text-2xl">{t.resultTitle}</h2>
        <p className="text-sm text-muted">
          {company} · {t.industries[request.industry]} · {date}
        </p>
      </div>

      {/* Итоговая оценка */}
      <div className="grid border-b border-line md:grid-cols-[1fr_1.1fr]">
        <div className={"flex gap-4 p-4 sm:p-6 " + STATUS_SOFT[z.status]}>
          <span className={"w-1.5 shrink-0 " + STATUS_BAR[z.status]} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t.zLabel}</p>
            <p className={"mt-1 font-serif text-3xl font-bold " + STATUS_TEXT[z.status]}>{t.zoneTitle[z.status]}</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed">
              {z.value === null && z.status === "green" ? t.zNoLiabilities : t.zoneText[z.status]}
            </p>
            <p className="mt-3 text-sm font-medium">
              {fill(t.greenCount, { n: result.greenCount, total: RATIO_KEYS.length })}
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Z''</span>
            <span className="num text-4xl font-medium">{z.value === null ? "-" : fmt(z.value, lang)}</span>
          </div>

          <div className="relative mt-5">
            <div className="flex h-2.5 overflow-hidden">
              <div className="bg-bad" style={{ width: `${pos(Z_DISTRESS)}%` }} />
              <div className="bg-warn" style={{ width: `${pos(Z_SAFE) - pos(Z_DISTRESS)}%` }} />
              <div className="flex-1 bg-ok" />
            </div>
            {z.value !== null && (
              <div
                className="absolute -top-2 h-6.5 w-0.5 -translate-x-1/2 bg-ink"
                style={{ left: `${pos(z.value)}%` }}
                aria-hidden
              />
            )}
            <div className="relative mt-2 h-4 text-[11px] text-muted">
              <span className="num absolute -translate-x-1/2" style={{ left: `${pos(Z_DISTRESS)}%` }}>
                {fmt(Z_DISTRESS, lang, 1)}
              </span>
              <span className="num absolute -translate-x-1/2" style={{ left: `${pos(Z_SAFE)}%` }}>
                {fmt(Z_SAFE, lang, 1)}
              </span>
            </div>
            <div className="mt-1 flex text-[10px] uppercase tracking-wider text-muted sm:text-[11px]">
              <span style={{ width: `${pos(Z_DISTRESS)}%` }}>{t.zScaleRed}</span>
              <span style={{ width: `${pos(Z_SAFE) - pos(Z_DISTRESS)}%` }}>{t.zScaleYellow}</span>
              <span className="flex-1 text-right">{t.zScaleGreen}</span>
            </div>
          </div>

          {z.value !== null && (
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer text-accent underline-offset-4 hover:underline">{t.zParts}</summary>
              <table className="num mt-3 w-full text-xs">
                <tbody>
                  {xs.map((x, i) => (
                    <tr key={i} className="border-b border-line last:border-b-0">
                      <td className="py-1.5 pr-2">X{i + 1}</td>
                      <td className="py-1.5 pr-2 text-right">{x === null ? "-" : fmt(x, lang, 3)}</td>
                      <td className="py-1.5 pr-2 text-right text-muted">× {fmt(weights[i], lang)}</td>
                      <td className="py-1.5 text-right">= {x === null ? "-" : fmt(x * weights[i], lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
        </div>
      </div>

      {/* Таблица показателей */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-strong text-left text-xs uppercase tracking-wider text-muted">
              <th className="px-4 py-2.5 font-semibold sm:px-6">{t.tableIndicator}</th>
              <th className="hidden px-3 py-2.5 text-right font-semibold sm:table-cell">{t.tableValue}</th>
              <th className="hidden px-3 py-2.5 text-right font-semibold sm:table-cell">{t.tableNorm}</th>
              <th className="hidden px-4 py-2.5 font-semibold sm:table-cell sm:px-6">{t.tableStatus}</th>
            </tr>
          </thead>
          <tbody>
            {result.ratios.map((r) => (
              <tr key={r.key} className="border-b border-line align-top">
                <td className="px-4 py-3 sm:px-6">
                  <span className="font-medium">{t.ratios[r.key].name}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{t.ratios[r.key].what}</span>
                  <span className="mt-0.5 block text-[11px] italic text-muted/80">{t.ratios[r.key].formula}</span>
                  <span className="mt-2 flex items-center justify-between gap-3 sm:hidden">
                    <span className="num text-base">
                      {formatRatio(r)} <span className="text-xs text-muted">({formatNorm(r.key)})</span>
                    </span>
                    <span className={"inline-flex items-center gap-2 font-medium " + STATUS_TEXT[r.status]}>
                      <span className={"h-2.5 w-2.5 rounded-full " + STATUS_BAR[r.status]} />
                      {t.statusWord[r.status]}
                    </span>
                  </span>
                </td>
                <td className="num hidden px-3 py-3 text-right text-base sm:table-cell">{formatRatio(r)}</td>
                <td className="num hidden px-3 py-3 text-right text-muted sm:table-cell">{formatNorm(r.key)}</td>
                <td className="hidden px-4 py-3 sm:table-cell sm:px-6">
                  <span className={"inline-flex items-center gap-2 font-medium " + STATUS_TEXT[r.status]}>
                    <span className={"h-2.5 w-2.5 rounded-full " + STATUS_BAR[r.status]} />
                    {t.statusWord[r.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!result.totals.balanced && (
        <p className="border-b border-line bg-warn-soft px-4 py-2.5 text-sm text-warn sm:px-6">{t.errNotBalanced}</p>
      )}

      {/* Заключение */}
      <div className="p-4 sm:p-6">
        <h3 className="font-serif text-xl">{t.aiTitle}</h3>

        {loading && !conclusion && (
          <div className="mt-4 space-y-2.5" aria-busy>
            <p className="text-sm text-muted">{t.aiLoading}</p>
            <div className="h-3 w-11/12 animate-pulse bg-line/70" />
            <div className="h-3 w-9/12 animate-pulse bg-line/70" />
            <div className="h-3 w-10/12 animate-pulse bg-line/70" />
          </div>
        )}

        {conclusion && (
          <div className="mt-4">
            <p className="max-w-3xl text-[15px] leading-relaxed">{conclusion.summary}</p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h4 className="border-b border-line pb-1.5 text-xs font-semibold uppercase tracking-wider text-ok">
                  {t.aiStrengths}
                </h4>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed">
                  {(conclusion.strengths.length ? conclusion.strengths : [t.aiNone]).map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-ok">+</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="border-b border-line pb-1.5 text-xs font-semibold uppercase tracking-wider text-bad">
                  {t.aiRisks}
                </h4>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed">
                  {(conclusion.risks.length ? conclusion.risks : [t.aiNone]).map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-bad">!</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <h4 className="mt-6 border-b border-line pb-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              {t.aiRecs}
            </h4>
            <ol className="mt-2 space-y-2 text-sm leading-relaxed">
              {conclusion.recommendations.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="num text-muted">{i + 1}.</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>

            <p className="mt-6 text-xs text-muted">
              {conclusion.source === "ai" ? t.aiSourceAi : t.aiSourceRules}
              {conclusion.source === "rules" && (
                <button onClick={onRetry} className="no-print ml-2 text-accent underline underline-offset-2">
                  {t.aiRetry}
                </button>
              )}
            </p>
          </div>
        )}
      </div>

      <div className="no-print flex flex-wrap gap-3 border-t border-line px-4 py-3 text-sm sm:px-6">
        <button onClick={() => window.print()} className="border border-line-strong bg-white px-3 py-1.5 hover:border-ink">
          {t.printBtn}
        </button>
        <button onClick={onEdit} className="px-3 py-1.5 text-muted underline-offset-4 hover:underline">
          {t.editData}
        </button>
      </div>
    </section>
  );
}

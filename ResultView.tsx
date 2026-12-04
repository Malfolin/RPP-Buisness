"use client";

// Вкладка «Результат»: Dashboard, показатели по годам, график, заключение ИИ, чат.
// Эта же вкладка печатается как PDF-отчёт.

import {
  ALL_FIELDS,
  GROUPS,
  RATIO_KEYS,
  THRESHOLDS,
  Z_DISTRESS,
  Z_SAFE,
  formatNorm,
  formatRatio,
  groupResults,
  money,
  type AnalysisResult,
  type RatioResult,
  type Status,
} from "@/lib/finance";
import { fill, type Dict, type Lang } from "@/lib/i18n";
import type { AnalyzeRequest, Conclusion } from "@/lib/conclusion";
import Chat, { type ChatMessage } from "./Chat";
import TrendChart from "./TrendChart";

export const DOT: Record<Status, string> = { green: "bg-ok", yellow: "bg-warn", red: "bg-bad", na: "bg-neutral-300" };
export const TEXT: Record<Status, string> = { green: "text-ok", yellow: "text-warn", red: "text-bad", na: "text-muted" };

const SCALE_MIN = -2;
const SCALE_MAX = 6;
const pos = (z: number) => ((Math.min(SCALE_MAX, Math.max(SCALE_MIN, z)) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;

export function fmt(n: number, lang: Lang, digits = 2) {
  const s = n.toFixed(digits);
  return lang === "en" ? s : s.replace(".", ",");
}

// Положение значения на полоске «0 ... норма ... 2×норма»: метка нормы стоит посередине
function barPos(r: RatioResult): number {
  if (r.value === null) return 0;
  const t = THRESHOLDS[r.key];
  if (!t.higherIsBetter) {
    // долговая нагрузка: меньше - лучше, полоска показывает запас до порога
    return Math.max(0, Math.min(100, (1 - r.value / (t.yellow * 1.5)) * 100));
  }
  return Math.max(0, Math.min(100, (r.value / (t.green * 2)) * 100));
}

function normPos(k: RatioResult["key"]): number {
  const t = THRESHOLDS[k];
  return t.higherIsBetter ? 50 : (1 - t.green / (t.yellow * 1.5)) * 100;
}

interface Props {
  t: Dict;
  lang: Lang;
  request: AnalyzeRequest;
  results: AnalysisResult[];
  conclusion: Conclusion | null;
  loading: boolean;
  onRetry: () => void;
  onEdit: () => void;
  messages: ChatMessage[];
  setMessages: (m: ChatMessage[]) => void;
}

export default function ResultView({ t, lang, request, results, conclusion, loading, onRetry, onEdit, messages, setMessages }: Props) {
  const last = results[results.length - 1];
  const z = last.z;
  const years = request.years;
  const lastYear = years[years.length - 1];
  const groups = groupResults(last.ratios);
  const company = request.company.trim() || "-";
  const period = years.length > 1 ? `${years[0]}-${lastYear}` : String(lastYear);
  const label = "text-[11px] font-semibold uppercase tracking-wider";

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="print-only text-xs text-muted">RPP Business · {t.printTitle}</p>
          <h1 className="font-serif text-3xl leading-tight sm:text-4xl">{company}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.industries[request.industry]} · {period} · {t.units[request.unit]}
          </p>
        </div>
        <div className="no-print flex gap-2">
          <button onClick={() => window.print()} className="bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:opacity-85">
            {t.printBtn}
          </button>
          <button onClick={onEdit} className="border border-ink px-4 py-2.5 text-sm hover:bg-fill">
            {t.editData}
          </button>
        </div>
      </div>

      {/* Dashboard */}
      <div className="mt-6 grid border border-ink md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="bg-ink p-5 text-white">
          <p className={label + " text-neutral-400"}>{fill(t.dashZ, { year: lastYear })}</p>
          <p className="num mt-1 text-5xl font-medium">{z.value === null ? "-" : fmt(z.value, lang)}</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <span className={"h-2.5 w-2.5 rounded-full " + DOT[z.status]} />
            {t.zoneTitle[z.status]}
          </p>
          <div className="relative mt-4">
            <div className="flex h-1.5">
              <div className="bg-bad" style={{ width: `${pos(Z_DISTRESS)}%` }} />
              <div className="bg-warn" style={{ width: `${pos(Z_SAFE) - pos(Z_DISTRESS)}%` }} />
              <div className="flex-1 bg-ok" />
            </div>
            {z.value !== null && (
              <div className="absolute -top-1.5 h-4.5 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${pos(z.value)}%` }} />
            )}
            <div className="relative mt-1.5 h-4 text-[10px] text-neutral-400">
              <span className="num absolute -translate-x-1/2" style={{ left: `${pos(Z_DISTRESS)}%` }}>
                {fmt(Z_DISTRESS, lang, 1)}
              </span>
              <span className="num absolute -translate-x-1/2" style={{ left: `${pos(Z_SAFE)}%` }}>
                {fmt(Z_SAFE, lang, 1)}
              </span>
            </div>
          </div>
          {results.length > 1 && (
            <p className="num mt-2 text-xs text-neutral-300">
              {results.map((r, i) => `${years[i]}: ${r.z.value === null ? "-" : fmt(r.z.value, lang)}`).join("  →  ")}
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-neutral-300">
            {z.value === null && z.status === "green" ? t.zNoLiabilities : t.zoneText[z.status]}
          </p>
        </div>
        {groups.map((g) => (
          <div key={g.key} className="border-t border-line p-5 md:border-l md:border-t-0">
            <p className={label + " text-muted"}>{t.groups[g.key]}</p>
            <p className={"mt-2 flex items-center gap-2 text-sm font-semibold " + TEXT[g.status]}>
              <span className={"h-2.5 w-2.5 rounded-full " + DOT[g.status]} />
              {t.statusWord[g.status]}
            </p>
            <p className="num mt-1 text-xs text-muted">
              {g.greens} / {g.total}
            </p>
            <p className="mt-2 text-sm leading-snug text-muted">
              {g.status === "green" || !g.worst
                ? t.groupAllGreen
                : fill(t.groupWorst, {
                    name: t.ratios[g.worst.key].name,
                    value: formatRatio(g.worst),
                    norm: formatNorm(g.worst.key),
                  })}
            </p>
          </div>
        ))}
      </div>

      {!last.totals.balanced && (
        <p className="mt-3 border-l-2 border-warn pl-3 text-sm text-warn">{t.errNotBalanced}</p>
      )}

      {/* Показатели по годам и график */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="border border-line p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold">{t.byYears}</h3>
            <span className="text-xs text-muted">{t.byYearsHint}</span>
          </div>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-muted">
                <th className="py-2 pr-2 text-left font-semibold">{t.tableIndicator}</th>
                {years.map((y) => (
                  <th key={y} className="num hidden px-2 py-2 text-right font-semibold sm:table-cell">
                    {y}
                  </th>
                ))}
                <th className="hidden px-2 py-2 text-right font-semibold sm:table-cell">{t.tableNorm}</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((gk) => (
                <GroupRows key={gk} gk={gk} t={t} lang={lang} results={results} years={years} />
              ))}
            </tbody>
          </table>
        </div>
        <div className="border border-line p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-semibold">{t.chartTitle}</h3>
            <span className="text-xs text-muted">{t.unitShort[request.unit]}</span>
          </div>
          <TrendChart t={t} lang={lang} years={years} periods={request.periods} unit={request.unit} />
        </div>
      </div>

      {/* Заключение ИИ */}
      <div className="mt-6 border border-ink">
        <div className="flex flex-wrap items-baseline justify-between gap-2 bg-ink px-4 py-3 text-white sm:px-5">
          <h3 className="text-[15px] font-semibold">{t.aiTitle}</h3>
          {conclusion && (
            <span className="text-xs text-neutral-400">
              {conclusion.source === "ai" ? "Google Gemini" : ""}
            </span>
          )}
        </div>
        <div className="p-4 sm:p-5">
          {loading && !conclusion && (
            <div className="space-y-2.5" aria-busy>
              <p className="text-sm text-muted">{t.aiLoading}</p>
              <div className="h-3 w-11/12 animate-pulse bg-fill" />
              <div className="h-3 w-9/12 animate-pulse bg-fill" />
              <div className="h-3 w-10/12 animate-pulse bg-fill" />
            </div>
          )}
          {conclusion && (
            <>
              <p className="max-w-3xl text-[15px] leading-relaxed">{conclusion.summary}</p>
              {conclusion.dynamics && (
                <div className="mt-5">
                  <h4 className={label + " text-muted"}>{t.aiDynamics}</h4>
                  <p className="mt-1.5 max-w-3xl text-sm leading-relaxed">{conclusion.dynamics}</p>
                </div>
              )}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <ListBlock title={t.aiStrengths} color="text-ok" mark="+" items={conclusion.strengths.length ? conclusion.strengths : [t.aiNone]} />
                <ListBlock title={t.aiRisks} color="text-bad" mark="!" items={conclusion.risks.length ? conclusion.risks : [t.aiNone]} />
              </div>
              <h4 className={label + " mt-6 border-b border-line pb-1.5 text-ink"}>{t.aiRecs}</h4>
              <ol className="mt-2 space-y-2 text-sm leading-relaxed">
                {conclusion.recommendations.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="num text-faint">{i + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-xs text-muted">
                {conclusion.source === "ai" ? t.aiSourceAi : t.aiSourceRules}
                {conclusion.source === "rules" && (
                  <button onClick={onRetry} className="no-print ml-2 underline underline-offset-2">
                    {t.aiRetry}
                  </button>
                )}
              </p>
            </>
          )}
        </div>
      </div>

      <Chat t={t} request={request} messages={messages} setMessages={setMessages} />

      {/* Исходные данные: только в PDF-отчёте */}
      <div className="print-only print-break mt-8">
        <h3 className="font-serif text-xl">
          {t.printInputs} ({t.units[request.unit]})
        </h3>
        <table className="mt-3 w-full text-xs">
          <thead>
            <tr className="border-b border-ink">
              <th className="py-1.5 text-left">{t.tableIndicator}</th>
              {years.map((y) => (
                <th key={y} className="num py-1.5 text-right">
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALL_FIELDS.map((k) => (
              <tr key={k} className="border-b border-line">
                <td className="py-1.5">{t.fields[k].label}</td>
                {request.periods.map((p, i) => (
                  <td key={i} className="num py-1.5 text-right">
                    {money(p[k], request.unit)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-[10px] text-muted">
          {t.printGenerated} · {new Date().toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "en" ? "en-GB" : "ru-RU")} ·{" "}
          {t.footerDisclaimer}
        </p>
      </div>
    </section>
  );
}

function ListBlock({ title, color, mark, items }: { title: string; color: string; mark: string; items: string[] }) {
  return (
    <div>
      <h4 className={"border-b border-line pb-1.5 text-[11px] font-semibold uppercase tracking-wider " + color}>{title}</h4>
      <ul className="mt-2 space-y-2 text-sm leading-relaxed">
        {items.map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className={color}>{mark}</span>
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GroupRows({
  gk,
  t,
  lang,
  results,
  years,
}: {
  gk: keyof typeof GROUPS;
  t: Dict;
  lang: Lang;
  results: AnalysisResult[];
  years: number[];
}) {
  const keys = GROUPS[gk];
  return (
    <>
      <tr>
        <td colSpan={years.length + 2} className="pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">
          {t.groups[gk]}
        </td>
      </tr>
      {keys.map((k) => {
        const idx = RATIO_KEYS.indexOf(k);
        const series = results.map((r) => r.ratios[idx]);
        const cur = series[series.length - 1];
        const prev = series.length > 1 ? series[series.length - 2] : null;
        let arrow = "";
        if (prev && prev.value !== null && cur.value !== null && cur.value !== prev.value) {
          const up = cur.value > prev.value;
          const good = THRESHOLDS[k].higherIsBetter ? up : !up;
          arrow = (up ? "▲" : "▼") + (good ? "g" : "b");
        }
        return (
          <tr key={k} className="border-b border-line align-top">
            <td className="py-2.5 pr-2">
              <span className="flex items-center gap-2 font-medium">
                <span className={"h-2 w-2 shrink-0 rounded-full " + DOT[cur.status]} />
                {t.ratios[k].name}
              </span>
              <span className="relative mt-1 block h-1 w-36 max-w-full bg-fill">
                <span className={"block h-1 " + DOT[cur.status]} style={{ width: `${barPos(cur)}%` }} />
                <span className="absolute -top-1 h-3 w-px bg-ink" style={{ left: `${normPos(k)}%` }} />
              </span>
              <span className="num mt-1.5 block text-xs text-muted sm:hidden">
                {series.map((r, i) => `${years[i]}: ${formatRatio(r)}`).join(" · ")} ({formatNorm(k)})
              </span>
            </td>
            {series.map((r, i) => (
              <td key={i} className="num hidden px-2 py-2.5 text-right sm:table-cell">
                {formatRatio(r)}
                {i === series.length - 1 && arrow && (
                  <span className={"ml-1 text-[10px] " + (arrow.endsWith("g") ? "text-ok" : "text-bad")}>{arrow[0]}</span>
                )}
              </td>
            ))}
            <td className="num hidden px-2 py-2.5 text-right text-muted sm:table-cell">{formatNorm(k)}</td>
          </tr>
        );
      })}
    </>
  );
}


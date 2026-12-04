"use client";

// Главный экран: шапка, вкладки (данные, результат, стресс-тест, методика).

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ALL_FIELDS,
  analyze,
  parseNumber,
  toThousands,
  type AnalysisResult,
  type FinancialData,
  type Industry,
  type Unit,
} from "@/lib/finance";
import { DICTS, LANGS, type Lang } from "@/lib/i18n";
import type { AnalyzeRequest, Conclusion } from "@/lib/conclusion";
import { SAMPLES } from "@/lib/samples";
import DataForm from "./DataForm";
import { emptyValues, fromNumbers, type FormValues } from "@/lib/form";
import ResultView from "./ResultView";
import StressView from "./StressView";
import MethodView from "./MethodView";
import type { ChatMessage } from "./Chat";

type Tab = "data" | "result" | "stress" | "method";

function toData(values: FormValues): FinancialData {
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = parseNumber(values[k]) ?? 0;
    return acc;
  }, {} as FinancialData);
}

const DEFAULT_YEAR = new Date().getFullYear() - 1;

export default function App() {
  const [lang, setLang] = useState<Lang>("kk");
  const t = DICTS[lang];
  const [tab, setTab] = useState<Tab>("data");

  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState<Industry>("trade");
  const [unit, setUnit] = useState<Unit>("thousand");
  const [years, setYears] = useState<number[]>([DEFAULT_YEAR]);
  const [values, setValues] = useState<FormValues[]>([emptyValues()]);
  const [aiFilled, setAiFilled] = useState<Set<string>>(new Set());
  const [formError, setFormError] = useState<string | null>(null);

  const [request, setRequest] = useState<AnalyzeRequest | null>(null);
  const [results, setResults] = useState<AnalysisResult[] | null>(null);
  const [conclusion, setConclusion] = useState<Conclusion | null>(null);
  const [conclusionLoading, setConclusionLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const reqRef = useRef(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("rpp-lang");
      if (saved === "ru" || saved === "kk" || saved === "en") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("rpp-lang", lang);
    } catch {}
  }, [lang]);

  const loadConclusion = useCallback(
    async (req: AnalyzeRequest, id: number) => {
      setConclusionLoading(true);
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req),
        });
        const data = (await res.json()) as Conclusion;
        if (reqRef.current === id && res.ok) setConclusion(data);
      } catch {
        // Сеть недоступна: показатели всё равно видны
      } finally {
        if (reqRef.current === id) setConclusionLoading(false);
      }
    },
    [],
  );

  function startConclusion(req: AnalyzeRequest) {
    const id = ++reqRef.current;
    setConclusion(null);
    loadConclusion(req, id);
  }

  // При смене языка заключение запрашивается заново на новом языке
  useEffect(() => {
    if (request && request.lang !== lang) {
      const next = { ...request, lang };
      setRequest(next);
      startConclusion(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  function runAnalysis(
    v: FormValues[] = values,
    c: string = company,
    ind: Industry = industry,
    u: Unit = unit,
    ys: number[] = years,
    skipConfirm = false,
  ) {
    if (!skipConfirm && aiFilled.size > 0) {
      setFormError(t.needConfirm);
      return;
    }
    const periods = v.map((x) => toThousands(toData(x), u));
    const res = periods.map((p) => analyze(p));
    const last = periods[periods.length - 1];
    if (res[res.length - 1].totals.totalAssets <= 0) {
      setFormError(t.errNoAssets);
      return;
    }
    if (last.revenue <= 0) {
      setFormError(t.errNoRevenue);
      return;
    }
    setFormError(null);
    const req: AnalyzeRequest = { lang, company: c, industry: ind, unit: u, years: ys, periods };
    setRequest(req);
    setResults(res);
    setMessages([]);
    startConclusion(req);
    setTab("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pickSample(id: string) {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    const v = s.periods.map((p) => fromNumbers(p));
    setValues(v);
    setYears(s.years);
    setCompany(s.name);
    setIndustry(s.industry);
    setUnit("thousand");
    setAiFilled(new Set());
    runAnalysis(v, s.name, s.industry, "thousand", s.years, true);
  }

  function clearAll() {
    setValues([emptyValues()]);
    setYears([DEFAULT_YEAR]);
    setCompany("");
    setAiFilled(new Set());
    setResults(null);
    setRequest(null);
    setConclusion(null);
    setMessages([]);
    setFormError(null);
  }

  const tabs: Tab[] = ["data", "result", "stress", "method"];

  return (
    <div className="min-h-screen bg-white">
      <header className="no-print bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="whitespace-nowrap font-serif text-xl font-bold tracking-tight">RPP Business</span>
            <span className="hidden truncate text-sm text-neutral-400 md:inline">{t.tagline}</span>
          </div>
          <nav className="flex shrink-0 border border-neutral-600 text-xs font-semibold" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={"px-2.5 py-1.5 transition-colors " + (lang === l.code ? "bg-white text-ink" : "text-white hover:bg-neutral-800")}
                aria-pressed={lang === l.code}
              >
                {l.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <nav className="no-print mt-6 flex gap-6 overflow-x-auto border-b border-line text-sm sm:gap-8">
          {tabs.map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={
                "-mb-px whitespace-nowrap border-b-2 pb-2.5 pt-1 transition-colors " +
                (tab === k ? "border-ink font-semibold text-ink" : "border-transparent text-muted hover:text-ink")
              }
            >
              {t.tabs[k]}
            </button>
          ))}
        </nav>

        {tab === "data" && (
          <DataForm
            t={t}
            company={company}
            setCompany={setCompany}
            industry={industry}
            setIndustry={setIndustry}
            unit={unit}
            setUnit={setUnit}
            years={years}
            setYears={setYears}
            values={values}
            setValues={setValues}
            aiFilled={aiFilled}
            setAiFilled={setAiFilled}
            onAnalyze={() => runAnalysis()}
            onClear={clearAll}
            onSample={pickSample}
            error={formError}
            setError={setFormError}
          />
        )}

        {(tab === "result" || tab === "stress") && (!results || !request) && (
          <p className="mt-10 text-sm text-muted">{t.noResult}</p>
        )}

        {tab === "result" && results && request && (
          <ResultView
            t={t}
            lang={lang}
            request={request}
            results={results}
            conclusion={conclusion}
            loading={conclusionLoading}
            onRetry={() => startConclusion(request)}
            onEdit={() => setTab("data")}
            messages={messages}
            setMessages={setMessages}
          />
        )}

        {tab === "stress" && results && request && <StressView t={t} lang={lang} request={request} />}

        {tab === "method" && <MethodView t={t} />}

        <footer className="no-print mt-14 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          <p>{t.footerDisclaimer}</p>
          <p className="mt-3">RPP Business · Esil AI: Startup Building, 2026</p>
        </footer>
      </main>
    </div>
  );
}

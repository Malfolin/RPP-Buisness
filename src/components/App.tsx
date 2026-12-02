"use client";

// Главный экран: шапка, ввод данных, результат анализа и чат.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ALL_FIELDS,
  analyze,
  parseNumber,
  type AnalysisResult,
  type FieldKey,
  type FinancialData,
  type Industry,
} from "@/lib/finance";
import { DICTS, LANGS, type Lang } from "@/lib/i18n";
import type { AnalyzeRequest, Conclusion } from "@/lib/conclusion";
import { SAMPLES } from "@/lib/samples";
import DataForm, { type FormValues } from "./DataForm";
import Report from "./Report";
import Chat, { type ChatMessage } from "./Chat";

function emptyValues(): FormValues {
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = "";
    return acc;
  }, {} as FormValues);
}

function toData(values: FormValues): FinancialData {
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = parseNumber(values[k]) ?? 0;
    return acc;
  }, {} as FinancialData);
}

function fromNumbers(nums: Partial<Record<FieldKey, number | null>>): FormValues {
  const v = emptyValues();
  for (const k of ALL_FIELDS) {
    const n = nums[k];
    if (n !== null && n !== undefined) v[k] = String(n);
  }
  return v;
}

export default function App() {
  const [lang, setLang] = useState<Lang>("ru");
  const t = DICTS[lang];

  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState<Industry>("trade");
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [formError, setFormError] = useState<string | null>(null);

  const [request, setRequest] = useState<AnalyzeRequest | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [conclusion, setConclusion] = useState<Conclusion | null>(null);
  const [conclusionLoading, setConclusionLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const reportRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const conclusionReq = useRef(0);

  // Язык запоминается в браузере
  useEffect(() => {
    try {
      const saved = localStorage.getItem("rpp-lang");
      if (saved === "ru" || saved === "kk" || saved === "en") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "kk" ? "kk" : lang;
    try {
      localStorage.setItem("rpp-lang", lang);
    } catch {}
  }, [lang]);

  const loadConclusion = useCallback(async (req: AnalyzeRequest) => {
    const id = ++conclusionReq.current;
    setConclusionLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      const data = (await res.json()) as Conclusion;
      if (id === conclusionReq.current && res.ok) setConclusion(data);
    } catch {
      // Сеть недоступна: заключение не показываем, показатели всё равно видны
    } finally {
      if (id === conclusionReq.current) setConclusionLoading(false);
    }
  }, []);

  // При смене языка заключение запрашивается заново на новом языке
  useEffect(() => {
    if (request && request.lang !== lang) {
      const next = { ...request, lang };
      setRequest(next);
      setConclusion(null);
      loadConclusion(next);
    }
  }, [lang, request, loadConclusion]);

  function runAnalysis(v: FormValues = values, c: string = company, ind: Industry = industry) {
    const data = toData(v);
    const res = analyze(data);
    if (res.totals.totalAssets <= 0) {
      setFormError(t.errNoAssets);
      return;
    }
    if (data.revenue <= 0) {
      setFormError(t.errNoRevenue);
      return;
    }
    setFormError(null);
    const req: AnalyzeRequest = { lang, company: c, industry: ind, data };
    setRequest(req);
    setResult(res);
    setConclusion(null);
    setMessages([]);
    loadConclusion(req);
    requestAnimationFrame(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function pickSample(id: string) {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    const v = fromNumbers(s.data);
    setValues(v);
    setCompany(s.name);
    setIndustry(s.industry);
    runAnalysis(v, s.name, s.industry);
  }

  function applyImport(nums: Partial<Record<FieldKey, number | null>>, c?: string, ind?: Industry | null) {
    setValues(fromNumbers(nums));
    if (c) setCompany(c);
    if (ind) setIndustry(ind);
    setResult(null);
    setRequest(null);
    setConclusion(null);
  }

  function clearAll() {
    setValues(emptyValues());
    setCompany("");
    setResult(null);
    setRequest(null);
    setConclusion(null);
    setMessages([]);
    setFormError(null);
  }

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-line bg-paper/95 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-serif text-xl font-bold tracking-tight whitespace-nowrap">RPP Business</span>
            <span className="hidden truncate text-sm text-muted md:inline">{t.tagline}</span>
          </div>
          <nav className="flex shrink-0 border border-line-strong text-xs font-medium" aria-label="Language">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={
                  "px-2.5 py-1.5 transition-colors " +
                  (lang === l.code ? "bg-ink text-paper" : "text-ink hover:bg-sheet")
                }
                aria-pressed={lang === l.code}
              >
                {l.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <section className="no-print grid gap-8 py-10 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <div>
            <h1 className="font-serif text-3xl leading-tight sm:text-[2.6rem]">{t.introTitle}</h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{t.introLead}</p>
          </div>
          <ol className="space-y-2.5 text-sm">
            {t.introSteps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="num text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <div ref={formRef} className="no-print">
          <DataForm
            t={t}
            lang={lang}
            company={company}
            setCompany={setCompany}
            industry={industry}
            setIndustry={setIndustry}
            values={values}
            setValues={setValues}
            onAnalyze={() => runAnalysis()}
            onClear={clearAll}
            onSample={pickSample}
            onImport={applyImport}
            error={formError}
          />
        </div>

        <div ref={reportRef} className="scroll-mt-20">
          {result && request && (
            <>
              <Report
                t={t}
                lang={lang}
                request={request}
                result={result}
                conclusion={conclusion}
                loading={conclusionLoading}
                onRetry={() => loadConclusion(request)}
                onEdit={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
              />
              <Chat t={t} request={request} messages={messages} setMessages={setMessages} />
            </>
          )}
        </div>

        <footer className="mt-14 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          <p>{t.footerMethod}</p>
          <p className="mt-2">{t.footerDisclaimer}</p>
          <p className="mt-4">RPP Business · Esil AI: Startup Building, 2026</p>
        </footer>
      </main>
    </div>
  );
}

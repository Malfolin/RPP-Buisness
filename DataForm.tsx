"use client";

// Вкладка «Данные»: примеры компаний, загрузка из файла и форма с 12 строками отчётности за 1-3 года.

import { useRef, useState } from "react";
import {
  BALANCE_ASSET_FIELDS,
  BALANCE_LIAB_FIELDS,
  CAN_BE_NEGATIVE,
  INDUSTRIES,
  PNL_FIELDS,
  UNITS,
  computeTotals,
  formatMoney,
  parseNumber,
  type FieldKey,
  type FinancialData,
  type Industry,
  type Unit,
} from "@/lib/finance";
import { fill, type Dict } from "@/lib/i18n";
import { SAMPLES } from "@/lib/samples";
import { readTemplate } from "@/lib/excel";
import { emptyValues, fromNumbers, type FormValues } from "@/lib/form";

const SAMPLE_DOT: Record<string, string> = { healthy: "bg-ok", medium: "bg-warn", weak: "bg-bad" };

interface Props {
  t: Dict;
  company: string;
  setCompany: (v: string) => void;
  industry: Industry;
  setIndustry: (v: Industry) => void;
  unit: Unit;
  setUnit: (v: Unit) => void;
  years: number[];
  setYears: (v: number[]) => void;
  values: FormValues[];
  setValues: (v: FormValues[]) => void;
  aiFilled: Set<string>;
  setAiFilled: (v: Set<string>) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onSample: (id: string) => void;
  error: string | null;
  setError: (v: string | null) => void;
}

// Фото с телефона часто весят 5-10 МБ. Уменьшаем их перед отправкой.
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/heic" || file.type === "image/heif") return file;
  if (file.size < 1.5 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "statement.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export default function DataForm(p: Props) {
  const { t } = p;
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const excelInput = useRef<HTMLInputElement>(null);
  const docInput = useRef<HTMLInputElement>(null);
  const n = p.values.length;
  const lastYear = p.years[p.years.length - 1];

  const totals = p.values.map((v) =>
    computeTotals(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, parseNumber(x) ?? 0])) as FinancialData),
  );
  const hasAny = p.values.some((v) => Object.values(v).some((x) => x.trim() !== ""));

  function setField(i: number, k: FieldKey, raw: string) {
    const allowed = CAN_BE_NEGATIVE.includes(k) ? /[^\d\s,.\-−]/g : /[^\d\s,.]/g;
    const next = p.values.map((v, j) => (j === i ? { ...v, [k]: raw.replace(allowed, "") } : v));
    p.setValues(next);
    const key = `${i}:${k}`;
    if (p.aiFilled.has(key)) {
      const s = new Set(p.aiFilled);
      s.delete(key);
      p.setAiFilled(s);
    }
  }

  // Изменить количество лет: последний год остаётся последним
  function setCount(count: number) {
    if (count === n) return;
    let vals = p.values;
    if (count > n) vals = [...Array(count - n).fill(null).map(() => emptyValues()), ...vals];
    else vals = vals.slice(n - count);
    p.setValues(vals);
    p.setYears(Array.from({ length: count }, (_, i) => lastYear - (count - 1 - i)));
    p.setAiFilled(new Set());
  }

  function setLastYear(raw: string) {
    const y = parseInt(raw, 10);
    if (!Number.isFinite(y)) return;
    p.setYears(Array.from({ length: n }, (_, i) => y - (n - 1 - i)));
  }

  async function onExcel(file: File | undefined) {
    if (!file) return;
    setNotice(null);
    try {
      const imp = await readTemplate(file);
      p.setValues(imp.periods.map((x) => fromNumbers(x)));
      p.setYears(imp.years);
      if (imp.company) p.setCompany(imp.company);
      if (imp.industry) p.setIndustry(imp.industry);
      if (imp.unit) p.setUnit(imp.unit);
      p.setAiFilled(new Set());
      setNotice({ kind: "ok", text: t.excelOk });
    } catch {
      setNotice({ kind: "err", text: t.excelFail });
    }
  }

  async function onDocument(original: File | undefined) {
    if (!original) return;
    setNotice(null);
    const file = await shrinkImage(original);
    if (file.size > 4 * 1024 * 1024) {
      setNotice({ kind: "err", text: t.fileTooBig });
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: fd });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as {
        periods: { year: number | null; data: Partial<Record<FieldKey, number | null>> }[];
        company: string;
        industry: Industry | null;
      };
      const periods = data.periods;
      const last = periods[periods.length - 1].year ?? lastYear;
      p.setValues(periods.map((x) => fromNumbers(x.data)));
      p.setYears(periods.map((x, i) => x.year ?? last - (periods.length - 1 - i)));
      p.setUnit("thousand");
      if (data.company) p.setCompany(data.company);
      if (data.industry) p.setIndustry(data.industry);
      const filled = new Set<string>();
      periods.forEach((x, i) =>
        (Object.keys(x.data) as FieldKey[]).forEach((k) => {
          if (x.data[k] !== null && x.data[k] !== undefined) filled.add(`${i}:${k}`);
        }),
      );
      p.setAiFilled(filled);
    } catch {
      setNotice({ kind: "err", text: t.recognizeFail });
    } finally {
      setBusy(false);
    }
  }

  const row = (k: FieldKey, indent = false) => (
    <div key={k} className="grid grid-cols-1 gap-2 border-b border-line py-2.5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
      <div className={"min-w-0 " + (indent ? "sm:pl-4" : "")}>
        <span className="block text-sm font-medium leading-snug">{t.fields[k].label}</span>
        <span className="block text-xs leading-snug text-muted">{t.fields[k].hint}</span>
      </div>
      <div className="flex gap-1.5">
        {p.values.map((v, i) => {
          const ai = p.aiFilled.has(`${i}:${k}`);
          return (
            <input
              key={i}
              inputMode="decimal"
              autoComplete="off"
              aria-label={`${t.fields[k].label} ${p.years[i]}`}
              value={v[k]}
              onChange={(e) => setField(i, k, e.target.value)}
              placeholder={n > 1 ? String(p.years[i]) : "0"}
              className={
                "num w-full min-w-0 border px-2 py-1.5 text-right text-sm outline-none focus:border-ink sm:w-28 " +
                (ai ? "border-warn bg-ai" : "border-line bg-white")
              }
            />
          );
        })}
      </div>
    </div>
  );

  const yearHeader = (
    <div className="hidden justify-end gap-1.5 pb-1 sm:flex">
      {p.years.map((y) => (
        <span key={y} className="num w-28 text-right text-xs font-semibold text-muted">
          {y}
        </span>
      ))}
    </div>
  );

  const total = (label: string, pick: (i: number) => number, strong = false) => (
    <div className={"grid grid-cols-1 gap-1 pt-3 text-sm sm:grid-cols-[1fr_auto] sm:gap-4 " + (strong ? "font-semibold" : "text-muted")}>
      <span>{label}</span>
      <div className="flex gap-1.5">
        {p.values.map((_, i) => (
          <span key={i} className="num w-full text-right sm:w-28">
            {formatMoney(pick(i))}
          </span>
        ))}
      </div>
    </div>
  );

  const label = "text-xs font-semibold uppercase tracking-wider text-muted";
  const control = "mt-1.5 w-full border border-line bg-white px-2.5 py-2 text-sm outline-none focus:border-ink";

  return (
    <section className="mt-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h1 className="font-serif text-3xl leading-tight sm:text-[2.4rem]">{t.introTitle}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{t.introLead}</p>
        </div>
        <ol className="space-y-2 text-sm">
          {t.introSteps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="num text-faint">{String(i + 1).padStart(2, "0")}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[270px_1fr]">
        <aside className="space-y-8">
          <div>
            <h3 className={label}>{t.samplesTitle}</h3>
            <div className="mt-3 divide-y divide-line border border-ink">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => p.onSample(s.id)}
                  className="group flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-fill"
                >
                  <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + SAMPLE_DOT[s.id]} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium group-hover:underline">{s.name}</span>
                    <span className="block text-xs text-muted">
                      {t.industries[s.industry]} · {t.sampleTags[s.id]} · {s.years[0]}-{s.years[s.years.length - 1]}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">{t.samplesNote}</p>
          </div>

          <div>
            <h3 className={label}>{t.importTitle}</h3>
            <div className="mt-3 space-y-2 text-sm">
              <button
                disabled={busy}
                onClick={() => docInput.current?.click()}
                className="w-full bg-ink px-3 py-2.5 text-left font-medium text-white transition-opacity hover:opacity-85 disabled:opacity-60"
              >
                {busy ? t.recognizing : t.recognizeUpload}
              </button>
              <p className="text-xs text-muted">{t.recognizeHint}</p>
              <div className="flex gap-2 pt-1">
                <button onClick={() => excelInput.current?.click()} className="flex-1 border border-ink px-3 py-2 text-left hover:bg-fill">
                  {t.excelUpload}
                </button>
                <a href="/rpp-business-template.xlsx" download className="flex-1 border border-ink px-3 py-2 text-left hover:bg-fill">
                  {t.templateDownload}
                </a>
              </div>
              <input
                ref={excelInput}
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(e) => {
                  onExcel(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <input
                ref={docInput}
                type="file"
                accept="application/pdf,image/*"
                className="hidden"
                onChange={(e) => {
                  onDocument(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {notice && (
                <p className={"border-l-2 pl-2.5 text-xs " + (notice.kind === "ok" ? "border-ok text-ok" : "border-bad text-bad")}>
                  {notice.text}
                </p>
              )}
            </div>
          </div>
        </aside>

        <div className="border border-ink">
          <div className="grid gap-4 border-b border-line p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.6fr_1fr]">
            <label className="block sm:col-span-2 lg:col-span-1">
              <span className={label}>{t.companyLabel}</span>
              <input
                value={p.company}
                onChange={(e) => p.setCompany(e.target.value)}
                placeholder={t.companyPlaceholder}
                maxLength={120}
                className={control}
              />
            </label>
            <label className="block">
              <span className={label}>{t.industryLabel}</span>
              <select value={p.industry} onChange={(e) => p.setIndustry(e.target.value as Industry)} className={control}>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {t.industries[i]}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <label className="block">
                <span className={label}>{t.unitLabel}</span>
                <select value={p.unit} onChange={(e) => p.setUnit(e.target.value as Unit)} className={control}>
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {t.units[u]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={label}>{t.yearsLabel}</span>
                <select value={n} onChange={(e) => setCount(Number(e.target.value))} className={control}>
                  {[1, 2, 3].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={label}>{t.lastYearLabel}</span>
                <input
                  type="number"
                  value={lastYear}
                  min={1990}
                  max={2100}
                  onChange={(e) => setLastYear(e.target.value)}
                  className={control + " num"}
                />
              </label>
            </div>
          </div>

          {p.aiFilled.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warn bg-ai px-4 py-3 text-sm sm:px-5">
              <span className="max-w-xl">{t.confirmHint}</span>
              <button
                onClick={() => {
                  p.setAiFilled(new Set());
                  p.setError(null);
                }}
                className="bg-ink px-4 py-2 font-semibold text-white"
              >
                {t.confirmBtn}
              </button>
            </div>
          )}

          <div className="p-4 sm:p-5">
            <h3 className="font-serif text-lg">{t.balanceTitle}</h3>
            <div className="mt-3 grid gap-x-10 gap-y-8 xl:grid-cols-2">
              <div>
                <div className="flex items-end justify-between border-b border-ink pb-1.5">
                  <h4 className={label}>{t.assetsTitle}</h4>
                  {yearHeader}
                </div>
                {BALANCE_ASSET_FIELDS.map((k) => row(k))}
                <div className="border-t border-ink">
                  {total(t.currentAssetsTotal, (i) => totals[i].currentAssets)}
                  {total(t.totalAssets, (i) => totals[i].totalAssets, true)}
                </div>
              </div>
              <div>
                <div className="flex items-end justify-between border-b border-ink pb-1.5">
                  <h4 className={label}>{t.passiveTitle}</h4>
                  {yearHeader}
                </div>
                {BALANCE_LIAB_FIELDS.map((k) => row(k, k === "retainedEarnings"))}
                <div className="border-t border-ink">{total(t.totalPassive, (i) => totals[i].totalPassive, true)}</div>
              </div>
            </div>

            {hasAny && (
              <div className="mt-4 space-y-1">
                {totals.map((tt, i) =>
                  tt.totalAssets > 0 ? (
                    <p key={i} className={"border-l-2 pl-2.5 text-sm " + (tt.balanced ? "border-ok text-ok" : "border-warn text-warn")}>
                      <span className="num">{p.years[i]}</span>:{" "}
                      {tt.balanced ? t.balanceOk : fill(t.balanceBad, { diff: formatMoney(tt.balanceDiff) })}
                    </p>
                  ) : null,
                )}
              </div>
            )}

            <h3 className="mt-8 font-serif text-lg">{t.pnlTitle}</h3>
            <div className="mt-3 xl:w-1/2 xl:pr-5">
              <div className="flex justify-end border-b border-ink pb-1.5">{yearHeader}</div>
              {PNL_FIELDS.map((k) => row(k))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-ink p-4 sm:px-5">
            <button onClick={p.onAnalyze} className="bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:opacity-85">
              {t.analyzeBtn}
            </button>
            <button onClick={p.onClear} className="px-3 py-2.5 text-sm text-muted underline-offset-4 hover:underline">
              {t.clearBtn}
            </button>
            {p.error && <span className="text-sm text-bad">{p.error}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

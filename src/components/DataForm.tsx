"use client";

// Ввод данных: примеры компаний, загрузка из файла и форма с 12 строками отчётности.

import { useRef, useState } from "react";
import {
  BALANCE_ASSET_FIELDS,
  BALANCE_LIAB_FIELDS,
  CAN_BE_NEGATIVE,
  INDUSTRIES,
  PNL_FIELDS,
  computeTotals,
  formatMoney,
  parseNumber,
  type FieldKey,
  type FinancialData,
  type Industry,
} from "@/lib/finance";
import { fill, type Dict, type Lang } from "@/lib/i18n";
import { SAMPLES } from "@/lib/samples";
import { readTemplate } from "@/lib/excel";

export type FormValues = Record<FieldKey, string>;

const SAMPLE_DOT: Record<string, string> = {
  healthy: "bg-ok",
  medium: "bg-warn",
  weak: "bg-bad",
};

interface Props {
  t: Dict;
  lang: Lang;
  company: string;
  setCompany: (v: string) => void;
  industry: Industry;
  setIndustry: (v: Industry) => void;
  values: FormValues;
  setValues: (v: FormValues) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onSample: (id: string) => void;
  onImport: (nums: Partial<Record<FieldKey, number | null>>, company?: string, industry?: Industry | null) => void;
  error: string | null;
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

  const numbers = Object.fromEntries(
    Object.entries(p.values).map(([k, v]) => [k, parseNumber(v) ?? 0]),
  ) as FinancialData;
  const totals = computeTotals(numbers);
  const hasAny = Object.values(p.values).some((v) => v.trim() !== "");

  function setField(k: FieldKey, raw: string) {
    // Разрешаем только цифры, пробелы, запятую, точку и минус
    const allowed = CAN_BE_NEGATIVE.includes(k) ? /[^\d\s,.\-−]/g : /[^\d\s,.]/g;
    p.setValues({ ...p.values, [k]: raw.replace(allowed, "") });
  }

  async function onExcel(file: File | undefined) {
    if (!file) return;
    setNotice(null);
    try {
      const imp = await readTemplate(file);
      p.onImport(imp.values, imp.company, imp.industry);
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
      const data = await res.json();
      p.onImport(data.data, data.company, data.industry);
      setNotice({ kind: "ok", text: t.recognizedOk });
    } catch {
      setNotice({ kind: "err", text: t.recognizeFail });
    } finally {
      setBusy(false);
    }
  }

  const row = (k: FieldKey, indent = false) => (
    <label key={k} className="flex items-center justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
      <span className={"min-w-0 " + (indent ? "pl-4" : "")}>
        <span className="block text-sm font-medium leading-snug">{t.fields[k].label}</span>
        <span className="block text-xs leading-snug text-muted">{t.fields[k].hint}</span>
      </span>
      <input
        inputMode="decimal"
        autoComplete="off"
        value={p.values[k]}
        onChange={(e) => setField(k, e.target.value)}
        placeholder="0"
        className="num w-32 shrink-0 border border-line bg-white px-2.5 py-1.5 text-right text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 sm:w-36"
      />
    </label>
  );

  const total = (label: string, value: number, strong = false) => (
    <div className={"flex justify-between gap-4 pt-3 text-sm " + (strong ? "font-semibold" : "text-muted")}>
      <span>{label}</span>
      <span className="num">{formatMoney(value)}</span>
    </div>
  );

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
        <h2 className="font-serif text-2xl">{t.dataTitle}</h2>
        <span className="text-sm text-muted">{t.unitsNote}</span>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-8">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{t.samplesTitle}</h3>
            <div className="mt-3 divide-y divide-line border border-line bg-sheet">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => p.onSample(s.id)}
                  className="group flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white"
                >
                  <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + SAMPLE_DOT[s.id]} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium group-hover:underline">{s.name}</span>
                    <span className="block text-xs text-muted">
                      {t.industries[s.industry]} · {t.sampleTags[s.id]}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">{t.samplesNote}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{t.importTitle}</h3>
            <div className="mt-3 space-y-2 text-sm">
              <button
                disabled={busy}
                onClick={() => docInput.current?.click()}
                className="w-full border border-ink bg-ink px-3 py-2 text-left text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {busy ? t.recognizing : t.recognizeUpload}
              </button>
              <p className="text-xs text-muted">{t.recognizeHint}</p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => excelInput.current?.click()}
                  className="flex-1 border border-line-strong bg-sheet px-3 py-2 text-left hover:bg-white"
                >
                  {t.excelUpload}
                </button>
                <a
                  href="/rpp-business-template.xlsx"
                  download
                  className="flex-1 border border-line-strong bg-sheet px-3 py-2 text-left hover:bg-white"
                >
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

        <div className="border border-line bg-sheet">
          <div className="grid gap-4 border-b border-line p-4 sm:grid-cols-[1fr_220px] sm:p-5">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t.companyLabel}</span>
              <input
                value={p.company}
                onChange={(e) => p.setCompany(e.target.value)}
                placeholder={t.companyPlaceholder}
                maxLength={120}
                className="mt-1.5 w-full border border-line bg-white px-2.5 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">{t.industryLabel}</span>
              <select
                value={p.industry}
                onChange={(e) => p.setIndustry(e.target.value as Industry)}
                className="mt-1.5 w-full border border-line bg-white px-2 py-2 text-sm outline-none focus:border-accent"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {t.industries[i]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="p-4 sm:p-5">
            <h3 className="font-serif text-lg">{t.balanceTitle}</h3>
            <div className="mt-3 grid gap-x-10 gap-y-6 md:grid-cols-2">
              <div>
                <h4 className="border-b border-line-strong pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.assetsTitle}
                </h4>
                {BALANCE_ASSET_FIELDS.map((k) => row(k))}
                <div className="border-t border-line-strong">
                  {total(t.currentAssetsTotal, totals.currentAssets)}
                  {total(t.totalAssets, totals.totalAssets, true)}
                </div>
              </div>
              <div>
                <h4 className="border-b border-line-strong pb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.passiveTitle}
                </h4>
                {BALANCE_LIAB_FIELDS.map((k) => row(k, k === "retainedEarnings"))}
                <div className="border-t border-line-strong">
                  <div className="pt-3 text-sm text-transparent select-none" aria-hidden>.</div>
                  {total(t.totalPassive, totals.totalPassive, true)}
                </div>
              </div>
            </div>

            {hasAny && totals.totalAssets > 0 && (
              <p
                className={
                  "mt-4 border-l-2 pl-2.5 text-sm " + (totals.balanced ? "border-ok text-ok" : "border-warn text-warn")
                }
              >
                {totals.balanced ? t.balanceOk : fill(t.balanceBad, { diff: formatMoney(totals.balanceDiff) })}
              </p>
            )}

            <h3 className="mt-8 font-serif text-lg">{t.pnlTitle}</h3>
            <div className="mt-3 md:w-1/2 md:pr-5">{PNL_FIELDS.map((k) => row(k))}</div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-paper/50 p-4 sm:px-5">
            <button
              onClick={p.onAnalyze}
              className="bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink"
            >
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

// Чтение Excel-шаблона в браузере. В первом столбце шаблона стоит код поля (cash, revenue...),
// значения по годам лежат в столбцах C, D, E (от старого года к новому).

import { readSheet } from "read-excel-file/browser";
import { ALL_FIELDS, INDUSTRIES, UNITS, parseNumber, type FieldKey, type Industry, type Unit } from "./finance";

export interface ExcelImport {
  years: number[];
  periods: Partial<Record<FieldKey, number>>[];
  company?: string;
  industry?: Industry;
  unit?: Unit;
}

function toNum(c: unknown): number | null {
  if (c === null || c === undefined || c === "") return null;
  return typeof c === "number" ? c : parseNumber(String(c));
}

export async function readTemplate(file: File): Promise<ExcelImport> {
  const rows = await readSheet(file);
  const byCode = new Map<string, unknown[]>();
  for (const row of rows) {
    const code = String(row[0] ?? "").trim();
    if (code) byCode.set(code, row.slice(2, 5));
  }
  // Какие из трёх столбцов заполнены хотя бы одним числом
  const used = [0, 1, 2].filter((i) => ALL_FIELDS.some((k) => toNum(byCode.get(k)?.[i]) !== null));
  if (used.length === 0) throw new Error("no fields");

  const yearRow = byCode.get("year") ?? [];
  const periods = used.map((i) => {
    const p: Partial<Record<FieldKey, number>> = {};
    for (const k of ALL_FIELDS) {
      const n = toNum(byCode.get(k)?.[i]);
      if (n !== null) p[k] = n;
    }
    return p;
  });
  const fallbackLast = new Date().getFullYear() - 1;
  const years = used.map((i, j) => {
    const y = toNum(yearRow[i]);
    return y && y > 1990 && y < 2100 ? Math.round(y) : fallbackLast - (used.length - 1 - j);
  });

  const str = (code: string) => {
    const v = byCode.get(code)?.[0];
    return v === null || v === undefined ? "" : String(v).trim();
  };
  const ind = str("industry");
  const unit = str("unit");
  return {
    years,
    periods,
    company: str("company") || undefined,
    industry: INDUSTRIES.includes(ind as Industry) ? (ind as Industry) : undefined,
    unit: UNITS.includes(unit as Unit) ? (unit as Unit) : undefined,
  };
}

// Чтение Excel-шаблона в браузере. В первом столбце шаблона стоит код поля (cash, revenue...),
// в строке берётся последнее числовое значение.

import { readSheet } from "read-excel-file/browser";
import { ALL_FIELDS, INDUSTRIES, parseNumber, type FieldKey, type Industry } from "./finance";

export interface ExcelImport {
  values: Partial<Record<FieldKey, number>>;
  company?: string;
  industry?: Industry;
}

export async function readTemplate(file: File): Promise<ExcelImport> {
  const rows = await readSheet(file);
  const values: Partial<Record<FieldKey, number>> = {};
  let company: string | undefined;
  let industry: Industry | undefined;

  for (const row of rows) {
    const cells = row.map((c) => (c === null || c === undefined ? "" : c));
    const code = String(cells[0] ?? "").trim();
    if (code === "company" && cells[2] !== "") company = String(cells[2]).trim();
    if (code === "industry" && INDUSTRIES.includes(String(cells[2]).trim() as Industry)) {
      industry = String(cells[2]).trim() as Industry;
    }
    if (!ALL_FIELDS.includes(code as FieldKey)) continue;
    for (let i = cells.length - 1; i >= 1; i--) {
      const c = cells[i];
      const n = typeof c === "number" ? c : parseNumber(String(c));
      if (n !== null) {
        values[code as FieldKey] = n;
        break;
      }
    }
  }
  if (Object.keys(values).length === 0) throw new Error("no fields");
  return { values, company, industry };
}

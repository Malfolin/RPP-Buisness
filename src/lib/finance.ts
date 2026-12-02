// Расчёт финансовых показателей и итоговой оценки риска.
// Всё считается обычными формулами, без ИИ, чтобы цифры всегда были точными.

export type FieldKey =
  | "cash"
  | "receivables"
  | "inventory"
  | "otherCurrent"
  | "nonCurrent"
  | "equity"
  | "retainedEarnings"
  | "longTermLiabilities"
  | "shortTermLiabilities"
  | "revenue"
  | "operatingProfit"
  | "netProfit";

export const BALANCE_ASSET_FIELDS: FieldKey[] = [
  "cash",
  "receivables",
  "inventory",
  "otherCurrent",
  "nonCurrent",
];
export const BALANCE_LIAB_FIELDS: FieldKey[] = [
  "equity",
  "retainedEarnings",
  "longTermLiabilities",
  "shortTermLiabilities",
];
export const PNL_FIELDS: FieldKey[] = ["revenue", "operatingProfit", "netProfit"];
export const ALL_FIELDS: FieldKey[] = [
  ...BALANCE_ASSET_FIELDS,
  ...BALANCE_LIAB_FIELDS,
  ...PNL_FIELDS,
];

// Поля, которые могут быть отрицательными (убыток, накопленный убыток, отрицательный капитал)
export const CAN_BE_NEGATIVE: FieldKey[] = [
  "equity",
  "retainedEarnings",
  "operatingProfit",
  "netProfit",
];

export type Industry =
  | "trade"
  | "services"
  | "production"
  | "construction"
  | "agriculture"
  | "it"
  | "other";

export const INDUSTRIES: Industry[] = [
  "trade",
  "services",
  "production",
  "construction",
  "agriculture",
  "it",
  "other",
];

export type FinancialData = Record<FieldKey, number>;

export type Status = "green" | "yellow" | "red" | "na";

export type RatioKey =
  | "currentRatio"
  | "quickRatio"
  | "cashRatio"
  | "autonomy"
  | "debtToEquity"
  | "ros"
  | "roa";

export const RATIO_KEYS: RatioKey[] = [
  "currentRatio",
  "quickRatio",
  "cashRatio",
  "autonomy",
  "debtToEquity",
  "ros",
  "roa",
];

export interface RatioResult {
  key: RatioKey;
  value: number | null;
  status: Status;
  isPercent: boolean;
}

export interface Totals {
  currentAssets: number;
  totalAssets: number;
  totalLiabilities: number;
  totalPassive: number; // капитал + обязательства
  balanceDiff: number; // активы минус пассивы
  balanced: boolean;
}

export interface ZScore {
  value: number | null;
  x1: number | null;
  x2: number | null;
  x3: number | null;
  x4: number | null;
  status: Status;
}

export interface AnalysisResult {
  totals: Totals;
  ratios: RatioResult[];
  z: ZScore;
  greenCount: number;
}

// Пороги Z''-модели Альтмана (1995) для непубличных компаний и развивающихся рынков
export const Z_SAFE = 2.6;
export const Z_DISTRESS = 1.1;

// Пороги для светофора каждого показателя
export const THRESHOLDS: Record<
  RatioKey,
  { green: number; yellow: number; higherIsBetter: boolean }
> = {
  currentRatio: { green: 1.5, yellow: 1.0, higherIsBetter: true },
  quickRatio: { green: 1.0, yellow: 0.7, higherIsBetter: true },
  cashRatio: { green: 0.2, yellow: 0.1, higherIsBetter: true },
  autonomy: { green: 0.5, yellow: 0.3, higherIsBetter: true },
  debtToEquity: { green: 1.0, yellow: 2.0, higherIsBetter: false },
  ros: { green: 0.05, yellow: 0, higherIsBetter: true },
  roa: { green: 0.05, yellow: 0, higherIsBetter: true },
};

function div(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  return a / b;
}

function statusFor(key: RatioKey, value: number | null): Status {
  if (value === null) return "na";
  const t = THRESHOLDS[key];
  if (t.higherIsBetter) {
    if (value >= t.green) return "green";
    if (value >= t.yellow) return "yellow";
    return "red";
  }
  if (value <= t.green) return "green";
  if (value <= t.yellow) return "yellow";
  return "red";
}

export function computeTotals(d: FinancialData): Totals {
  const currentAssets = d.cash + d.receivables + d.inventory + d.otherCurrent;
  const totalAssets = currentAssets + d.nonCurrent;
  const totalLiabilities = d.longTermLiabilities + d.shortTermLiabilities;
  const totalPassive = d.equity + totalLiabilities;
  const balanceDiff = totalAssets - totalPassive;
  // Допускаем расхождение из-за округления: 0,5% от активов, но не меньше 1
  const tolerance = Math.max(1, Math.abs(totalAssets) * 0.005);
  return {
    currentAssets,
    totalAssets,
    totalLiabilities,
    totalPassive,
    balanceDiff,
    balanced: Math.abs(balanceDiff) <= tolerance,
  };
}

export function analyze(d: FinancialData): AnalysisResult {
  const totals = computeTotals(d);
  const { currentAssets, totalAssets, totalLiabilities } = totals;
  const st = d.shortTermLiabilities;

  const values: Record<RatioKey, number | null> = {
    currentRatio: div(currentAssets, st),
    quickRatio: div(currentAssets - d.inventory, st),
    cashRatio: div(d.cash, st),
    autonomy: div(d.equity, totalAssets),
    // При нулевом или отрицательном капитале долговая нагрузка не имеет смысла: это сразу красная зона
    debtToEquity: d.equity > 0 ? div(totalLiabilities, d.equity) : null,
    ros: div(d.netProfit, d.revenue),
    roa: div(d.netProfit, totalAssets),
  };

  const ratios: RatioResult[] = RATIO_KEYS.map((key) => {
    let status = statusFor(key, values[key]);
    if (key === "debtToEquity" && d.equity <= 0 && totalLiabilities > 0) status = "red";
    return {
      key,
      value: values[key],
      status,
      isPercent: key === "ros" || key === "roa",
    };
  });

  // Z''-модель Альтмана
  const x1 = div(currentAssets - st, totalAssets);
  const x2 = div(d.retainedEarnings, totalAssets);
  const x3 = div(d.operatingProfit, totalAssets);
  const x4 = div(d.equity, totalLiabilities);
  let zValue: number | null = null;
  let zStatus: Status = "na";
  if (x1 !== null && x2 !== null && x3 !== null) {
    if (x4 === null) {
      // Обязательств нет вообще: риска банкротства по долгам нет
      zStatus = totalLiabilities === 0 && d.equity > 0 ? "green" : "na";
    } else {
      zValue = 6.56 * x1 + 3.26 * x2 + 6.72 * x3 + 1.05 * x4;
      zStatus = zValue > Z_SAFE ? "green" : zValue >= Z_DISTRESS ? "yellow" : "red";
    }
  }

  return {
    totals,
    ratios,
    z: { value: zValue, x1, x2, x3, x4, status: zStatus },
    greenCount: ratios.filter((r) => r.status === "green").length,
  };
}

export function emptyData(): FinancialData {
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = 0;
    return acc;
  }, {} as FinancialData);
}

// Разбор числа, введённого человеком: "1 250,5" -> 1250.5
export function parseNumber(raw: string): number | null {
  const cleaned = raw
    .replace(/ /g, "")
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(",", ".");
  if (cleaned === "" || cleaned === "-") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function formatMoney(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "-" : "";
  return sign + Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function formatRatio(r: RatioResult): string {
  if (r.value === null) return "-";
  if (r.isPercent) return (r.value * 100).toFixed(1).replace(".", ",") + "%";
  return r.value.toFixed(2).replace(".", ",");
}

export function formatNorm(key: RatioKey): string {
  const t = THRESHOLDS[key];
  const isPct = key === "ros" || key === "roa";
  const f = (n: number) => (isPct ? (n * 100).toFixed(0) + "%" : n.toString().replace(".", ","));
  return t.higherIsBetter ? "≥ " + f(t.green) : "≤ " + f(t.green);
}

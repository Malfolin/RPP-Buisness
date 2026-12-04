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

// ---------- Версия 2: единицы, группы показателей, эффекты действий, стресс-тест ----------

export type Unit = "tenge" | "thousand" | "million";
export const UNITS: Unit[] = ["tenge", "thousand", "million"];
// Во сколько раз умножить число в выбранных единицах, чтобы получить тысячи тенге
export const UNIT_TO_THOUSAND: Record<Unit, number> = { tenge: 0.001, thousand: 1, million: 1000 };

export function toThousands(d: FinancialData, unit: Unit): FinancialData {
  const f = UNIT_TO_THOUSAND[unit];
  return ALL_FIELDS.reduce((acc, k) => {
    acc[k] = d[k] * f;
    return acc;
  }, {} as FinancialData);
}

// Сумма в тысячах тенге -> строка в единицах пользователя
export function money(thousands: number, unit: Unit): string {
  const v = thousands / UNIT_TO_THOUSAND[unit];
  if (unit === "million" && Math.abs(v) < 100) {
    return (Math.round(v * 10) / 10).toString().replace(".", ",");
  }
  return formatMoney(v);
}

export type GroupKey = "liquidity" | "stability" | "profitability";
export const GROUPS: Record<GroupKey, RatioKey[]> = {
  liquidity: ["currentRatio", "quickRatio", "cashRatio"],
  stability: ["autonomy", "debtToEquity"],
  profitability: ["ros", "roa"],
};

export interface GroupResult {
  key: GroupKey;
  status: Status;
  worst: RatioResult | null; // самый слабый показатель группы
  greens: number;
  total: number;
}

const RANK: Record<Status, number> = { red: 3, yellow: 2, na: 1, green: 0 };

// Правило: красный, если половина или больше показателей группы красные;
// жёлтый, если есть хотя бы один красный или жёлтый; иначе зелёный.
export function groupResults(ratios: RatioResult[]): GroupResult[] {
  return (Object.keys(GROUPS) as GroupKey[]).map((key) => {
    const items = ratios.filter((r) => GROUPS[key].includes(r.key));
    const known = items.filter((r) => r.status !== "na");
    const reds = known.filter((r) => r.status === "red").length;
    const weak = known.filter((r) => r.status === "red" || r.status === "yellow").length;
    let status: Status = "na";
    if (known.length) status = reds * 2 >= known.length ? "red" : weak > 0 ? "yellow" : "green";
    const worst = [...items].sort((a, b) => RANK[b.status] - RANK[a.status])[0] ?? null;
    return {
      key,
      status,
      worst,
      greens: known.filter((r) => r.status === "green").length,
      total: items.length,
    };
  });
}

// Расчётный эффект типовых действий. Считается кодом, ИИ только использует готовые цифры.
export type EffectKey = "refinance" | "collect" | "inventory" | "costs";
export interface Effect {
  key: EffectKey;
  amount: number; // тыс. тенге
  ratio: RatioKey;
  from: number;
  to: number;
}

export function computeEffects(d: FinancialData): Effect[] {
  const t = computeTotals(d);
  const ca = t.currentAssets;
  const st = d.shortTermLiabilities;
  const out: Effect[] = [];
  const res = analyze(d);
  const st_ = (k: RatioKey) => res.ratios.find((r) => r.key === k)!.status;

  if (st > 0 && st_("currentRatio") !== "green") {
    // Сколько краткосрочного долга перевести в долгосрочный, чтобы текущая ликвидность стала 1,5
    let x = st - ca / 1.5;
    x = Math.min(Math.max(x, 0), st * 0.6);
    if (x > 0) out.push({ key: "refinance", amount: x, ratio: "currentRatio", from: ca / st, to: ca / (st - x) });
  }
  if (st > 0 && d.receivables > 0 && st_("cashRatio") !== "green") {
    const x = d.receivables * 0.3;
    out.push({ key: "collect", amount: x, ratio: "cashRatio", from: d.cash / st, to: (d.cash + x) / st });
  }
  if (st > 0 && d.inventory > 0 && st_("quickRatio") !== "green") {
    const x = Math.min(d.inventory * 0.2, st * 0.9);
    out.push({
      key: "inventory",
      amount: x,
      ratio: "quickRatio",
      from: (ca - d.inventory) / st,
      to: (ca - d.inventory) / (st - x),
    });
  }
  const costs = d.revenue - d.operatingProfit;
  if (d.revenue > 0 && costs > 0 && st_("ros") !== "green") {
    const x = costs * 0.05;
    out.push({ key: "costs", amount: x, ratio: "ros", from: d.netProfit / d.revenue, to: (d.netProfit + x) / d.revenue });
  }
  return out;
}

// Стресс-тест: упрощённая модель. Баланс не меняется, налоги не учитываются.
export interface StressResult {
  revenue: number;
  costs: number;
  operatingProfit: number;
  netProfit: number;
  ros: number | null;
  roa: number | null;
  z: number | null;
  zStatus: Status;
}

export function stress(d: FinancialData, revPct: number, costPct: number): StressResult {
  const costs0 = d.revenue - d.operatingProfit;
  const revenue = d.revenue * (1 + revPct / 100);
  const costs = costs0 * (1 + costPct / 100);
  const operatingProfit = revenue - costs;
  const delta = operatingProfit - d.operatingProfit;
  const netProfit = d.netProfit + delta;
  const res = analyze({ ...d, revenue, operatingProfit, netProfit });
  return {
    revenue,
    costs,
    operatingProfit,
    netProfit,
    ros: res.ratios.find((r) => r.key === "ros")!.value,
    roa: res.ratios.find((r) => r.key === "roa")!.value,
    z: res.z.value,
    zStatus: res.z.status,
  };
}

// На сколько процентов может упасть выручка при тех же расходах, пока операционная прибыль не станет нулём
export function breakevenDrop(d: FinancialData): number | null {
  if (d.revenue <= 0 || d.operatingProfit <= 0) return null;
  return d.operatingProfit / d.revenue;
}

export function pctChange(a: number, b: number): number | null {
  if (a === 0 || !Number.isFinite(a) || !Number.isFinite(b)) return null;
  return (b - a) / Math.abs(a);
}

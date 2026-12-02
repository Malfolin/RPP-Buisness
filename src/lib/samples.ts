// Три вымышленные компании для демонстрации. Суммы в тысячах тенге.
// Цифры подобраны так, чтобы показать все три зоны риска.

import type { FinancialData, Industry } from "./finance";

export interface Sample {
  id: "healthy" | "medium" | "weak";
  name: string;
  industry: Industry;
  data: FinancialData;
}

export const SAMPLES: Sample[] = [
  {
    id: "healthy",
    name: "ТОО «Арна Трейд»",
    industry: "trade",
    data: {
      cash: 18000,
      receivables: 22000,
      inventory: 30000,
      otherCurrent: 5000,
      nonCurrent: 45000,
      equity: 80000,
      retainedEarnings: 52000,
      longTermLiabilities: 10000,
      shortTermLiabilities: 30000,
      revenue: 260000,
      operatingProfit: 24000,
      netProfit: 18000,
    },
  },
  {
    id: "medium",
    name: "ИП «Береке Сервис»",
    industry: "services",
    data: {
      cash: 6000,
      receivables: 15000,
      inventory: 6000,
      otherCurrent: 0,
      nonCurrent: 33000,
      equity: 28000,
      retainedEarnings: 6000,
      longTermLiabilities: 10000,
      shortTermLiabilities: 22000,
      revenue: 90000,
      operatingProfit: 4500,
      netProfit: 2700,
    },
  },
  {
    id: "weak",
    name: "ТОО «Құрылыс Монтаж»",
    industry: "construction",
    data: {
      cash: 1500,
      receivables: 26000,
      inventory: 22000,
      otherCurrent: 500,
      nonCurrent: 70000,
      equity: 18000,
      retainedEarnings: -12000,
      longTermLiabilities: 40000,
      shortTermLiabilities: 62000,
      revenue: 140000,
      operatingProfit: -3000,
      netProfit: -7500,
    },
  },
];

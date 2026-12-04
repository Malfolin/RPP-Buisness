// Три вымышленные компании для демонстрации, данные за 3 года. Суммы в тысячах тенге.
// Цифры подобраны так, чтобы показать все три зоны риска и разную динамику.

import type { FinancialData, Industry } from "./finance";

export interface Sample {
  id: "healthy" | "medium" | "weak";
  name: string;
  industry: Industry;
  years: number[];
  periods: FinancialData[]; // от старого года к новому
}

export const SAMPLES: Sample[] = [
  {
    id: "healthy",
    name: "ТОО «Арна Трейд»",
    industry: "trade",
    years: [2023, 2024, 2025],
    periods: [
      {
        cash: 11000, receivables: 18000, inventory: 26000, otherCurrent: 3000, nonCurrent: 42000,
        equity: 57000, retainedEarnings: 29000, longTermLiabilities: 14000, shortTermLiabilities: 29000,
        revenue: 210000, operatingProfit: 18000, netProfit: 13000,
      },
      {
        cash: 14000, receivables: 20000, inventory: 28000, otherCurrent: 4000, nonCurrent: 44000,
        equity: 68000, retainedEarnings: 40000, longTermLiabilities: 12000, shortTermLiabilities: 30000,
        revenue: 235000, operatingProfit: 21000, netProfit: 15500,
      },
      {
        cash: 18000, receivables: 22000, inventory: 30000, otherCurrent: 5000, nonCurrent: 45000,
        equity: 80000, retainedEarnings: 52000, longTermLiabilities: 10000, shortTermLiabilities: 30000,
        revenue: 260000, operatingProfit: 24000, netProfit: 18000,
      },
    ],
  },
  {
    // Выручка растёт, а прибыль падает: пример из рекомендаций экспертов
    id: "medium",
    name: "ИП «Береке Сервис»",
    industry: "services",
    years: [2023, 2024, 2025],
    periods: [
      {
        cash: 8000, receivables: 11000, inventory: 4000, otherCurrent: 0, nonCurrent: 27000,
        equity: 23000, retainedEarnings: 3500, longTermLiabilities: 11000, shortTermLiabilities: 16000,
        revenue: 70000, operatingProfit: 7000, netProfit: 5200,
      },
      {
        cash: 7000, receivables: 13000, inventory: 5000, otherCurrent: 0, nonCurrent: 30000,
        equity: 25500, retainedEarnings: 4300, longTermLiabilities: 10500, shortTermLiabilities: 19000,
        revenue: 80000, operatingProfit: 5800, netProfit: 4000,
      },
      {
        cash: 6000, receivables: 15000, inventory: 6000, otherCurrent: 0, nonCurrent: 33000,
        equity: 28000, retainedEarnings: 6000, longTermLiabilities: 10000, shortTermLiabilities: 22000,
        revenue: 90000, operatingProfit: 4500, netProfit: 2700,
      },
    ],
  },
  {
    id: "weak",
    name: "ТОО «Құрылыс Монтаж»",
    industry: "construction",
    years: [2023, 2024, 2025],
    periods: [
      {
        cash: 5000, receivables: 22000, inventory: 18000, otherCurrent: 1000, nonCurrent: 64000,
        equity: 32000, retainedEarnings: 3000, longTermLiabilities: 33000, shortTermLiabilities: 45000,
        revenue: 112000, operatingProfit: 6000, netProfit: 4600,
      },
      {
        cash: 3000, receivables: 24000, inventory: 20000, otherCurrent: 1000, nonCurrent: 68000,
        equity: 25500, retainedEarnings: 1500, longTermLiabilities: 38500, shortTermLiabilities: 52000,
        revenue: 128000, operatingProfit: 1000, netProfit: -1500,
      },
      {
        cash: 1500, receivables: 26000, inventory: 22000, otherCurrent: 500, nonCurrent: 70000,
        equity: 18000, retainedEarnings: -6000, longTermLiabilities: 40000, shortTermLiabilities: 62000,
        revenue: 140000, operatingProfit: -3000, netProfit: -7500,
      },
    ],
  },
];

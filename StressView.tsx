"use client";

// Вкладка «Стресс-тест»: ползунки изменения выручки и расходов и пересчёт по последнему году.

import { useState } from "react";
import { breakevenDrop, money, stress, type Status } from "@/lib/finance";
import { fill, type Dict, type Lang } from "@/lib/i18n";
import type { AnalyzeRequest } from "@/lib/conclusion";
import { DOT, TEXT, fmt } from "./ResultView";

interface Props {
  t: Dict;
  lang: Lang;
  request: AnalyzeRequest;
}

export default function StressView({ t, lang, request }: Props) {
  const [rev, setRev] = useState(-10);
  const [cost, setCost] = useState(5);
  const last = request.periods[request.periods.length - 1];
  const year = request.years[request.years.length - 1];
  const base = stress(last, 0, 0);
  const after = stress(last, rev, cost);
  const be = breakevenDrop(last);
  const u = request.unit;
  const pct = (v: number | null) => (v === null ? "-" : fmt(v * 100, lang, 1) + "%");
  const signed = (v: number) => (v > 0 ? "+" : "") + v + "%";

  const rows: { label: string; a: string; b: string; worse: boolean; status?: [Status, Status] }[] = [
    { label: t.stressOp, a: money(base.operatingProfit, u), b: money(after.operatingProfit, u), worse: after.operatingProfit < base.operatingProfit },
    { label: t.stressNet, a: money(base.netProfit, u), b: money(after.netProfit, u), worse: after.netProfit < base.netProfit },
    { label: t.ratios.ros.name, a: pct(base.ros), b: pct(after.ros), worse: (after.ros ?? 0) < (base.ros ?? 0) },
    { label: t.ratios.roa.name, a: pct(base.roa), b: pct(after.roa), worse: (after.roa ?? 0) < (base.roa ?? 0) },
    {
      label: "Z''",
      a: base.z === null ? "-" : fmt(base.z, lang),
      b: after.z === null ? "-" : fmt(after.z, lang),
      worse: (after.z ?? 0) < (base.z ?? 0),
      status: [base.zStatus, after.zStatus],
    },
  ];

  const slider = (label: string, value: number, set: (v: number) => void, min: number, max: number) => (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm">
        <span>{label}</span>
        <b className="num text-base">{signed(value)}</b>
      </span>
      <input type="range" min={min} max={max} step={1} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-3" />
      <span className="num mt-1 flex justify-between text-[10px] text-faint">
        <span>{min}%</span>
        <span>0</span>
        <span>+{max}%</span>
      </span>
    </label>
  );

  return (
    <section className="mt-8">
      <div className="border-b-2 border-ink pb-3">
        <h1 className="font-serif text-3xl">{t.stressTitle}</h1>
        <p className="mt-1 text-sm text-muted">
          {request.company || "-"} · {year} · {t.units[u]}
        </p>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed">{t.stressLead}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-7 border border-ink p-5">
          {slider(t.stressRevenue, rev, setRev, -50, 30)}
          {slider(t.stressCosts, cost, setCost, -30, 50)}
          <button
            onClick={() => {
              setRev(0);
              setCost(0);
            }}
            className="border border-ink px-3 py-1.5 text-sm hover:bg-fill"
          >
            {t.stressReset}
          </button>
          <p className="border-t border-line pt-4 text-sm leading-relaxed">
            {be === null ? t.stressLoss : fill(t.stressBreakeven, { pct: pct(be) })}
          </p>
        </div>

        <div className="border border-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-muted">
                <th className="px-4 py-2.5 text-left font-semibold">{t.tableIndicator}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.stressBase}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.stressAfter}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line">
                  <td className="px-4 py-3">{r.label}</td>
                  <td className="num px-4 py-3 text-right">{r.a}</td>
                  <td className={"num px-4 py-3 text-right font-medium " + (r.a === r.b ? "" : r.worse ? "text-bad" : "text-ok")}>
                    {r.b}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="px-4 py-3 text-muted">{t.zLabel}</td>
                <td className="px-4 py-3 text-right">
                  <span className={"inline-flex items-center gap-1.5 text-xs font-semibold " + TEXT[base.zStatus]}>
                    <span className={"h-2 w-2 rounded-full " + DOT[base.zStatus]} />
                    {t.zoneTitle[base.zStatus]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className={"inline-flex items-center gap-1.5 text-xs font-semibold " + TEXT[after.zStatus]}>
                    <span className={"h-2 w-2 rounded-full " + DOT[after.zStatus]} />
                    {t.zoneTitle[after.zStatus]}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <p className="border-t border-line px-4 py-3 text-xs text-muted">{t.stressNote}</p>
        </div>
      </div>
    </section>
  );
}

"use client";

// График «Выручка и чистая прибыль» по годам. Рисуется как SVG без сторонних библиотек.

import { money, type FinancialData, type Unit } from "@/lib/finance";
import type { Dict, Lang } from "@/lib/i18n";

interface Props {
  t: Dict;
  lang: Lang;
  years: number[];
  periods: FinancialData[];
  unit: Unit;
}

export default function TrendChart({ t, years, periods, unit }: Props) {
  const W = 460;
  const H = 250;
  const left = 8;
  const right = 8;
  const top = 26;
  const bottom = 44;
  const rev = periods.map((p) => p.revenue);
  const net = periods.map((p) => p.netProfit);
  const maxV = Math.max(...rev, ...net, 1);
  const minV = Math.min(0, ...net);
  const plotH = H - top - bottom;
  const y = (v: number) => top + ((maxV - v) / (maxV - minV)) * plotH;
  const zeroY = y(0);
  const slot = (W - left - right) / years.length;
  const barW = Math.min(46, slot * 0.34);
  const netW = barW * 0.6;
  const f = (v: number) => money(v, unit);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={t.chartTitle}>
      <g fontFamily="IBM Plex Sans" fontSize="11">
        <rect x={left} y={4} width={10} height={10} fill="#0a0a0a" />
        <text x={left + 15} y={13} fill="#0a0a0a">
          {t.chartRevenue}
        </text>
        <rect x={left + 90} y={4} width={10} height={10} fill="#a3a3a3" />
        <text x={left + 105} y={13} fill="#0a0a0a">
          {t.chartNet}
        </text>
      </g>
      <line x1={left} x2={W - right} y1={zeroY} y2={zeroY} stroke="#0a0a0a" />
      {years.map((yr, i) => {
        const cx = left + slot * i + slot / 2;
        const rx = cx - barW / 2 - netW / 2 - 2;
        const nx = cx + barW / 2 - netW / 2 + 2;
        const rTop = y(Math.max(rev[i], 0));
        const nTop = net[i] >= 0 ? y(net[i]) : zeroY;
        const nH = Math.max(1, Math.abs(y(net[i]) - zeroY));
        return (
          <g key={yr} fontFamily="IBM Plex Mono" fontSize="10">
            <rect x={rx} y={rTop} width={barW} height={Math.max(1, zeroY - rTop)} fill="#0a0a0a" />
            <text x={rx + barW / 2} y={rTop - 4} textAnchor="middle" fill="#0a0a0a">
              {f(rev[i])}
            </text>
            <rect x={nx} y={nTop} width={netW} height={nH} fill={net[i] >= 0 ? "#a3a3a3" : "#dc2626"} />
            <text
              x={nx + netW / 2}
              y={net[i] >= 0 ? nTop - 4 : nTop + nH + 11}
              textAnchor="middle"
              fill={net[i] >= 0 ? "#595959" : "#dc2626"}
            >
              {f(net[i])}
            </text>
            <text x={cx} y={H - 6} textAnchor="middle" fill="#595959" fontSize="11">
              {yr}
            </text>
          </g>
        );
      })}
    </svg>
  );
}


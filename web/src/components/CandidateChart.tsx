"use client";

import type { PledgeItem } from "@/types/pledge";

interface CandidateChartProps {
  pledges: PledgeItem[];
}

interface RegionStat {
  region: string;
  count: number;
  avgSpec: number;
  avgExec: number;
  avgQuant: number;
  avgGov: number;
  avgTotal: number;
}

export function CandidateChart({ pledges }: CandidateChartProps) {
  const groupedMap = new Map<string, PledgeItem[]>();
  for (const item of pledges) {
    const arr = groupedMap.get(item.region) ?? [];
    arr.push(item);
    groupedMap.set(item.region, arr);
  }

  const stats: RegionStat[] = Array.from(groupedMap.entries())
    .map(([region, items]) => {
      const n = items.length;
      const avg = (fn: (p: PledgeItem) => number) =>
        Math.round(items.reduce((acc, cur) => acc + fn(cur), 0) / n);
      return {
        region,
        count: n,
        avgSpec: avg((p) => p.scores.specificity),
        avgExec: avg((p) => p.scores.execution),
        avgQuant: avg((p) => p.scores.quantitative),
        avgGov: avg((p) => p.scores.governance),
        avgTotal: Math.round(
          items.reduce((acc, cur) => acc + cur.scores.total, 0) / n
        ),
      };
    })
    .sort((a, b) => b.avgTotal - a.avgTotal);

  const rowHeight = 56;
  const svgHeight = Math.max(88, stats.length * rowHeight + 24);
  const barMaxW = 248;

  return (
    <article className="surface-card surface-card-stretch xl-col-5">
      <div>
        <header style={{ marginBottom: "14px" }}>
          <h2 className="headline-md">지자체별 공약 꼼꼼함 비교</h2>
          <p
            className="body-sm"
            style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
          >
            찬반 평가가 아니라 대상·방법·목표수치·예산 4가지(각 25점)가 얼마나 구체적인지 비교합니다.
          </p>
        </header>

        <div className="chart-frame">
          {stats.length === 0 ? (
            <p
              className="body-sm"
              style={{
                margin: "48px 0",
                textAlign: "center",
                color: "var(--light-on-surface-variant)",
              }}
            >
              현재 조건에 해당하는 공약이 없습니다.
            </p>
          ) : (
            <svg
              viewBox={`0 0 460 ${svgHeight}`}
              style={{ width: "100%", height: "auto", display: "block" }}
              role="img"
              aria-label="지자체별 공약 구체성 평균 점수 비교 막대 차트"
            >
              {stats.map((row, idx) => {
                const y = 16 + idx * rowHeight;
                const segments = [
                  { val: row.avgSpec, color: "var(--chart-bar-1)", label: "대상·지역" },
                  { val: row.avgExec, color: "var(--chart-bar-2)", label: "실행수단" },
                  { val: row.avgQuant, color: "var(--chart-bar-3)", label: "정량목표" },
                  { val: row.avgGov, color: "var(--chart-bar-4)", label: "재원·주체" },
                ];
                let curX = 12;

                return (
                  <g key={row.region}>
                    <text
                      x="12"
                      y={y + 15}
                      fill="var(--light-on-surface)"
                      fontSize="14.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Sans KR, sans-serif"
                    >
                      {row.region} ({row.count}건)
                    </text>

                    <rect
                      x="12"
                      y={y + 23}
                      width={barMaxW}
                      height="20"
                      rx="4"
                      fill="var(--light-surface-container-highest)"
                    />

                    {segments.map((seg) => {
                      const w = (seg.val / 100) * barMaxW;
                      const x = curX;
                      curX += w;
                      return (
                        <rect
                          key={seg.label}
                          x={x}
                          y={y + 23}
                          width={Math.max(0, w - 0.8)}
                          height="20"
                          fill={seg.color}
                        >
                          <title>{`${row.region} ${seg.label}: 평균 ${seg.val}/25점`}</title>
                        </rect>
                      );
                    })}

                    <text
                      x={12 + barMaxW + 12}
                      y={y + 38}
                      fill="var(--light-on-surface)"
                      fontSize="15"
                      fontWeight="700"
                      fontFamily="Spline Sans Mono, monospace"
                    >
                      평균 {row.avgTotal}점
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      <div
        style={{
          marginTop: "12px",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 12px",
        }}
      >
        {[
          { label: "대상·지역(25)", color: "var(--chart-bar-1)" },
          { label: "실행수단(25)", color: "var(--chart-bar-2)" },
          { label: "정량목표(25)", color: "var(--chart-bar-3)" },
          { label: "재원·주체(25)", color: "var(--chart-bar-4)" },
        ].map((item) => (
          <span
            key={item.label}
            className="label-sm"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--light-on-surface-variant)",
            }}
          >
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "2px",
                backgroundColor: item.color,
                border: "1px solid var(--light-outline-variant)",
                display: "inline-block",
              }}
            />
            {item.label}
          </span>
        ))}
      </div>
    </article>
  );
}

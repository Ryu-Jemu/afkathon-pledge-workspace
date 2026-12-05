"use client";

import type { PledgeItem } from "@/types/pledge";

interface CandidateChartProps {
  pledges: PledgeItem[];
}

interface GroupStat {
  candidate: string;
  count: number;
  avgTotal: number;
  avgSpec: number;
  avgExec: number;
  avgQuant: number;
  avgGov: number;
}

export function CandidateChart({ pledges }: CandidateChartProps) {
  const groupedMap = new Map<string, PledgeItem[]>();
  for (const item of pledges) {
    const arr = groupedMap.get(item.candidate) ?? [];
    arr.push(item);
    groupedMap.set(item.candidate, arr);
  }

  const stats: GroupStat[] = Array.from(groupedMap.entries()).map(([candidate, items]) => {
    const n = items.length;
    const avg = (fn: (p: PledgeItem) => number) =>
      Math.round((items.reduce((acc, cur) => acc + fn(cur), 0) / n) * 10) / 10;
    return {
      candidate,
      count: n,
      avgTotal: avg((p) => p.scores.total),
      avgSpec: avg((p) => p.scores.specificity),
      avgExec: avg((p) => p.scores.execution),
      avgQuant: avg((p) => p.scores.quantitative),
      avgGov: avg((p) => p.scores.governance),
    };
  });

  const width = 560;
  const barAreaH = Math.max(150, stats.length * 64 + 34);

  return (
    <div className="card">
      <div style={{ marginBottom: "10px" }}>
        <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
          후보·지자체별 문안 구체성 점수 비교
        </h2>
        <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#475569" }}>
          정당·이념 평가가 아닌 형식·구체성 4항목(대상·수단·정량·주체, 각 25점) 평균 비교
        </p>
      </div>

      {stats.length === 0 ? (
        <p style={{ margin: "24px 0", fontSize: "13px", color: "#64748b", textAlign: "center" }}>
          현재 필터 조건에 해당하는 공약이 없습니다.
        </p>
      ) : (
        <>
          <svg
            viewBox={`0 0 ${width} ${barAreaH}`}
            role="img"
            aria-label="지자체별 공약 구체성 평균 점수 비교 막대 차트"
            style={{ width: "100%", height: "auto", display: "block", background: "#ffffff", borderRadius: "10px", border: "1px solid #e2e8f0" }}
          >
            {[0, 25, 50, 75, 100].map((tick) => {
              const x = 150 + (tick / 100) * 370;
              return (
                <g key={tick}>
                  <line x1={x} y1={16} x2={x} y2={barAreaH - 26} stroke="#e2e8f0" strokeWidth={1} />
                  <text x={x} y={barAreaH - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                    {tick}점
                  </text>
                </g>
              );
            })}

            {stats.map((row, idx) => {
              const y = 28 + idx * 60;
              const barW = (row.avgTotal / 100) * 370;
              return (
                <g key={row.candidate}>
                  <text x={12} y={y + 16} fontSize="12" fontWeight="700" fill="#0f172a">
                    {row.candidate}
                  </text>
                  <text x={12} y={y + 32} fontSize="11" fill="#64748b">
                    {row.count}건 평균
                  </text>
                  <rect x={150} y={y + 4} width={370} height={22} rx={6} fill="#f1f5f9" />
                  <rect x={150} y={y + 4} width={barW} height={22} rx={6} fill="#2563eb" />
                  <text
                    x={Math.min(510, 150 + barW + 8)}
                    y={y + 19}
                    fontSize="12"
                    fontWeight="700"
                    fill={barW > 320 ? "#ffffff" : "#1e293b"}
                    textAnchor={barW > 320 ? "end" : "start"}
                  >
                    {row.avgTotal}점
                  </text>
                </g>
              );
            })}
          </svg>

          <div style={{ overflowX: "auto", marginTop: "12px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#475569" }}>
                  <th style={{ padding: "6px 4px" }}>주체</th>
                  <th style={{ padding: "6px 4px" }}>건수</th>
                  <th style={{ padding: "6px 4px" }}>대상·지역</th>
                  <th style={{ padding: "6px 4px" }}>실행수단</th>
                  <th style={{ padding: "6px 4px" }}>정량·기한</th>
                  <th style={{ padding: "6px 4px" }}>재원·주체</th>
                  <th style={{ padding: "6px 4px" }}>총점</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((row) => (
                  <tr key={row.candidate} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "7px 4px", fontWeight: 600 }}>{row.candidate}</td>
                    <td style={{ padding: "7px 4px" }}>{row.count}</td>
                    <td style={{ padding: "7px 4px" }}>{row.avgSpec}</td>
                    <td style={{ padding: "7px 4px" }}>{row.avgExec}</td>
                    <td style={{ padding: "7px 4px" }}>{row.avgQuant}</td>
                    <td style={{ padding: "7px 4px" }}>{row.avgGov}</td>
                    <td style={{ padding: "7px 4px", fontWeight: 700, color: "#1d4ed8" }}>{row.avgTotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

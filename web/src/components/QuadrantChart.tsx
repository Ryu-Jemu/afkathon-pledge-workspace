"use client";

import type { PledgeItem, QuadrantCode } from "@/types/pledge";

interface QuadrantChartProps {
  pledges: PledgeItem[];
  selectedId: string | null;
}

const QUADRANT_COLORS: Record<QuadrantCode, string> = {
  Q1: "#dc2626",
  Q2: "#059669",
  Q3: "#d97706",
  Q4: "#2563eb",
};

export function QuadrantChart({ pledges, selectedId }: QuadrantChartProps) {
  const width = 560;
  const height = 360;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (sensScore: number) => padLeft + (sensScore / 100) * plotW;
  const toY = (impactScore: number) => padTop + ((100 - impactScore) / 100) * plotH;

  // Threshold 60 splits "상" (>=60) vs "중·하" (<60)
  const splitX = toX(60);
  const splitY = toY(60);

  const selected = pledges.find((p) => p.pledge_id === selectedId) ?? null;

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
            체감도 × 민감도 2×2 사분면 산점도
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#475569" }}>
            가로축: 민감도(재정·갈등·규제 0~100) / 세로축: 체감도(생활 밀착도 0~100) · 기준선 60점
          </p>
        </div>
        <span style={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>
          표시 중: {pledges.length}건
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="체감도와 민감도 기준 공약 사분면 산점도"
        style={{ width: "100%", height: "auto", display: "block", background: "#ffffff", borderRadius: "10px", border: "1px solid #e2e8f0" }}
      >
        {/* Quadrant background tints */}
        <rect x={padLeft} y={padTop} width={splitX - padLeft} height={splitY - padTop} fill="#ecfdf5" opacity={0.65} />
        <rect x={splitX} y={padTop} width={padLeft + plotW - splitX} height={splitY - padTop} fill="#fef2f2" opacity={0.65} />
        <rect x={padLeft} y={splitY} width={splitX - padLeft} height={padTop + plotH - splitY} fill="#eff6ff" opacity={0.55} />
        <rect x={splitX} y={splitY} width={padLeft + plotW - splitX} height={padTop + plotH - splitY} fill="#fffbeb" opacity={0.65} />

        {/* Quadrant labels */}
        <text x={padLeft + 10} y={padTop + 18} fontSize="11" fontWeight="700" fill="#047857">Q2 생활 밀착형 (체감 상·민감 중하)</text>
        <text x={splitX + 8} y={padTop + 18} fontSize="11" fontWeight="700" fill="#b91c1c">Q1 집중 검토형 (체감 상·민감 상)</text>
        <text x={padLeft + 10} y={padTop + plotH - 10} fontSize="11" fontWeight="700" fill="#1d4ed8">Q4 기반 보완형 (체감 중하·민감 중하)</text>
        <text x={splitX + 8} y={padTop + plotH - 10} fontSize="11" fontWeight="700" fill="#b45309">Q3 구조 쟁점형 (체감 중하·민감 상)</text>

        {/* Threshold dashed lines */}
        <line x1={splitX} y1={padTop} x2={splitX} y2={padTop + plotH} stroke="#64748b" strokeDasharray="4 4" strokeWidth={1.2} />
        <line x1={padLeft} y1={splitY} x2={padLeft + plotW} y2={splitY} stroke="#64748b" strokeDasharray="4 4" strokeWidth={1.2} />

        {/* Outer axes */}
        <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#94a3b8" strokeWidth={1} />
        <line x1={padLeft} y1={padTop + plotH} x2={padLeft + plotW} y2={padTop + plotH} stroke="#94a3b8" strokeWidth={1} />

        {/* Axis labels */}
        <text x={padLeft + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
          민감도 점수 → (60점 이상: 상)
        </text>
        <text
          x={14}
          y={padTop + plotH / 2}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#334155"
          transform={`rotate(-90 14 ${padTop + plotH / 2})`}
        >
          체감도 점수 → (60점 이상: 상)
        </text>

        {/* Data points */}
        {pledges.map((item) => {
          const cx = toX(item.sensitivity.score);
          const cy = toY(item.impact.score);
          const isSelected = item.pledge_id === selectedId;
          return (
            <circle
              key={item.pledge_id}
              cx={cx}
              cy={cy}
              r={isSelected ? 7.5 : 4.2}
              fill={QUADRANT_COLORS[item.quadrant]}
              fillOpacity={isSelected ? 1 : 0.68}
              stroke={isSelected ? "#0f172a" : "#ffffff"}
              strokeWidth={isSelected ? 2.4 : 0.8}
            >
              <title>{`${item.title} (${item.quadrant_label}, 총점 ${item.scores.total})`}</title>
            </circle>
          );
        })}

        {/* Selected annotation */}
        {selected && (
          <g>
            <circle
              cx={toX(selected.sensitivity.score)}
              cy={toY(selected.impact.score)}
              r={12}
              fill="none"
              stroke="#0f172a"
              strokeWidth={1.5}
              strokeDasharray="3 2"
            />
          </g>
        )}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "10px", fontSize: "12px", color: "#475569" }}>
        <span><strong style={{ color: "#dc2626" }}>● Q1</strong> 집중 검토형</span>
        <span><strong style={{ color: "#059669" }}>● Q2</strong> 생활 밀착형</span>
        <span><strong style={{ color: "#d97706" }}>● Q3</strong> 구조 쟁점형</span>
        <span><strong style={{ color: "#2563eb" }}>● Q4</strong> 기반 보완형</span>
        {selected && (
          <span style={{ marginLeft: "auto", color: "#0f172a", fontWeight: 600 }}>
            선택됨: {selected.pledge_id} ({selected.quadrant_label})
          </span>
        )}
      </div>
    </div>
  );
}

"use client";

import {
  PROVINCE_BY_ID,
  regionMatchesSelection,
  type ProvinceId,
} from "@/data/koreaGeography";
import type { MacroIndicatorRow, PledgeItem, QuadrantCode } from "@/types/pledge";

interface RegionSummaryCardProps {
  pledges: PledgeItem[];
  regions: string[];
  selectedProvince: ProvinceId;
  selectedRegion: string;
  macroIndicators?: MacroIndicatorRow[];
}

const QUADRANT_META: Array<{
  code: QuadrantCode;
  label: string;
  color: string;
}> = [
  { code: "Q1", label: "집중 검토형", color: "var(--chart-bar-1)" },
  { code: "Q2", label: "생활 밀착형", color: "var(--chart-bar-2)" },
  { code: "Q3", label: "구조 쟁점형", color: "var(--chart-bar-3)" },
  { code: "Q4", label: "기반 보완형", color: "var(--chart-bar-4)" },
];

export function RegionSummaryCard({
  pledges,
  regions,
  selectedProvince,
  selectedRegion,
  macroIndicators = [],
}: RegionSummaryCardProps) {
  const isAll = selectedProvince === "ALL" && selectedRegion === "ALL";
  const provinceMeta =
    selectedProvince !== "ALL" ? PROVINCE_BY_ID[selectedProvince] : null;
  const isProvinceOverview = Boolean(provinceMeta) && selectedRegion === "ALL";

  const scopedPledges = pledges.filter((p) =>
    regionMatchesSelection(p.region, selectedProvince, selectedRegion)
  );
  const totalCount = scopedPledges.length;

  const avgScore = totalCount
    ? Math.round(
        scopedPledges.reduce((sum, p) => sum + p.scores.total, 0) / totalCount
      )
    : 0;
  const focusCount = scopedPledges.filter((p) => p.quadrant === "Q1").length;

  // Category distribution for clear data-driven bar visualization
  const catCounts = new Map<string, number>();
  for (const p of scopedPledges) {
    catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
  }
  const sortedCategories = Array.from(catCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const topSix = sortedCategories.slice(0, 6);
  const maxCatCount = Math.max(1, topSix[0]?.[1] ?? 1);

  // Quadrant distribution for stacked summary bar
  const quadCounts: Record<QuadrantCode, number> = {
    Q1: 0,
    Q2: 0,
    Q3: 0,
    Q4: 0,
  };
  for (const p of scopedPledges) {
    quadCounts[p.quadrant] += 1;
  }

  // Multi-municipality breakdown inside Gyeonggi / Daegu
  const subBreakdown =
    provinceMeta && provinceMeta.regions.length > 1
      ? provinceMeta.regions.map((reg) => {
          const items = pledges.filter((p) => p.region === reg);
          const avg = items.length
            ? Math.round(
                items.reduce((s, p) => s + p.scores.total, 0) / items.length
              )
            : 0;
          return { region: reg, count: items.length, avg };
        })
      : [];

  const title = isAll
    ? `전국 ${regions.length}개 지자체 종합`
    : isProvinceOverview && provinceMeta
      ? `${provinceMeta.name} 권역 종합`
      : `${selectedRegion} 공약 현황`;

  const badge = isAll
    ? `전체 ${totalCount}건`
    : isProvinceOverview && provinceMeta
      ? `${provinceMeta.shortName} · ${provinceMeta.regions.length}개 지자체`
      : `${selectedRegion} 선택됨`;

  const desc = isAll
    ? `서울·경기·인천·충남·대구 5개 광역권 ${regions.length}개 지자체의 공개 공약 ${totalCount}건을 분야·유형별로 시각화했습니다.`
    : isProvinceOverview && provinceMeta
      ? `${provinceMeta.zoneLabel} 소속 ${provinceMeta.regions.join(" · ")} 공약 ${totalCount}건의 분야·유형 분포입니다.`
      : `${scopedPledges[0]?.party ?? selectedRegion} · 출처: ${scopedPledges[0]?.source_file ?? "공공 데이터"}`;

  const showDaeguMacro =
    (selectedProvince === "daegu" || selectedRegion.includes("대구")) &&
    macroIndicators.length > 0;
  const daeguNational = macroIndicators.find((r) =>
    r.중분류?.includes("국가사업")
  );
  const daeguCity = macroIndicators.find((r) =>
    r.중분류?.includes("대구시사업")
  );

  // SVG bar chart geometry
  const rowH = 34;
  const catChartH = Math.max(90, topSix.length * rowH + 14);
  const labelW = 108;
  const barAreaW = 248;

  return (
    <article
      className="surface-card surface-card-stretch xl-col-6"
      aria-label="선택된 권역 및 지자체 데이터 시각화 요약"
    >
      <div>
        <header style={{ marginBottom: "14px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <h2 className="headline-md">{title}</h2>
            <span className="badge-pill badge-q2">{badge}</span>
          </div>
          <p
            className="body-sm"
            style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
          >
            {desc}
          </p>
        </header>

        {/* Chart 1: Clear Real-Data SVG Horizontal Bar Chart (Policy Sectors) */}
        <div className="chart-frame" style={{ marginBottom: "12px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              padding: "4px 6px 8px",
            }}
          >
            <span className="label-sm" style={{ color: "var(--light-on-surface)" }}>
              분야별 공약 건수·비중
            </span>
            <span
              className="label-sm tabular-nums"
              style={{ color: "var(--light-on-surface-variant)" }}
            >
              상위 {topSix.length}개 분야
            </span>
          </div>

          {topSix.length === 0 ? (
            <p
              className="body-sm"
              style={{
                margin: "24px 0",
                textAlign: "center",
                color: "var(--light-on-surface-variant)",
              }}
            >
              표시할 공약 데이터가 없습니다.
            </p>
          ) : (
            <svg
              viewBox={`0 0 460 ${catChartH}`}
              role="img"
              aria-label={`${title} 분야별 공약 건수 막대 차트`}
              style={{ width: "100%", height: "auto", display: "block" }}
            >
              {topSix.map(([cat, count], idx) => {
                const y = 8 + idx * rowH;
                const pct = totalCount ? Math.round((count / totalCount) * 100) : 0;
                const barW = Math.max(8, (count / maxCatCount) * barAreaW);
                const fillTone =
                  idx === 0
                    ? "var(--chart-bar-1)"
                    : idx <= 2
                      ? "var(--chart-bar-2)"
                      : "var(--chart-bar-3)";
                return (
                  <g key={cat}>
                    <text
                      x="6"
                      y={y + 17}
                      fill="var(--light-on-surface)"
                      fontSize="13"
                      fontWeight="600"
                      fontFamily="IBM Plex Sans KR, sans-serif"
                    >
                      {cat}
                    </text>
                    <rect
                      x={labelW}
                      y={y + 4}
                      width={barAreaW}
                      height="18"
                      rx="4"
                      fill="var(--light-surface-container-highest)"
                    />
                    <rect
                      x={labelW}
                      y={y + 4}
                      width={barW}
                      height="18"
                      rx="4"
                      fill={fillTone}
                    >
                      <title>{`${cat}: ${count}건 (${pct}%)`}</title>
                    </rect>
                    <text
                      x={labelW + barAreaW + 10}
                      y={y + 18}
                      fill="var(--light-on-surface)"
                      fontSize="12.5"
                      fontWeight="700"
                      fontFamily="Spline Sans Mono, monospace"
                    >
                      {count}건 ({pct}%)
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Chart 2: 4-Quadrant Proportion Stacked Bar (SVG) */}
        <div className="chart-frame" style={{ marginBottom: "14px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              padding: "2px 6px 6px",
            }}
          >
            <span className="label-sm" style={{ color: "var(--light-on-surface)" }}>
              체감도·민감도 4유형 구성비
            </span>
            <span
              className="label-sm tabular-nums"
              style={{ color: "var(--light-on-surface-variant)" }}
            >
              총 {totalCount}건
            </span>
          </div>
          <svg
            viewBox="0 0 460 28"
            role="img"
            aria-label={`${title} 4유형 구성비 누적 막대 차트`}
            style={{ width: "100%", height: "auto", display: "block" }}
          >
            <rect
              x="6"
              y="4"
              width="448"
              height="20"
              rx="5"
              fill="var(--light-surface-container-highest)"
            />
            {(() => {
              let xCursor = 6;
              return QUADRANT_META.map((q) => {
                const cnt = quadCounts[q.code];
                const w = totalCount ? (cnt / totalCount) * 448 : 0;
                const x = xCursor;
                xCursor += w;
                if (w <= 0) return null;
                return (
                  <rect
                    key={q.code}
                    x={x}
                    y="4"
                    width={Math.max(2, w - 1)}
                    height="20"
                    fill={q.color}
                  >
                    <title>{`${q.label}: ${cnt}건 (${Math.round((cnt / totalCount) * 100)}%)`}</title>
                  </rect>
                );
              });
            })()}
          </svg>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 12px",
              padding: "6px 6px 2px",
            }}
          >
            {QUADRANT_META.map((q) => {
              const cnt = quadCounts[q.code];
              const pct = totalCount ? Math.round((cnt / totalCount) * 100) : 0;
              return (
                <span
                  key={q.code}
                  className="label-sm tabular-nums"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    color: "var(--light-on-surface-variant)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "2px",
                      backgroundColor: q.color,
                      border: "1px solid var(--light-outline-variant)",
                      display: "inline-block",
                    }}
                  />
                  {q.label} {cnt}건({pct}%)
                </span>
              );
            })}
          </div>
        </div>

        {/* Multi-municipality breakdown inside provinces (e.g. 경기 3곳, 대구 2곳) */}
        {subBreakdown.length > 0 && (
          <div
            style={{
              marginBottom: "14px",
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--light-surface-container-low)",
              border: "var(--border-width) solid var(--light-outline-variant)",
            }}
          >
            <p
              className="label-sm"
              style={{
                margin: "0 0 6px",
                color: "var(--light-on-surface-variant)",
              }}
            >
              권역 소속 세부 자치구 비교 (왼쪽 지도에서 클릭해 세분화)
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {subBreakdown.map((item) => {
                const active = selectedRegion === item.region;
                return (
                  <div
                    key={item.region}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "var(--fs-label-sm)",
                      fontWeight: active ? 700 : 500,
                      color: active
                        ? "var(--light-primary)"
                        : "var(--light-on-surface)",
                    }}
                  >
                    <span>
                      {active ? "● " : "· "}
                      {item.region}
                    </span>
                    <span className="tabular-nums">
                      {item.count}건 · 평균 {item.avg}점
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showDaeguMacro && (daeguNational || daeguCity) && (
          <p
            className="label-sm"
            style={{
              margin: "0 0 12px",
              padding: "8px 12px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--light-surface-container-low)",
              border: "var(--border-width) solid var(--light-outline-variant)",
              color: "var(--light-on-surface)",
            }}
          >
            참고 지표(대구광역시 공약지표): 국가사업 {daeguNational?.계 ?? "-"}건 · 대구시사업{" "}
            {daeguCity?.계 ?? "-"}건
          </p>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "8px",
          paddingTop: "12px",
          borderTop: "var(--border-width) solid var(--light-outline-variant)",
        }}
      >
        <div>
          <p
            className="label-sm"
            style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
          >
            선택 공약 수
          </p>
          <p className="title-md tabular-nums" style={{ margin: "2px 0 0" }}>
            {totalCount}건
          </p>
        </div>
        <div>
          <p
            className="label-sm"
            style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
          >
            공약 꼼꼼함 평균
          </p>
          <p className="title-md tabular-nums" style={{ margin: "2px 0 0" }}>
            {avgScore}점
          </p>
        </div>
        <div>
          <p
            className="label-sm"
            style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
          >
            먼저 살필 공약
          </p>
          <p className="title-md tabular-nums" style={{ margin: "2px 0 0" }}>
            {focusCount}건
          </p>
        </div>
      </div>
    </article>
  );
}

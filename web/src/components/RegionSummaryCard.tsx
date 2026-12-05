"use client";

import type { MacroIndicatorRow, PledgeItem } from "@/types/pledge";

interface RegionSummaryCardProps {
  pledges: PledgeItem[];
  regions: string[];
  selectedRegion: string;
  macroIndicators?: MacroIndicatorRow[];
}

function getRegionImage(region: string): string {
  if (region.includes("서초")) return "/images/region-seocho.svg";
  if (region.includes("수원")) return "/images/region-suwon.svg";
  if (region.includes("양평")) return "/images/region-yangpyeong.svg";
  if (region.includes("하남")) return "/images/region-hanam.svg";
  if (region.includes("남동")) return "/images/region-namdong.svg";
  if (region.includes("계룡")) return "/images/region-gyeryong.svg";
  if (region.includes("달성")) return "/images/region-dalseong.svg";
  if (region.includes("대구")) return "/images/region-daegu.svg";
  return "/images/region-all.svg";
}

export function RegionSummaryCard({
  pledges,
  regions,
  selectedRegion,
  macroIndicators = [],
}: RegionSummaryCardProps) {
  const isAll = selectedRegion === "ALL";
  const regionPledges = isAll
    ? pledges
    : pledges.filter((p) => p.region === selectedRegion);

  const avgScore = regionPledges.length
    ? Math.round(
        regionPledges.reduce((sum, p) => sum + p.scores.total, 0) / regionPledges.length
      )
    : 0;
  const focusCount = regionPledges.filter((p) => p.quadrant === "Q1").length;

  const catCounts = new Map<string, number>();
  for (const p of regionPledges) {
    catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
  }
  const topCategories = Array.from(catCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([cat, cnt]) => `${cat}(${cnt}건)`);

  const title = isAll
    ? `전국 ${regions.length}개 지자체 종합`
    : `${selectedRegion} 공약 현황`;

  const badge = isAll ? "전체 보기" : `${selectedRegion} 선택됨`;

  const desc = isAll
    ? `서울·경기·인천·충남·대구 권역 ${regions.length}개 지자체의 공개 공약 ${regionPledges.length}건을 한눈에 비교하고 있습니다.`
    : `${regionPledges[0]?.party ?? selectedRegion} · 주요 분야: ${topCategories.join(", ")} · 출처: ${regionPledges[0]?.source_file ?? "공공 데이터"}`;

  const imgSrc = isAll ? "/images/region-all.svg" : getRegionImage(selectedRegion);
  const imgAlt = isAll
    ? `${regions.length}개 지자체 공약 통합 일러스트`
    : `${selectedRegion} 지자체 전경 일러스트`;

  const showDaeguMacro = selectedRegion.includes("대구") && macroIndicators.length > 0;
  const daeguNational = macroIndicators.find((r) => r.중분류?.includes("국가사업"));
  const daeguCity = macroIndicators.find((r) => r.중분류?.includes("대구시사업"));

  return (
    <article
      className="surface-card surface-card-stretch xl-col-6"
      aria-label="선택된 지자체 요약"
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
            <span
              className="badge-pill"
              style={{
                backgroundColor: "var(--info-container)",
                color: "var(--on-info-container)",
              }}
            >
              {badge}
            </span>
          </div>
          <p
            className="body-sm"
            style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
          >
            {desc}
          </p>
        </header>

        <div
          style={{
            width: "100%",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            border: "var(--border-width) solid var(--light-outline-variant)",
            backgroundColor: "var(--light-surface-container-low)",
            marginBottom: "16px",
          }}
        >
          <img
            src={imgSrc}
            alt={imgAlt}
            style={{
              width: "100%",
              height: "auto",
              aspectRatio: "640 / 280",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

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
            지역 공약 수
          </p>
          <p className="title-md tabular-nums" style={{ margin: "2px 0 0" }}>
            {regionPledges.length}건
          </p>
        </div>
        <div>
          <p
            className="label-sm"
            style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
          >
            공약 꼼꼼함 평균
          </p>
          <p
            className="title-md tabular-nums"
            style={{ margin: "2px 0 0", color: "var(--light-primary)" }}
          >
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
          <p
            className="title-md tabular-nums"
            style={{ margin: "2px 0 0", color: "var(--warning)" }}
          >
            {focusCount}건
          </p>
        </div>
      </div>
    </article>
  );
}

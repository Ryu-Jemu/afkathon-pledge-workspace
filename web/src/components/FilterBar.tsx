"use client";

import type { QuadrantCode } from "@/types/pledge";

interface FilterBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  regions: string[];
  selectedRegion: string;
  onRegionChange: (val: string) => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedQuadrant: QuadrantCode | "ALL";
  onQuadrantChange: (val: QuadrantCode | "ALL") => void;
  onResetFilters: () => void;
}

const QUADRANT_FILTERS: Array<{ code: QuadrantCode | "ALL"; label: string }> = [
  { code: "ALL", label: "전체 유형" },
  { code: "Q1", label: "집중 검토형(Q1)" },
  { code: "Q2", label: "생활 밀착형(Q2)" },
  { code: "Q3", label: "구조 쟁점형(Q3)" },
  { code: "Q4", label: "기반 보완형(Q4)" },
];

export function FilterBar({
  query,
  onQueryChange,
  regions,
  selectedRegion,
  onRegionChange,
  categories,
  selectedCategory,
  onCategoryChange,
  selectedQuadrant,
  onQuadrantChange,
  onResetFilters,
}: FilterBarProps) {
  return (
    <section className="card" aria-label="공약 필터 및 검색">
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
        <div style={{ flex: "1 1 260px" }}>
          <input
            type="text"
            className="input-field"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="공약명, 부서, 키워드 검색 (예: 교통, 돌봄, 주차장)"
            aria-label="공약 키워드 검색"
          />
        </div>
        <button type="button" className="btn" onClick={onResetFilters}>
          필터 초기화
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#475569", minWidth: "56px" }}>지역</span>
          <button
            type="button"
            className={`btn ${selectedRegion === "ALL" ? "btn-active" : ""}`}
            onClick={() => onRegionChange("ALL")}
          >
            전체 지역
          </button>
          {regions.map((region) => (
            <button
              key={region}
              type="button"
              className={`btn ${selectedRegion === region ? "btn-active" : ""}`}
              onClick={() => onRegionChange(region)}
            >
              {region}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#475569", minWidth: "56px" }}>분야</span>
          <button
            type="button"
            className={`btn ${selectedCategory === "ALL" ? "btn-active" : ""}`}
            onClick={() => onCategoryChange("ALL")}
          >
            전체 분야
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn ${selectedCategory === cat ? "btn-active" : ""}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#475569", minWidth: "56px" }}>유형</span>
          {QUADRANT_FILTERS.map((q) => (
            <button
              key={q.code}
              type="button"
              className={`btn ${selectedQuadrant === q.code ? "btn-active" : ""}`}
              onClick={() => onQuadrantChange(q.code)}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

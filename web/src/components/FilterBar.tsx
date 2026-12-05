"use client";

import type { QuadrantCode } from "@/types/pledge";
import { CheckIcon, SearchIcon } from "@/components/Icons";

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
}

const QUADRANT_FILTERS: Array<{ code: QuadrantCode | "ALL"; label: string }> = [
  { code: "ALL", label: "전체 유형" },
  { code: "Q1", label: "집중 검토형" },
  { code: "Q2", label: "생활 밀착형" },
  { code: "Q3", label: "구조 쟁점형" },
  { code: "Q4", label: "기반 보완형" },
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
}: FilterBarProps) {
  return (
    <aside className="filter-rail" aria-label="공약 찾기 및 필터">
      <div>
        <h2 className="headline-md" style={{ marginBottom: "4px" }}>
          쉬운 공약 찾기
        </h2>
        <p
          className="body-sm"
          style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
        >
          분야나 지역 버튼을 누르면 오른쪽 표와 공약 목록이 바로 바뀝니다.
        </p>
      </div>

      {/* Search Input */}
      <div>
        <label
          htmlFor="search-input"
          className="label-md"
          style={{ display: "block", marginBottom: "8px", color: "var(--light-on-surface)" }}
        >
          키워드 · 지역 검색
        </label>
        <form
          className="search-form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <input
            id="search-input"
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="키워드·지역명 검색"
            aria-label="공약 키워드 또는 지역명 검색"
          />
          <button
            type="submit"
            className="search-submit-btn"
            aria-label="검색 실행"
          >
            <SearchIcon size={20} />
          </button>
        </form>
      </div>

      {/* Category Filter Buttons */}
      <div>
        <h3
          className="label-md"
          style={{ margin: "0 0 8px", color: "var(--light-on-surface)" }}
        >
          분야 선택
        </h3>
        <div className="chip-group">
          <button
            type="button"
            aria-pressed={selectedCategory === "ALL"}
            onClick={() => onCategoryChange("ALL")}
            className={`chip-btn ${
              selectedCategory === "ALL" ? "chip-btn-selected" : "chip-btn-idle"
            }`}
          >
            {selectedCategory === "ALL" && <CheckIcon size={15} />}
            <span>전체</span>
          </button>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(cat)}
                className={`chip-btn ${
                  isActive ? "chip-btn-selected" : "chip-btn-idle"
                }`}
              >
                {isActive && <CheckIcon size={15} />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Region Filter Buttons (2-column grid for clean 8-municipality alignment) */}
      <div>
        <h3
          className="label-md"
          style={{ margin: "0 0 8px", color: "var(--light-on-surface)" }}
        >
          지역 선택
        </h3>
        <div className="chip-grid-2">
          <button
            type="button"
            aria-pressed={selectedRegion === "ALL"}
            onClick={() => onRegionChange("ALL")}
            className={`chip-btn chip-span-full ${
              selectedRegion === "ALL" ? "chip-btn-selected" : "chip-btn-idle"
            }`}
          >
            {selectedRegion === "ALL" && <CheckIcon size={15} />}
            <span>전체 지자체 ({regions.length}곳)</span>
          </button>
          {regions.map((region) => {
            const isActive = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                aria-pressed={isActive}
                onClick={() => onRegionChange(region)}
                className={`chip-btn ${
                  isActive ? "chip-btn-selected" : "chip-btn-idle"
                }`}
              >
                {isActive && <CheckIcon size={15} />}
                <span>{region}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quadrant Filter Buttons */}
      <div>
        <h3
          className="label-md"
          style={{ margin: "0 0 8px", color: "var(--light-on-surface)" }}
        >
          유형별 모아보기
        </h3>
        <div className="chip-group">
          {QUADRANT_FILTERS.map((q) => {
            const isActive = selectedQuadrant === q.code;
            return (
              <button
                key={q.code}
                type="button"
                aria-pressed={isActive}
                onClick={() => onQuadrantChange(q.code)}
                className={`chip-btn ${
                  isActive ? "chip-btn-selected" : "chip-btn-idle"
                }`}
              >
                {isActive && <CheckIcon size={15} />}
                <span>{q.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

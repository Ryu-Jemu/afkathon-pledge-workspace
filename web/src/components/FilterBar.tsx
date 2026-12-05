"use client";

import {
  PROVINCE_BY_ID,
  PROVINCE_LIST,
  type ProvinceId,
} from "@/data/koreaGeography";
import type { QuadrantCode } from "@/types/pledge";
import { CheckIcon, SearchIcon } from "@/components/Icons";

interface FilterBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  totalRegionsCount: number;
  selectedProvince: ProvinceId;
  onProvinceChange: (val: ProvinceId) => void;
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
  totalRegionsCount,
  selectedProvince,
  onProvinceChange,
  selectedRegion,
  onRegionChange,
  categories,
  selectedCategory,
  onCategoryChange,
  selectedQuadrant,
  onQuadrantChange,
}: FilterBarProps) {
  const activeProvinceMeta =
    selectedProvince !== "ALL" ? PROVINCE_BY_ID[selectedProvince] : null;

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
          분야나 권역 버튼을 누르면 지도·표·공약 목록이 바로 바뀝니다.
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

      {/* Province / Zone -> Sub-District Hierarchy Filter Buttons */}
      <div>
        <h3
          className="label-md"
          style={{ margin: "0 0 8px", color: "var(--light-on-surface)" }}
        >
          권역 · 지역 선택
        </h3>
        <div className="chip-grid-2">
          <button
            type="button"
            aria-pressed={selectedProvince === "ALL"}
            onClick={() => onProvinceChange("ALL")}
            className={`chip-btn chip-span-full ${
              selectedProvince === "ALL" ? "chip-btn-selected" : "chip-btn-idle"
            }`}
          >
            {selectedProvince === "ALL" && <CheckIcon size={15} />}
            <span>전국 전체 ({totalRegionsCount}곳)</span>
          </button>

          {PROVINCE_LIST.map((prov) => {
            const isActive = selectedProvince === prov.id;
            return (
              <button
                key={prov.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onProvinceChange(prov.id)}
                className={`chip-btn ${
                  isActive ? "chip-btn-selected" : "chip-btn-idle"
                }`}
              >
                {isActive && <CheckIcon size={15} />}
                <span>{prov.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-district chips revealed cleanly when a province is selected */}
        {activeProvinceMeta && (
          <div
            style={{
              marginTop: "10px",
              padding: "10px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--light-surface-container-low)",
              border: "var(--border-width) solid var(--light-outline-variant)",
            }}
          >
            <p
              className="label-sm"
              style={{
                margin: "0 0 8px",
                color: "var(--light-on-surface-variant)",
              }}
            >
              {activeProvinceMeta.name} 세부 자치구
            </p>
            <div className="chip-group">
              {activeProvinceMeta.subDistricts.length > 1 && (
                <button
                  type="button"
                  aria-pressed={selectedRegion === "ALL"}
                  onClick={() => onRegionChange("ALL")}
                  className={`chip-btn ${
                    selectedRegion === "ALL"
                      ? "chip-btn-selected"
                      : "chip-btn-idle"
                  }`}
                >
                  {selectedRegion === "ALL" && <CheckIcon size={15} />}
                  <span>{activeProvinceMeta.shortName} 전체</span>
                </button>
              )}
              {activeProvinceMeta.subDistricts.map((sub) => {
                const isSubActive = selectedRegion === sub.region;
                return (
                  <button
                    key={sub.region}
                    type="button"
                    aria-pressed={isSubActive}
                    onClick={() =>
                      onRegionChange(isSubActive ? "ALL" : sub.region)
                    }
                    className={`chip-btn ${
                      isSubActive ? "chip-btn-selected" : "chip-btn-idle"
                    }`}
                  >
                    {isSubActive && <CheckIcon size={15} />}
                    <span>{sub.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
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

"use client";

import type { PledgeItem } from "@/types/pledge";

interface KoreaMapCardProps {
  pledges: PledgeItem[];
  regions: string[];
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
}

interface PinLayout {
  /** Geographic anchor on the 420x500 SVG map (percentage) */
  anchorX: number;
  anchorY: number;
  /** Callout pill position (percentage) placed in collision-free space */
  pillX: number;
  pillY: number;
  shortLabel: string;
}

const REGION_PIN_LAYOUT: Record<string, PinLayout> = {
  "서울 서초": { anchorX: 37, anchorY: 26, pillX: 27, pillY: 12, shortLabel: "서초" },
  "경기 양평": { anchorX: 48, anchorY: 25, pillX: 66, pillY: 13, shortLabel: "양평" },
  "인천 남동": { anchorX: 27, anchorY: 27, pillX: 15, pillY: 28, shortLabel: "남동" },
  "경기 하남": { anchorX: 42, anchorY: 26, pillX: 79, pillY: 27, shortLabel: "하남" },
  "경기 수원": { anchorX: 37, anchorY: 32, pillX: 17, pillY: 42, shortLabel: "수원" },
  "충남 계룡": { anchorX: 40, anchorY: 46, pillX: 21, pillY: 55, shortLabel: "계룡" },
  "대구 본청": { anchorX: 66, anchorY: 53, pillX: 81, pillY: 50, shortLabel: "대구시" },
  "대구 달성": { anchorX: 63, anchorY: 57, pillX: 67, pillY: 66, shortLabel: "달성" },
};

function getPinLayout(region: string, idx: number): PinLayout {
  if (REGION_PIN_LAYOUT[region]) return REGION_PIN_LAYOUT[region];
  const cols = [20, 78, 22, 76];
  const rows = [18, 34, 52, 68];
  const px = cols[idx % cols.length];
  const py = rows[Math.floor(idx / cols.length) % rows.length];
  return {
    anchorX: px,
    anchorY: py,
    pillX: px,
    pillY: py,
    shortLabel: region,
  };
}

export function KoreaMapCard({
  pledges,
  regions,
  selectedRegion,
  onSelectRegion,
}: KoreaMapCardProps) {
  const isAll = selectedRegion === "ALL";

  const regionCounts = new Map<string, number>();
  for (const p of pledges) {
    regionCounts.set(p.region, (regionCounts.get(p.region) ?? 0) + 1);
  }

  return (
    <article
      className="surface-card surface-card-stretch xl-col-6"
      aria-label="전국 지자체 공약 지도"
    >
      <div>
        <header
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "8px",
            marginBottom: "14px",
          }}
        >
          <div>
            <h2 className="headline-md">전국 지자체 공약 지도</h2>
            <p
              className="body-sm"
              style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
            >
              지도나 아래 지역 버튼을 누르면 그 지역의 공약만 골라서 볼 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectRegion("ALL")}
            className={`btn-compact-pill ${isAll ? "btn-compact-active" : "btn-compact-idle"}`}
            aria-pressed={isAll}
          >
            전국 전체
          </button>
        </header>

        <div className="map-frame">
          <img
            src="/images/korea-map.svg"
            alt="대한민국 지자체 공약 위치 지도"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          {/* Leader lines and true geographic anchor dots */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            {regions.map((region, idx) => {
              const layout = getPinLayout(region, idx);
              const isActive = selectedRegion === region;
              return (
                <g key={`line-${region}`}>
                  <line
                    x1={layout.anchorX}
                    y1={layout.anchorY}
                    x2={layout.pillX}
                    y2={layout.pillY}
                    stroke={isActive ? "var(--light-primary)" : "var(--light-outline)"}
                    strokeWidth={isActive ? "0.65" : "0.4"}
                    strokeDasharray={isActive ? undefined : "1.2 1"}
                  />
                  <circle
                    cx={layout.anchorX}
                    cy={layout.anchorY}
                    r={isActive ? "1.3" : "0.95"}
                    fill={isActive ? "var(--light-primary)" : "var(--accent)"}
                    stroke="#FFFFFF"
                    strokeWidth="0.35"
                  />
                </g>
              );
            })}
          </svg>

          {/* Collision-free clickable callout pins */}
          <div style={{ position: "absolute", inset: 0 }}>
            {regions.map((region, idx) => {
              const count = regionCounts.get(region) ?? 0;
              const isActive = selectedRegion === region;
              const layout = getPinLayout(region, idx);
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => onSelectRegion(isActive ? "ALL" : region)}
                  aria-pressed={isActive}
                  aria-label={`${region} 공약 ${count}건 보기`}
                  className={`map-pin-btn ${isActive ? "map-pin-active" : "map-pin-idle"}`}
                  style={{ left: `${layout.pillX}%`, top: `${layout.pillY}%` }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "9999px",
                      backgroundColor: isActive ? "var(--warning-container)" : "var(--accent)",
                      flexShrink: 0,
                    }}
                  />
                  <span className="tabular-nums">
                    {layout.shortLabel} {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Accessible 2-column quick-select list for seniors & mobile */}
      <div
        className="chip-grid-2"
        style={{ marginTop: "14px", paddingTop: "12px", borderTop: "var(--border-width) solid var(--light-outline-variant)" }}
        aria-label="지역 빠른 선택"
      >
        {regions.map((region) => {
          const count = regionCounts.get(region) ?? 0;
          const isActive = selectedRegion === region;
          return (
            <button
              key={`quick-${region}`}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectRegion(isActive ? "ALL" : region)}
              className={`chip-btn ${isActive ? "chip-btn-selected" : "chip-btn-idle"}`}
              style={{ justifyContent: "space-between", fontSize: "var(--fs-label-sm)" }}
            >
              <span>{region}</span>
              <span className="tabular-nums">{count}건</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}

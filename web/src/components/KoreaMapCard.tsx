"use client";

import {
  NATIONAL_PROVINCE_SHAPES,
  NATIONAL_RIVER_PATHS,
  PROVINCE_BY_ID,
  PROVINCE_LIST,
  type ActiveProvinceId,
  type ProvinceId,
} from "@/data/koreaGeography";
import type { PledgeItem } from "@/types/pledge";

interface KoreaMapCardProps {
  pledges: PledgeItem[];
  selectedProvince: ProvinceId;
  selectedRegion: string;
  onSelectProvince: (province: ProvinceId) => void;
  onSelectRegion: (region: string) => void;
}

export function KoreaMapCard({
  pledges,
  selectedProvince,
  selectedRegion,
  onSelectProvince,
  onSelectRegion,
}: KoreaMapCardProps) {
  const isNational = selectedProvince === "ALL";
  const activeProvince = !isNational ? PROVINCE_BY_ID[selectedProvince] : null;

  const regionCounts = new Map<string, number>();
  for (const p of pledges) {
    regionCounts.set(p.region, (regionCounts.get(p.region) ?? 0) + 1);
  }

  const provinceCounts = new Map<ActiveProvinceId, number>();
  for (const prov of PROVINCE_LIST) {
    const sum = prov.regions.reduce(
      (acc, r) => acc + (regionCounts.get(r) ?? 0),
      0
    );
    provinceCounts.set(prov.id, sum);
  }

  return (
    <article
      className="surface-card surface-card-stretch xl-col-6"
      aria-label="전국 및 권역별 공약 지도"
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
          <div style={{ minWidth: 0 }}>
            <h2 className="headline-md">
              {activeProvince
                ? `${activeProvince.name} 세부 자치구 지도`
                : "전국 지자체 공약 지도"}
            </h2>
            <p
              className="body-sm"
              style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
            >
              {activeProvince
                ? activeProvince.zoomSubtitle
                : "지도의 광역 시·도 버튼을 누르면 세부 자치구 확대 지도로 들어가 공약을 비교합니다."}
            </p>
          </div>

          {activeProvince ? (
            <button
              id="btn-map-back-national"
              type="button"
              onClick={() => onSelectProvince("ALL")}
              className="btn-compact-pill btn-compact-active"
            >
              ← 전국 지도로
            </button>
          ) : (
            <span className="badge-pill badge-q2">전국 5개 권역</span>
          )}
        </header>

        {/* Interactive Cartographic SVG Frame (Fixed 440/540 aspect ratio -> zero CLS) */}
        <div className="map-frame">
          {isNational ? (
            <>
              <svg
                viewBox="0 0 440 540"
                role="img"
                aria-label="대한민국 17개 광역 시·도 행정구역과 공약 수록 5개 권역 지도"
                style={{ width: "100%", height: "100%", display: "block" }}
              >
                {/* Sea / Paper Background */}
                <rect width="440" height="540" fill="var(--map-sea-bg)" />

                {/* Subtle Latitude / Longitude Graticule */}
                <g stroke="var(--map-grid)" strokeWidth="1" strokeDasharray="3 4">
                  <line x1="0" y1="108" x2="440" y2="108" />
                  <line x1="0" y1="216" x2="440" y2="216" />
                  <line x1="0" y1="324" x2="440" y2="324" />
                  <line x1="0" y1="432" x2="440" y2="432" />
                  <line x1="110" y1="0" x2="110" y2="540" />
                  <line x1="220" y1="0" x2="220" y2="540" />
                  <line x1="330" y1="0" x2="330" y2="540" />
                </g>

                {/* Sea Labels */}
                <text
                  x="48"
                  y="344"
                  fill="var(--map-sea-label)"
                  fontFamily="IBM Plex Sans KR, sans-serif"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="3"
                >
                  서해
                </text>
                <text
                  x="368"
                  y="196"
                  fill="var(--map-sea-label)"
                  fontFamily="IBM Plex Sans KR, sans-serif"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="3"
                >
                  동해
                </text>
                <text
                  x="252"
                  y="482"
                  fill="var(--map-sea-label)"
                  fontFamily="IBM Plex Sans KR, sans-serif"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="3"
                >
                  남해
                </text>

                {/* Compass Rose (Bottom Right) */}
                <g transform="translate(392, 492)" aria-hidden="true">
                  <circle
                    cx="0"
                    cy="0"
                    r="16"
                    fill="var(--light-surface-container-lowest)"
                    stroke="var(--light-outline-variant)"
                    strokeWidth="1"
                  />
                  <path d="M0 -11 L3.5 -2 L0 -4 L-3.5 -2 Z" fill="var(--light-primary)" />
                  <path d="M0 11 L3.5 2 L0 4 L-3.5 2 Z" fill="var(--light-outline-variant)" />
                  <text
                    x="0"
                    y="-19"
                    textAnchor="middle"
                    fill="var(--light-on-surface-variant)"
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="Spline Sans Mono, monospace"
                  >
                    N
                  </text>
                </g>

                {/* Ulleungdo & Dokdo Inset Box (Top Right) */}
                <g>
                  <rect
                    x="354"
                    y="14"
                    width="72"
                    height="50"
                    rx="8"
                    fill="var(--light-surface-container-lowest)"
                    fillOpacity="0.92"
                    stroke="var(--light-outline-variant)"
                    strokeWidth="1"
                  />
                  <path
                    d="M369 40 L375 35 L381 40 L376 46 Z"
                    fill="var(--map-idle-fill)"
                    stroke="var(--map-idle-stroke)"
                    strokeWidth="1.2"
                  />
                  <circle cx="404" cy="42" r="2" fill="var(--map-idle-stroke)" />
                  <circle cx="409" cy="44" r="1.6" fill="var(--map-idle-stroke)" />
                  <text
                    x="390"
                    y="28"
                    textAnchor="middle"
                    fill="var(--light-on-surface-variant)"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Sans KR, sans-serif"
                  >
                    울릉도·독도
                  </text>
                  <text
                    x="375"
                    y="57"
                    textAnchor="middle"
                    fill="var(--light-outline)"
                    fontSize="7.5"
                    fontFamily="IBM Plex Sans KR, sans-serif"
                  >
                    울릉
                  </text>
                  <text
                    x="406"
                    y="57"
                    textAnchor="middle"
                    fill="var(--light-outline)"
                    fontSize="7.5"
                    fontFamily="IBM Plex Sans KR, sans-serif"
                  >
                    독도
                  </text>
                </g>

                {/* All 17 Provincial / Metropolitan Polygons */}
                {NATIONAL_PROVINCE_SHAPES.map((shape) => {
                  const hasData = Boolean(shape.activeProvinceId);
                  return (
                    <g key={shape.id}>
                      {shape.paths.map((d, pIdx) => (
                        <path
                          key={`${shape.id}-${pIdx}`}
                          d={d}
                          fill={hasData ? "var(--map-active-fill)" : "var(--map-idle-fill)"}
                          stroke={
                            hasData ? "var(--light-primary)" : "var(--map-idle-stroke)"
                          }
                          strokeWidth={hasData ? "1.8" : "1.2"}
                          strokeLinejoin="round"
                        />
                      ))}
                      {shape.labelX && shape.labelY && (
                        <text
                          x={shape.labelX}
                          y={shape.labelY}
                          textAnchor="middle"
                          fill="var(--light-on-surface-variant)"
                          fontSize="10.5"
                          fontWeight="600"
                          fontFamily="IBM Plex Sans KR, sans-serif"
                          opacity="0.78"
                        >
                          {shape.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Major River Contours */}
                <g
                  fill="none"
                  stroke="var(--map-river)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.7"
                >
                  {NATIONAL_RIVER_PATHS.map((d, i) => (
                    <path key={`river-${i}`} d={d} />
                  ))}
                </g>

                {/* Leader Lines & Anchor Markers to 5 Active Provinces */}
                {PROVINCE_LIST.map((prov) => {
                  const px = (prov.nationalPillX / 100) * 440;
                  const py = (prov.nationalPillY / 100) * 540;
                  return (
                    <g key={`nat-line-${prov.id}`} aria-hidden="true">
                      <line
                        x1={prov.nationalAnchorX}
                        y1={prov.nationalAnchorY}
                        x2={px}
                        y2={py}
                        stroke="var(--light-primary)"
                        strokeWidth="1.4"
                        strokeDasharray="3 2.5"
                      />
                      <circle
                        cx={prov.nationalAnchorX}
                        cy={prov.nationalAnchorY}
                        r="7"
                        fill="var(--light-primary)"
                        fillOpacity="0.16"
                      />
                      <circle
                        cx={prov.nationalAnchorX}
                        cy={prov.nationalAnchorY}
                        r="4"
                        fill="var(--accent)"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Clickable Province Callout Buttons (5 Provinces -> Drill Down) */}
              <div style={{ position: "absolute", inset: 0 }}>
                {PROVINCE_LIST.map((prov) => {
                  const count = provinceCounts.get(prov.id) ?? 0;
                  const subSuffix =
                    prov.regions.length > 1 ? ` · ${prov.regions.length}곳` : "";
                  return (
                    <button
                      key={prov.id}
                      id={`btn-map-province-${prov.id}`}
                      type="button"
                      onClick={() => onSelectProvince(prov.id)}
                      aria-label={`${prov.name} 확대 지도 보기 (공약 ${count}건, ${prov.regions.length}개 지자체)`}
                      className="map-pin-btn map-pin-idle"
                      style={{
                        left: `${prov.nationalPillX}%`,
                        top: `${prov.nationalPillY}%`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "9999px",
                          backgroundColor: "var(--accent)",
                          flexShrink: 0,
                        }}
                      />
                      <span className="tabular-nums">
                        {prov.shortName} {count}
                        {subSuffix}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            activeProvince && (
              <>
                <svg
                  viewBox="0 0 440 540"
                  role="img"
                  aria-label={`${activeProvince.name} 세부 자치구 확대 지도`}
                  style={{ width: "100%", height: "100%", display: "block" }}
                >
                  <rect width="440" height="540" fill="var(--map-sea-bg)" />

                  {/* Subtle Coordinate Grid */}
                  <g stroke="var(--map-grid)" strokeWidth="1" strokeDasharray="3 4">
                    <line x1="0" y1="108" x2="440" y2="108" />
                    <line x1="0" y1="216" x2="440" y2="216" />
                    <line x1="0" y1="324" x2="440" y2="324" />
                    <line x1="0" y1="432" x2="440" y2="432" />
                    <line x1="110" y1="0" x2="110" y2="540" />
                    <line x1="220" y1="0" x2="220" y2="540" />
                    <line x1="330" y1="0" x2="330" y2="540" />
                  </g>

                  {/* Top-left Zone Scale Tag */}
                  <g>
                    <rect
                      x="16"
                      y="16"
                      width="156"
                      height="32"
                      rx="8"
                      fill="var(--light-surface-container-lowest)"
                      stroke="var(--light-outline-variant)"
                      strokeWidth="1"
                    />
                    <text
                      x="28"
                      y="36"
                      fill="var(--light-primary)"
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="IBM Plex Sans KR, sans-serif"
                    >
                      {activeProvince.zoneLabel} · {activeProvince.name}
                    </text>
                  </g>

                  {/* Context Administrative Polygons */}
                  {activeProvince.contextPolygons.map((poly) => (
                    <path
                      key={poly.id}
                      d={poly.d}
                      fill={poly.fill === "none" ? "none" : "var(--map-idle-fill)"}
                      stroke="var(--map-idle-stroke)"
                      strokeWidth={poly.dashed ? "1.1" : "1.6"}
                      strokeDasharray={poly.dashed ? "4 3" : undefined}
                      strokeLinejoin="round"
                    />
                  ))}

                  {/* Rivers */}
                  <g
                    fill="none"
                    stroke="var(--map-river)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    opacity="0.75"
                  >
                    {activeProvince.riverPaths.map((d, i) => (
                      <path key={`zriver-${i}`} d={d} />
                    ))}
                  </g>

                  {/* Context City / Landmark Labels */}
                  {activeProvince.contextLabels.map((lbl) => (
                    <text
                      key={lbl.text}
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor="middle"
                      fill="var(--light-on-surface-variant)"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="IBM Plex Sans KR, sans-serif"
                      opacity="0.78"
                    >
                      {lbl.text}
                    </text>
                  ))}

                  {/* Highlighted Included Sub-District Polygons */}
                  {activeProvince.subDistricts.map((sub) => {
                    const isSubSelected = selectedRegion === sub.region;
                    return (
                      <g key={sub.region}>
                        <path
                          d={sub.polygonPath}
                          fill={
                            isSubSelected
                              ? "var(--light-primary)"
                              : "var(--map-active-fill)"
                          }
                          stroke={
                            isSubSelected
                              ? "var(--light-surface-bright)"
                              : "var(--light-primary)"
                          }
                          strokeWidth={isSubSelected ? "2.6" : "2.1"}
                          strokeLinejoin="round"
                        />
                        <text
                          x={sub.labelX}
                          y={sub.labelY}
                          textAnchor="middle"
                          fill={
                            isSubSelected
                              ? "var(--light-on-primary)"
                              : "var(--light-primary)"
                          }
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="IBM Plex Sans KR, sans-serif"
                        >
                          {sub.shortLabel}
                        </text>
                      </g>
                    );
                  })}

                  {/* Leader Lines & Anchor Dots to Sub-District Callouts */}
                  {activeProvince.subDistricts.map((sub) => {
                    const isSubSelected = selectedRegion === sub.region;
                    const px = (sub.pillX / 100) * 440;
                    const py = (sub.pillY / 100) * 540;
                    return (
                      <g key={`sub-line-${sub.region}`} aria-hidden="true">
                        <line
                          x1={sub.anchorX}
                          y1={sub.anchorY}
                          x2={px}
                          y2={py}
                          stroke={
                            isSubSelected ? "var(--light-primary)" : "var(--light-outline)"
                          }
                          strokeWidth={isSubSelected ? "2" : "1.4"}
                          strokeDasharray={isSubSelected ? undefined : "3 2.5"}
                        />
                        <circle
                          cx={sub.anchorX}
                          cy={sub.anchorY}
                          r={isSubSelected ? "5.2" : "4.2"}
                          fill={isSubSelected ? "var(--warning-container)" : "var(--accent)"}
                          stroke={
                            isSubSelected ? "var(--light-primary)" : "#FFFFFF"
                          }
                          strokeWidth="1.8"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Clickable Sub-District Callout Buttons */}
                <div style={{ position: "absolute", inset: 0 }}>
                  {activeProvince.subDistricts.map((sub) => {
                    const count = regionCounts.get(sub.region) ?? 0;
                    const isSubSelected = selectedRegion === sub.region;
                    return (
                      <button
                        key={sub.region}
                        type="button"
                        aria-pressed={isSubSelected}
                        aria-label={`${sub.fullLabel} 공약 ${count}건 ${isSubSelected ? "선택 해제" : "보기"}`}
                        onClick={() =>
                          onSelectRegion(isSubSelected ? "ALL" : sub.region)
                        }
                        className={`map-pin-btn ${
                          isSubSelected ? "map-pin-active" : "map-pin-idle"
                        }`}
                        style={{
                          left: `${sub.pillX}%`,
                          top: `${sub.pillY}%`,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "9999px",
                            backgroundColor: isSubSelected
                              ? "var(--warning-container)"
                              : "var(--accent)",
                            flexShrink: 0,
                          }}
                        />
                        <span className="tabular-nums">
                          {sub.shortLabel} {count}건
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )
          )}
        </div>
      </div>

      {/* Bottom Legend / Drill-down Breadcrumb Strip */}
      <div
        style={{
          marginTop: "14px",
          paddingTop: "12px",
          borderTop: "var(--border-width) solid var(--light-outline-variant)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        {activeProvince ? (
          <>
            <span
              className="label-sm"
              style={{ color: "var(--light-on-surface-variant)" }}
            >
              현재 위치: 전국 › {activeProvince.name}
              {selectedRegion !== "ALL" ? ` › ${selectedRegion}` : " 전체"}
            </span>
            {activeProvince.subDistricts.length > 1 && (
              <button
                type="button"
                aria-pressed={selectedRegion === "ALL"}
                onClick={() => onSelectRegion("ALL")}
                className={`btn-compact-pill ${
                  selectedRegion === "ALL"
                    ? "btn-compact-active"
                    : "btn-compact-idle"
                }`}
              >
                {activeProvince.shortName} 전체 ({provinceCounts.get(activeProvince.id) ?? 0}건)
              </button>
            )}
          </>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <span
                className="label-sm"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "var(--light-on-surface)",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "3px",
                    backgroundColor: "var(--map-active-fill)",
                    border: "1.5px solid var(--light-primary)",
                    display: "inline-block",
                  }}
                />
                공약 수록 5개 권역 (8곳)
              </span>
              <span
                className="label-sm"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "var(--light-on-surface-variant)",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "3px",
                    backgroundColor: "var(--map-idle-fill)",
                    border: "1px solid var(--map-idle-stroke)",
                    display: "inline-block",
                  }}
                />
                미수록 권역
              </span>
            </div>
            <span className="label-sm" style={{ color: "var(--light-primary)" }}>
              경기·대구 클릭 시 세부 시·군 확대
            </span>
          </>
        )}
      </div>
    </article>
  );
}

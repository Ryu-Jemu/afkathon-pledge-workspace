"use client";

import type { PledgeItem, QuadrantCode } from "@/types/pledge";

interface QuadrantChartProps {
  pledges: PledgeItem[];
  selectedId: string | null;
  highlightedIds?: Set<string>;
  onSelectPledge: (pledgeId: string) => void;
}

const QUADRANT_FILL: Record<QuadrantCode, string> = {
  Q1: "var(--warning)",
  Q2: "var(--info)",
  Q3: "var(--light-tertiary)",
  Q4: "var(--light-on-surface-variant)",
};

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Maps impact.score (X: 0..100) and sensitivity.score (Y: 0..100) into the 2x2 SVG space (600x360),
 * reserving clean label bands at y=20..44 (top) and y=282..308 (bottom) so labels never overlap points.
 */
function getPointCoords(item: PledgeItem): { x: number; y: number } {
  const imp = item.impact.score;
  const sens = item.sensitivity.score;
  const hash = hashString(item.pledge_id);
  const jitterX = ((hash % 23) - 11) * 1.4;
  const jitterY = (((hash >> 5) % 19) - 9) * 1.1;

  let rawX =
    imp >= 60
      ? 312 + ((imp - 60) / 40) * 268
      : 44 + (imp / 60) * 268;
  rawX += jitterX;

  const x =
    imp >= 60
      ? Math.max(324, Math.min(566, rawX))
      : Math.max(58, Math.min(300, rawX));

  let rawY =
    sens >= 60
      ? 164 - ((sens - 60) / 40) * 116
      : 280 - (sens / 60) * 116;
  rawY += jitterY;

  const y =
    sens >= 60
      ? Math.max(56, Math.min(152, rawY))
      : Math.max(176, Math.min(266, rawY));

  return { x, y };
}

export function QuadrantChart({
  pledges,
  selectedId,
  highlightedIds,
  onSelectPledge,
}: QuadrantChartProps) {
  const selected = pledges.find((p) => p.pledge_id === selectedId) ?? null;

  const counts: Record<QuadrantCode, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
  for (const p of pledges) {
    counts[p.quadrant] += 1;
  }

  return (
    <article className="surface-card surface-card-stretch xl-col-7">
      <div>
        <header style={{ marginBottom: "14px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <h2 className="headline-md">체감도 × 민감도 4칸 비교표</h2>
            <span
              className="label-sm tabular-nums"
              style={{ color: "var(--light-on-surface-variant)" }}
            >
              표시 중: {pledges.length}건
            </span>
          </div>
          <p
            className="body-sm"
            style={{ margin: "4px 0 0", color: "var(--light-on-surface-variant)" }}
          >
            오른쪽일수록 생활 변화가 바로 느껴지고, 위쪽일수록 예산·갈등 조정이 많이 필요한 공약입니다.
          </p>
        </header>

        <div className="chart-frame">
          <svg
            viewBox="0 0 600 360"
            style={{ width: "100%", height: "auto", display: "block" }}
            role="img"
            aria-label="생활 체감도와 갈등 민감도 기준 공약 4분면 분포 차트"
          >
            {/* Background Quadrants */}
            <rect
              x="44"
              y="18"
              width="268"
              height="146"
              fill="var(--quad-q3-bg)"
              stroke="var(--light-outline-variant)"
              strokeWidth="1"
            />
            <rect
              x="312"
              y="18"
              width="268"
              height="146"
              fill="var(--quad-q1-bg)"
              stroke="var(--light-outline-variant)"
              strokeWidth="1"
            />
            <rect
              x="44"
              y="164"
              width="268"
              height="146"
              fill="var(--quad-q4-bg)"
              stroke="var(--light-outline-variant)"
              strokeWidth="1"
            />
            <rect
              x="312"
              y="164"
              width="268"
              height="146"
              fill="var(--quad-q2-bg)"
              stroke="var(--light-outline-variant)"
              strokeWidth="1"
            />

            {/* Quadrant Labels positioned safely in header/footer bands */}
            <text
              x="56"
              y="38"
              fill="var(--quad-q3-fg)"
              fontSize="13"
              fontWeight="700"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              구조 쟁점형 (체감 보통 / 민감 높음) · {counts.Q3}건
            </text>
            <text
              x="324"
              y="38"
              fill="var(--quad-q1-fg)"
              fontSize="13"
              fontWeight="700"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              먼저 살필 공약 (체감 높음 / 민감 높음) · {counts.Q1}건
            </text>
            <text
              x="56"
              y="296"
              fill="var(--quad-q4-fg)"
              fontSize="13"
              fontWeight="700"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              기반 보완형 (체감 보통 / 민감 보통) · {counts.Q4}건
            </text>
            <text
              x="324"
              y="296"
              fill="var(--quad-q2-fg)"
              fontSize="13"
              fontWeight="700"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              생활 밀착형 (체감 높음 / 민감 보통) · {counts.Q2}건
            </text>

            {/* Axis Center Lines */}
            <line
              x1="312"
              y1="18"
              x2="312"
              y2="310"
              stroke="var(--light-outline)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line
              x1="44"
              y1="164"
              x2="580"
              y2="164"
              stroke="var(--light-outline)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Axis Titles */}
            <text
              x="312"
              y="340"
              textAnchor="middle"
              fill="var(--light-on-surface)"
              fontSize="13.5"
              fontWeight="600"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              생활 체감도 (낮음 → 높음, 기준 60점)
            </text>
            <text
              x="18"
              y="164"
              textAnchor="middle"
              transform="rotate(-90 18 164)"
              fill="var(--light-on-surface)"
              fontSize="13.5"
              fontWeight="600"
              fontFamily="IBM Plex Sans KR, sans-serif"
            >
              민감도 (낮음 → 높음, 기준 60점)
            </text>

            {/* Background cloud points */}
            {pledges
              .filter(
                (p) =>
                  p.pledge_id !== selectedId &&
                  !(highlightedIds && highlightedIds.has(p.pledge_id))
              )
              .map((p) => {
                const { x, y } = getPointCoords(p);
                return (
                  <circle
                    key={p.pledge_id}
                    cx={x}
                    cy={y}
                    r={pledges.length > 80 ? 4.4 : 7.2}
                    fill={QUADRANT_FILL[p.quadrant]}
                    fillOpacity={pledges.length > 80 ? 0.45 : 0.78}
                    stroke="#FFFFFF"
                    strokeWidth={1}
                    style={{ cursor: "pointer" }}
                    onClick={() => onSelectPledge(p.pledge_id)}
                  >
                    <title>{`${p.pledge_id} (${p.region}): ${p.title} · ${p.quadrant_label}`}</title>
                  </circle>
                );
              })}

            {/* Current page items highlighted for clear comparison */}
            {highlightedIds &&
              pledges
                .filter(
                  (p) =>
                    p.pledge_id !== selectedId && highlightedIds.has(p.pledge_id)
                )
                .map((p) => {
                  const { x, y } = getPointCoords(p);
                  return (
                    <circle
                      key={`page-${p.pledge_id}`}
                      cx={x}
                      cy={y}
                      r={6.8}
                      fill={QUADRANT_FILL[p.quadrant]}
                      fillOpacity={0.95}
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                      style={{ cursor: "pointer" }}
                      onClick={() => onSelectPledge(p.pledge_id)}
                    >
                      <title>{`[현재 목록] ${p.pledge_id}: ${p.title}`}</title>
                    </circle>
                  );
                })}

            {/* Selected Data Point Highlight */}
            {selected && (() => {
              const { x, y } = getPointCoords(selected);
              const labelY = y < 86 ? y + 26 : y - 18;
              const clampedLabelX = Math.max(120, Math.min(495, x));
              return (
                <g
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectPledge(selected.pledge_id)}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r="15"
                    fill="none"
                    stroke="var(--light-primary)"
                    strokeWidth="3"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="9"
                    fill={QUADRANT_FILL[selected.quadrant]}
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <rect
                    x={clampedLabelX - 90}
                    y={labelY - 13}
                    width="180"
                    height="20"
                    rx="10"
                    fill="var(--light-surface-container-lowest)"
                    stroke="var(--light-primary)"
                    strokeWidth="1.2"
                  />
                  <text
                    x={clampedLabelX}
                    y={labelY + 1}
                    textAnchor="middle"
                    fill="var(--light-on-surface)"
                    fontSize="11.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Sans KR, sans-serif"
                  >
                    {selected.pledge_id} ({selected.region})
                  </text>
                </g>
              );
            })()}
          </svg>
        </div>
      </div>

      {/* Textual summary for screen readers & high-readability scanning */}
      <div
        style={{
          marginTop: "12px",
          padding: "8px 12px",
          borderRadius: "var(--radius-sm)",
          backgroundColor: "var(--light-surface-container-low)",
          border: "var(--border-width) solid var(--light-outline-variant)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        <span className="label-sm" style={{ color: "var(--light-on-surface-variant)" }}>
          {selected
            ? `현재 선택: ${selected.pledge_id} · ${selected.quadrant_label} (체감 ${selected.impact.score}점 / 민감 ${selected.sensitivity.score}점)`
            : "표 안의 점을 누르면 해당 공약 상세로 이동합니다."}
        </span>
        {highlightedIds && highlightedIds.size > 0 && (
          <span className="label-sm" style={{ color: "var(--light-primary)" }}>
            굵은 점: 현재 페이지 목록
          </span>
        )}
      </div>
    </article>
  );
}

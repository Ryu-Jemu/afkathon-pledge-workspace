"use client";

import { useMemo, useState } from "react";
import rawDataset from "@/data/pledges.json";
import { CandidateChart } from "@/components/CandidateChart";
import { FilterBar } from "@/components/FilterBar";
import { PledgeDetail } from "@/components/PledgeDetail";
import { QuadrantChart } from "@/components/QuadrantChart";
import type { Level, PledgeDataset, PledgeItem, QuadrantCode } from "@/types/pledge";

const INITIAL_DATASET = rawDataset as PledgeDataset;
const PAGE_SIZE = 10;

const LEVEL_TO_SCORE: Record<Level, number> = {
  상: 78,
  중: 48,
  하: 24,
};

function computeQuadrant(impact: Level, sensitivity: Level): {
  quadrant: QuadrantCode;
  label: string;
} {
  const highImpact = impact === "상";
  const highSens = sensitivity === "상";
  if (highImpact && highSens) return { quadrant: "Q1", label: "집중 검토형" };
  if (highImpact && !highSens) return { quadrant: "Q2", label: "생활 밀착형" };
  if (!highImpact && highSens) return { quadrant: "Q3", label: "구조 쟁점형" };
  return { quadrant: "Q4", label: "기반 보완형" };
}

export default function HomePage() {
  const [hasLoadedDemo, setHasLoadedDemo] = useState(false);
  const [pledges, setPledges] = useState<PledgeItem[]>(INITIAL_DATASET.pledges);
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedQuadrant, setSelectedQuadrant] = useState<QuadrantCode | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_DATASET.pledges[0]?.pledge_id ?? null
  );
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pledges.filter((item) => {
      if (selectedRegion !== "ALL" && item.region !== selectedRegion) return false;
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) return false;
      if (selectedQuadrant !== "ALL" && item.quadrant !== selectedQuadrant) return false;
      if (q) {
        const hay = `${item.title} ${item.department} ${item.region} ${item.category} ${item.candidate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pledges, query, selectedRegion, selectedCategory, selectedQuadrant]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const selectedPledge =
    filtered.find((p) => p.pledge_id === selectedId) ??
    filtered[0] ??
    pledges.find((p) => p.pledge_id === selectedId) ??
    null;

  const quadrantCounts = useMemo(() => {
    const counts: Record<QuadrantCode, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    for (const p of filtered) {
      counts[p.quadrant] += 1;
    }
    return counts;
  }, [filtered]);

  const avgScore = useMemo(() => {
    if (filtered.length === 0) return 0;
    const sum = filtered.reduce((acc, p) => acc + p.scores.total, 0);
    return Math.round((sum / filtered.length) * 10) / 10;
  }, [filtered]);

  const handleStartDemo = () => {
    setHasLoadedDemo(true);
    setSelectedId(pledges[0]?.pledge_id ?? null);
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedRegion("ALL");
    setSelectedCategory("ALL");
    setSelectedQuadrant("ALL");
    setPage(1);
  };

  const handleUpdateClassification = (
    pledgeId: string,
    nextImpact: Level,
    nextSensitivity: Level,
    note: string
  ) => {
    const { quadrant, label } = computeQuadrant(nextImpact, nextSensitivity);
    setPledges((prev) =>
      prev.map((item) => {
        if (item.pledge_id !== pledgeId) return item;
        return {
          ...item,
          impact: {
            level: nextImpact,
            score: item.impact.level === nextImpact ? item.impact.score : LEVEL_TO_SCORE[nextImpact],
            reason: `검수자가 체감도를 '${nextImpact}'으로 직접 조정함.`,
          },
          sensitivity: {
            level: nextSensitivity,
            score:
              item.sensitivity.level === nextSensitivity
                ? item.sensitivity.score
                : LEVEL_TO_SCORE[nextSensitivity],
            reason: `검수자가 민감도를 '${nextSensitivity}'으로 직접 조정함.`,
          },
          quadrant,
          quadrant_label: label,
          user_adjusted: true,
          adjustment_note: note || "실무 검토 기준 반영",
        };
      })
    );
  };

  return (
    <main className="app-shell">
      <header className="card" style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ maxWidth: "740px" }}>
            <span style={{ display: "inline-block", fontSize: "12px", fontWeight: 700, color: "#1d4ed8", marginBottom: "4px" }}>
              정책 실무자·기자·연구자를 위한 문서 구조화 생산성 도구
            </span>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 800, lineHeight: 1.3 }}>
              공약 문서 구조화·비교 워크스페이스
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#475569", lineHeight: 1.55 }}>
              산재된 공약 원문(하남시·남동구·계룡시 실제 공개 데이터 {INITIAL_DATASET.summary.total_count}건)을 규칙 기반 Python 파이프라인으로 사전 점수화하고, 체감도·민감도 4분면과 판단 근거를 즉시 탐색·보정합니다.
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={handleStartDemo}>
              {hasLoadedDemo ? "예시 데이터 새로 보기" : "예시 데이터로 체험하기"}
            </button>
          </div>
        </div>
      </header>

      {!hasLoadedDemo ? (
        <section className="card" aria-label="서비스 이용 3단계 안내">
          <h2 style={{ margin: "0 0 10px", fontSize: "16px", fontWeight: 700 }}>
            3단계로 끝내는 공약 문서 검토 흐름
          </h2>
          <div className="grid-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <div style={{ padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#1d4ed8" }}>1단계 · 즉시 로드</div>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#334155" }}>
                상단 <strong>‘예시 데이터로 체험하기’</strong> 버튼으로 {INITIAL_DATASET.summary.total_count}건의 사전 채점·분류 결과를 불러옵니다.
              </p>
            </div>
            <div style={{ padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#1d4ed8" }}>2단계 · 필터 및 비교</div>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#334155" }}>
                지역·분야 버튼 필터와 검색창으로 소관 공약을 좁히고 사분면·구체성 점수를 비교합니다.
              </p>
            </div>
            <div style={{ padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#1d4ed8" }}>3단계 · 근거 확인 및 수정</div>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#334155" }}>
                공약 원문과 채점 근거를 검증한 뒤 <strong>‘분류 수정’</strong> 버튼으로 체감도·민감도를 직접 보정합니다.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <FilterBar
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            regions={INITIAL_DATASET.summary.regions}
            selectedRegion={selectedRegion}
            onRegionChange={(val) => {
              setSelectedRegion(val);
              setPage(1);
            }}
            categories={INITIAL_DATASET.summary.categories}
            selectedCategory={selectedCategory}
            onCategoryChange={(val) => {
              setSelectedCategory(val);
              setPage(1);
            }}
            selectedQuadrant={selectedQuadrant}
            onQuadrantChange={(val) => {
              setSelectedQuadrant(val);
              setPage(1);
            }}
            onResetFilters={handleResetFilters}
          />

          <section className="kpi-grid" aria-label="요약 지표">
            <div className="card">
              <div style={{ fontSize: "12px", color: "#475569", fontWeight: 600 }}>필터된 공약 수</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px" }}>{filtered.length}건</div>
            </div>
            <div className="card">
              <div style={{ fontSize: "12px", color: "#475569", fontWeight: 600 }}>문안 구체성 평균</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px", color: "#1d4ed8" }}>{avgScore}점</div>
            </div>
            <div className="card">
              <div style={{ fontSize: "12px", color: "#475569", fontWeight: 600 }}>집중 검토형 (Q1)</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px", color: "#dc2626" }}>{quadrantCounts.Q1}건</div>
            </div>
            <div className="card">
              <div style={{ fontSize: "12px", color: "#475569", fontWeight: 600 }}>생활 밀착형 (Q2)</div>
              <div style={{ fontSize: "22px", fontWeight: 800, marginTop: "4px", color: "#059669" }}>{quadrantCounts.Q2}건</div>
            </div>
          </section>

          <div className="grid-detail">
            <PledgeDetail
              pledge={selectedPledge}
              onUpdateClassification={handleUpdateClassification}
            />

            <section className="card" aria-label="공약 목록">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", gap: "8px", flexWrap: "wrap" }}>
                <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                  공약 목록 ({filtered.length}건)
                </h2>
                <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "12px" }}>
                  <button
                    type="button"
                    className="btn"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    이전
                  </button>
                  <span style={{ fontWeight: 600 }}>
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    다음
                  </button>
                </div>
              </div>

              {pageItems.length === 0 ? (
                <p style={{ margin: "20px 0", fontSize: "13px", color: "#64748b", textAlign: "center" }}>
                  일치하는 공약이 없습니다. 필터를 초기화해 보세요.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {pageItems.map((item) => {
                    const active = selectedPledge?.pledge_id === item.pledge_id;
                    return (
                      <button
                        key={item.pledge_id}
                        type="button"
                        className={`btn ${active ? "btn-active" : ""}`}
                        onClick={() => setSelectedId(item.pledge_id)}
                        style={{
                          width: "100%",
                          justifyContent: "space-between",
                          textAlign: "left",
                          padding: "10px 12px",
                          flexDirection: "column",
                          alignItems: "stretch",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", width: "100%", fontSize: "11px", color: "#475569" }}>
                          <span>{item.region} · {item.category} · {item.department}</span>
                          <span style={{ fontWeight: 700, color: "#1d4ed8" }}>
                            {item.quadrant_label} · {item.scores.total}점
                          </span>
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", lineHeight: 1.4 }}>
                          {item.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <div className="grid-2">
            <QuadrantChart pledges={filtered} selectedId={selectedPledge?.pledge_id ?? null} />
            <CandidateChart pledges={filtered} />
          </div>
        </div>
      )}
    </main>
  );
}

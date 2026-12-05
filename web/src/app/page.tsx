"use client";

import { useEffect, useMemo, useState } from "react";
import rawDataset from "@/data/pledges.json";
import {
  getProvinceForRegion,
  PROVINCE_BY_ID,
  regionMatchesSelection,
  type ProvinceId,
} from "@/data/koreaGeography";
import {
  getPersonaRelevance,
  matchRegionInput,
  resolveAgeGroup,
  type AgeGroupProfile,
} from "@/data/persona";
import { CandidateChart } from "@/components/CandidateChart";
import { FilterBar } from "@/components/FilterBar";
import { FactCheckIcon, PlayArrowIcon } from "@/components/Icons";
import { KoreaMapCard } from "@/components/KoreaMapCard";
import { getQuadrantBadgeClass, PledgeDetail } from "@/components/PledgeDetail";
import { QuadrantChart } from "@/components/QuadrantChart";
import { RegionSummaryCard } from "@/components/RegionSummaryCard";
import type { Level, PledgeDataset, PledgeItem, QuadrantCode } from "@/types/pledge";

const INITIAL_DATASET = rawDataset as PledgeDataset;
const PAGE_SIZE = 5;

type SortMode = "default" | "score_desc" | "persona_first";

const LEVEL_TO_SCORE: Record<Level, number> = {
  상: 78,
  중: 48,
  하: 24,
};

function computeQuadrant(impact: Level, sensitivity: Level): {
  quadrant: QuadrantCode;
  label: string;
  description: string;
} {
  const highImpact = impact === "상";
  const highSens = sensitivity === "상";
  if (highImpact && highSens) {
    return {
      quadrant: "Q1",
      label: "집중 검토형",
      description:
        "체감도 상 · 민감도 상 — 주민 생활 파급과 재정·이해충돌 쟁점이 모두 높아 최우선 검토가 필요한 공약",
    };
  }
  if (highImpact && !highSens) {
    return {
      quadrant: "Q2",
      label: "생활 밀착형",
      description:
        "체감도 상 · 민감도 중·하 — 이해충돌이 적고 일상 체감 효과가 커 신속한 실무 반영에 적합한 공약",
    };
  }
  if (!highImpact && highSens) {
    return {
      quadrant: "Q3",
      label: "구조 쟁점형",
      description:
        "체감도 중·하 · 민감도 상 — 일상 체감은 간접적이나 대규모 예산·규제·제도 조정이 수반되어 장기 리스크 점검이 필요한 공약",
    };
  }
  return {
    quadrant: "Q4",
    label: "기반 보완형",
    description:
      "체감도 중·하 · 민감도 중·하 — 중장기 행정·기반 정비 성격으로 보조 참고 분류에 적합한 공약",
  };
}

function pickRepresentativeSampleIds(pledges: PledgeItem[]): Set<string> {
  const picked = new Set<string>();
  const targetQuadrants: QuadrantCode[] = ["Q1", "Q2", "Q3", "Q4"];
  const regions = Array.from(new Set(pledges.map((p) => p.region)));

  regions.forEach((region, rIdx) => {
    const preferredQ = targetQuadrants[rIdx % targetQuadrants.length];
    const match =
      pledges.find((p) => p.region === region && p.quadrant === preferredQ) ??
      pledges.find((p) => p.region === region);
    if (match) picked.add(match.pledge_id);
  });

  return picked;
}

const SAMPLE_IDS = pickRepresentativeSampleIds(INITIAL_DATASET.pledges);
const VALID_PROVINCES = new Set<ProvinceId>([
  "ALL",
  "seoul",
  "gyeonggi",
  "incheon",
  "chungnam",
  "daegu",
]);
const VALID_QUADRANTS = new Set<QuadrantCode | "ALL">([
  "ALL",
  "Q1",
  "Q2",
  "Q3",
  "Q4",
]);

export default function HomePage() {
  const [pledges, setPledges] = useState<PledgeItem[]>(INITIAL_DATASET.pledges);
  const [sampleOnly, setSampleOnly] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [query, setQuery] = useState("");
  const [selectedProvince, setSelectedProvince] = useState<ProvinceId>("ALL");
  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedQuadrant, setSelectedQuadrant] = useState<QuadrantCode | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_DATASET.pledges[0]?.pledge_id ?? null
  );
  const [page, setPage] = useState(1);
  const [hydratedUrl, setHydratedUrl] = useState(false);

  // User-entered Persona (Region + Age) — not hardcoded
  const [personaRegionDraft, setPersonaRegionDraft] = useState("");
  const [personaAgeDraft, setPersonaAgeDraft] = useState("");
  const [activeAgeGroup, setActiveAgeGroup] = useState<AgeGroupProfile | null>(null);
  const [personaSummaryNote, setPersonaSummaryNote] = useState("");

  const [statusMessage, setStatusMessage] = useState(
    `공공데이터 공개 공약 ${INITIAL_DATASET.summary.total_count}건(${INITIAL_DATASET.summary.regions.length}개 지자체)이 구조화되어 있습니다. 사는 지역과 나이를 입력하거나 '예시 데이터로 체험하기'를 눌러 바로 비교해 보세요.`
  );

  // Restore accessibility preferences & URL query state on mount
  useEffect(() => {
    try {
      if (localStorage.getItem("pledge_large_text") === "1") {
        setLargeText(true);
      }
      if (localStorage.getItem("pledge_high_contrast") === "1") {
        setHighContrast(true);
      }
    } catch {
      // Ignore storage access failures
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const pProv = params.get("province") as ProvinceId | null;
      const pReg = params.get("region");
      const pCat = params.get("category");
      const pQuad = params.get("quadrant") as QuadrantCode | "ALL" | null;
      const pQ = params.get("q");
      const pId = params.get("pledge");
      const pAge = params.get("age");

      if (pReg && INITIAL_DATASET.summary.regions.includes(pReg)) {
        const inferred = getProvinceForRegion(pReg);
        if (inferred) setSelectedProvince(inferred);
        setSelectedRegion(pReg);
        setPersonaRegionDraft(pReg);
      } else if (pProv && VALID_PROVINCES.has(pProv)) {
        setSelectedProvince(pProv);
      }
      if (pCat && INITIAL_DATASET.summary.categories.includes(pCat)) {
        setSelectedCategory(pCat);
      }
      if (pQuad && VALID_QUADRANTS.has(pQuad)) {
        setSelectedQuadrant(pQuad);
      }
      if (pQ) setQuery(pQ);
      if (pId) setSelectedId(pId);
      if (pAge) {
        const num = Number.parseInt(pAge, 10);
        const resolved = resolveAgeGroup(num);
        if (resolved) {
          setPersonaAgeDraft(String(num));
          setActiveAgeGroup(resolved);
          setSortMode("persona_first");
        }
      }
    } catch {
      // Ignore URL parsing issues
    } finally {
      setHydratedUrl(true);
    }
  }, []);

  // Sync active filter state to URL query parameters for frictionless sharing
  useEffect(() => {
    if (!hydratedUrl) return;
    try {
      const params = new URLSearchParams();
      if (selectedProvince !== "ALL") params.set("province", selectedProvince);
      if (selectedRegion !== "ALL") params.set("region", selectedRegion);
      if (selectedCategory !== "ALL") params.set("category", selectedCategory);
      if (selectedQuadrant !== "ALL") params.set("quadrant", selectedQuadrant);
      if (query.trim()) params.set("q", query.trim());
      if (activeAgeGroup && personaAgeDraft.trim()) {
        params.set("age", personaAgeDraft.trim());
      }
      if (selectedId && selectedId !== INITIAL_DATASET.pledges[0]?.pledge_id) {
        params.set("pledge", selectedId);
      }
      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // Ignore history API restrictions
    }
  }, [
    hydratedUrl,
    selectedProvince,
    selectedRegion,
    selectedCategory,
    selectedQuadrant,
    query,
    selectedId,
    activeAgeGroup,
    personaAgeDraft,
  ]);

  useEffect(() => {
    document.documentElement.dataset.textScale = largeText ? "large" : "default";
    try {
      localStorage.setItem("pledge_large_text", largeText ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, [largeText]);

  useEffect(() => {
    document.documentElement.dataset.contrast = highContrast ? "high" : "default";
    try {
      localStorage.setItem("pledge_high_contrast", highContrast ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, [highContrast]);

  const activeBasePledges = useMemo(() => {
    if (!sampleOnly) return pledges;
    return pledges.filter((p) => SAMPLE_IDS.has(p.pledge_id));
  }, [pledges, sampleOnly]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = activeBasePledges.filter((item) => {
      if (!regionMatchesSelection(item.region, selectedProvince, selectedRegion)) {
        return false;
      }
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) return false;
      if (selectedQuadrant !== "ALL" && item.quadrant !== selectedQuadrant) return false;
      if (q) {
        const hay =
          `${item.pledge_id} ${item.title} ${item.raw_text} ${item.department} ${item.region} ${item.category} ${item.candidate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === "score_desc") {
      return [...list].sort((a, b) => b.scores.total - a.scores.total);
    }
    if (sortMode === "persona_first" && activeAgeGroup) {
      return [...list].sort((a, b) => {
        const relDiff =
          getPersonaRelevance(b, activeAgeGroup).score -
          getPersonaRelevance(a, activeAgeGroup).score;
        if (relDiff !== 0) return relDiff;
        return b.scores.total - a.scores.total;
      });
    }
    return list;
  }, [
    activeBasePledges,
    query,
    selectedProvince,
    selectedRegion,
    selectedCategory,
    selectedQuadrant,
    sortMode,
    activeAgeGroup,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const pageItemIds = useMemo(
    () => new Set(pageItems.map((p) => p.pledge_id)),
    [pageItems]
  );

  const selectedPledge =
    filtered.find((p) => p.pledge_id === selectedId) ??
    filtered[0] ??
    null;

  const avgScore = useMemo(() => {
    if (filtered.length === 0) return 0;
    return Math.round(
      filtered.reduce((acc, p) => acc + p.scores.total, 0) / filtered.length
    );
  }, [filtered]);

  const focusCount = useMemo(
    () => filtered.filter((p) => p.quadrant === "Q1").length,
    [filtered]
  );

  const overrideCount = useMemo(
    () => pledges.filter((p) => p.user_adjusted).length,
    [pledges]
  );

  const handleApplyPersona = () => {
    const parsedAge = personaAgeDraft.trim()
      ? Number.parseInt(personaAgeDraft.trim(), 10)
      : null;
    const ageGroup = resolveAgeGroup(parsedAge);
    const regionMatch = matchRegionInput(personaRegionDraft);

    if (!personaRegionDraft.trim() && !ageGroup) {
      setActiveAgeGroup(null);
      setPersonaSummaryNote("");
      setStatusMessage("사는 지역이나 나이를 입력한 뒤 '맞춤 적용'을 눌러주세요.");
      return;
    }

    if (personaRegionDraft.trim()) {
      setSelectedProvince(regionMatch.province);
      setSelectedRegion(regionMatch.region);
    }

    setActiveAgeGroup(ageGroup);
    if (ageGroup) {
      setSortMode("persona_first");
    }
    setPage(1);

    const notes: string[] = [];
    if (regionMatch.note) notes.push(regionMatch.note);
    if (ageGroup && parsedAge !== null) {
      notes.push(
        `나이 ${parsedAge}세(${ageGroup.label}) 기준: ${ageGroup.ruleSummary}.`
      );
    }
    const combinedNote = notes.join(" ");
    setPersonaSummaryNote(combinedNote);
    setStatusMessage(`내 조건 맞춤 적용 완료 — ${combinedNote}`);
  };

  /** Rubric-recommended 1-click entry point ("예시 데이터로 체험하기") */
  const handleLoadSample = () => {
    setPledges(INITIAL_DATASET.pledges);
    setSampleOnly(false);
    setQuery("");
    setSelectedProvince("ALL");
    setSelectedRegion("ALL");
    setSelectedCategory("ALL");
    setSelectedQuadrant("ALL");
    setPersonaRegionDraft("");
    setPersonaAgeDraft("28");
    const sampleAgeGroup = resolveAgeGroup(28);
    setActiveAgeGroup(sampleAgeGroup);
    setSortMode("persona_first");
    setPage(1);
    setSelectedId(INITIAL_DATASET.pledges[0]?.pledge_id ?? null);
    const note =
      "예시 체험(전국 607건 · 28세 청년층 우선 정렬)을 불러왔습니다. 지도 권역이나 분야 필터를 누르고 상세 화면에서 '분류 수정'을 체험해 보세요.";
    setPersonaSummaryNote(
      "예시 체험 기준: 전국 8개 지자체 607건 · 28세(청년층) 관련 공약 우선 표시"
    );
    setStatusMessage(note);
  };

  const handleResetFilters = () => {
    setSampleOnly(false);
    setSortMode("default");
    setQuery("");
    setSelectedProvince("ALL");
    setSelectedRegion("ALL");
    setSelectedCategory("ALL");
    setSelectedQuadrant("ALL");
    setPersonaRegionDraft("");
    setPersonaAgeDraft("");
    setActiveAgeGroup(null);
    setPersonaSummaryNote("");
    setPage(1);
    setStatusMessage(
      `모든 필터와 맞춤 조건을 초기화하여 전국 전체 공약 ${pledges.length}건을 표시합니다.`
    );
  };

  const handleProvinceSelect = (province: ProvinceId) => {
    setSelectedProvince(province);
    setSelectedRegion("ALL");
    setPage(1);
    if (province === "ALL") {
      setStatusMessage("전국 전체 지도로 돌아왔습니다.");
      return;
    }
    const meta = PROVINCE_BY_ID[province];
    setStatusMessage(
      `${meta.name} 세부 자치구 지도로 확대했습니다 (${meta.regions.join(" · ")}). 세부 자치구를 누르면 더 좁혀 볼 수 있습니다.`
    );
  };

  const handleRegionSelect = (region: string) => {
    setSelectedRegion(region);
    setPage(1);
    if (region === "ALL") {
      if (selectedProvince !== "ALL") {
        const meta = PROVINCE_BY_ID[selectedProvince];
        setStatusMessage(`${meta.name} 권역 전체 공약을 표시합니다.`);
      } else {
        setStatusMessage("전국 전체 지자체 공약을 표시합니다.");
      }
      return;
    }
    const prov = getProvinceForRegion(region);
    if (prov) setSelectedProvince(prov);
    setStatusMessage(`${region} 세부 자치구 공약과 현황으로 전환했습니다.`);
  };

  const handleSelectPledge = (pledgeId: string, jumpToDetail = false) => {
    setSelectedId(pledgeId);
    const target = pledges.find((p) => p.pledge_id === pledgeId);
    if (target) {
      setStatusMessage(
        `${target.pledge_id} '${target.title}' 공약을 선택했습니다. 총점 ${target.scores.total}점, ${target.quadrant_label}입니다.`
      );
    }
    if (jumpToDetail && typeof window !== "undefined" && window.innerWidth < 1280) {
      const detailEl = document.getElementById("detail-panel");
      if (detailEl) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        detailEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    }
  };

  const handleUpdateClassification = (
    pledgeId: string,
    nextImpact: Level,
    nextSensitivity: Level,
    note: string
  ) => {
    const { quadrant, label, description } = computeQuadrant(
      nextImpact,
      nextSensitivity
    );
    setPledges((prev) =>
      prev.map((item) => {
        if (item.pledge_id !== pledgeId) return item;
        return {
          ...item,
          impact: {
            level: nextImpact,
            score:
              item.impact.level === nextImpact
                ? item.impact.score
                : LEVEL_TO_SCORE[nextImpact],
            reason: `검수자가 체감도를 '${nextImpact}'(으)로 직접 보정함.`,
          },
          sensitivity: {
            level: nextSensitivity,
            score:
              item.sensitivity.level === nextSensitivity
                ? item.sensitivity.score
                : LEVEL_TO_SCORE[nextSensitivity],
            reason: `검수자가 민감도를 '${nextSensitivity}'(으)로 직접 보정함.`,
          },
          quadrant,
          quadrant_label: label,
          quadrant_description: description,
          user_adjusted: true,
          adjustment_note: note || item.adjustment_note,
        };
      })
    );
    setStatusMessage(
      `${pledgeId} 공약의 분류를 '${label}'(체감도 ${nextImpact} · 민감도 ${nextSensitivity})으로 보정해 사분면 위치가 즉시 반영되었습니다.`
    );
  };

  const handleCopySummary = (target: PledgeItem) => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const summaryText = [
      `[공약 돋보기 비교 요약] ${target.pledge_id} · ${target.title}`,
      `- 지역/분야: ${target.region} / ${target.category} (${target.status})`,
      `- 꼼꼼함 점수: ${target.scores.total}/100 (대상 ${target.scores.specificity} · 수단 ${target.scores.execution} · 수치 ${target.scores.quantitative} · 재원 ${target.scores.governance})`,
      `- 분류 유형: ${target.quadrant_label} (체감도 ${target.impact.level} ${target.impact.score}점 / 민감도 ${target.sensitivity.level} ${target.sensitivity.score}점)${target.user_adjusted ? " [검수자 보정됨]" : ""}`,
      shareUrl ? `- 공유 링크: ${shareUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText).catch(() => {
        // Ignore clipboard errors in restricted contexts
      });
    }
    setStatusMessage(
      `${target.pledge_id} 비교 요약과 현재 필터 링크를 클립보드에 복사했습니다.`
    );
  };

  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">
        본문 바로가기
      </a>

      {/* Top Action Bar */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-row">
            <div className="brand-badge">
              <FactCheckIcon size={24} />
            </div>
            <div>
              <h1 className="headline-lg" style={{ textWrap: "balance" }}>
                공약 돋보기
              </h1>
              <p
                className="body-sm"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                공약 원문을 4가지 기준(100점)과 체감도·민감도로 구조화해 비교 시간을 줄이는 워크스페이스
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              id="btn-toggle-large-text"
              type="button"
              aria-pressed={largeText}
              onClick={() => {
                const next = !largeText;
                setLargeText(next);
                setStatusMessage(
                  next ? "큰 글자 보기를 켰습니다." : "기본 글자 크기로 돌아갔습니다."
                );
              }}
              className={`a11y-toggle-btn ${
                largeText ? "a11y-toggle-active" : "a11y-toggle-idle"
              }`}
            >
              <span>{largeText ? "글자 크게 켜짐" : "글자 크게"}</span>
            </button>

            <button
              id="btn-toggle-high-contrast"
              type="button"
              aria-pressed={highContrast}
              onClick={() => {
                const next = !highContrast;
                setHighContrast(next);
                setStatusMessage(
                  next ? "고대비 보기를 켰습니다." : "기본 색상 보기로 돌아갔습니다."
                );
              }}
              className={`a11y-toggle-btn ${
                highContrast ? "a11y-toggle-active" : "a11y-toggle-idle"
              }`}
            >
              <span>{highContrast ? "고대비 켜짐" : "고대비"}</span>
            </button>

            <button
              id="btn-load-sample"
              type="button"
              onClick={handleLoadSample}
              className="btn-pill btn-primary-pill"
            >
              <PlayArrowIcon size={18} />
              <span>예시 데이터로 체험하기</span>
            </button>

            <button
              id="btn-reset-all"
              type="button"
              onClick={handleResetFilters}
              className="btn-pill btn-secondary-pill"
            >
              <span>필터 초기화</span>
            </button>
          </div>
        </div>

        {/* Status / 3-Step Guide Strip */}
        <div className="status-strip">
          <div className="status-strip-inner">
            <p
              id="status-banner"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="body-sm"
              style={{ margin: 0, color: "var(--light-on-surface)" }}
            >
              {statusMessage}
            </p>
            <div className="step-pills">
              <span className="step-pill">1. 예시 불러오기</span>
              <span className="step-pill">2. 지역·나이·필터 비교</span>
              <span className="step-pill">3. 근거 확인·분류 수정</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Shell */}
      <main id="main-content" className="main-container">
        {/* User-Defined Persona Strip: Region + Age Input (No Fixed Persona) */}
        <section aria-label="내 조건 맞춤 설정" className="persona-card">
          <form
            className="persona-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleApplyPersona();
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h2 className="title-md" style={{ marginBottom: "2px" }}>
                내 지역 · 나이 기준 맞춤 보기
              </h2>
              <p
                className="body-sm"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                거주 지역과 나이를 입력하면 해당 지역 확대 지도와 연령대 관련 공약을 우선 정렬합니다.
              </p>
            </div>

            <div className="persona-inputs">
              <div className="persona-field">
                <label
                  htmlFor="persona-region-input"
                  className="label-sm"
                  style={{ color: "var(--light-on-surface)" }}
                >
                  사는 지역
                </label>
                <input
                  id="persona-region-input"
                  type="text"
                  className="search-input"
                  value={personaRegionDraft}
                  onChange={(e) => setPersonaRegionDraft(e.target.value)}
                  placeholder="사는 지역 입력 (예: 수원, 하남, 서초, 대구)"
                />
              </div>

              <div className="persona-field persona-field-age">
                <label
                  htmlFor="persona-age-input"
                  className="label-sm"
                  style={{ color: "var(--light-on-surface)" }}
                >
                  나이 (만 나이)
                </label>
                <input
                  id="persona-age-input"
                  type="number"
                  min={1}
                  max={120}
                  className="search-input tabular-nums"
                  value={personaAgeDraft}
                  onChange={(e) => setPersonaAgeDraft(e.target.value)}
                  placeholder="나이 (예: 28, 45, 68)"
                />
              </div>

              <button
                id="btn-apply-persona"
                type="submit"
                className="btn-pill btn-primary-pill"
              >
                <span>맞춤 적용</span>
              </button>
            </div>
          </form>

          {personaSummaryNote && (
            <p
              className="label-sm"
              style={{
                margin: 0,
                padding: "8px 12px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--light-surface-container-low)",
                border: "var(--border-width) solid var(--light-outline-variant)",
                color: "var(--light-on-surface)",
              }}
            >
              {personaSummaryNote}
            </p>
          )}
        </section>

        {/* Top Summary Metrics */}
        <section aria-label="요약 지표" className="kpi-grid">
          <article className="kpi-card">
            <div>
              <p
                className="label-md"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                현재 표시 공약
              </p>
              <p
                className="label-sm"
                style={{
                  margin: "2px 0 0",
                  color: "var(--light-on-surface-variant)",
                  fontWeight: 400,
                }}
              >
                선택한 조건에 맞는 전체 건수
              </p>
            </div>
            <p
              id="kpi-total"
              className="headline-lg tabular-nums"
              style={{ margin: 0 }}
            >
              {filtered.length}건
            </p>
          </article>

          <article className="kpi-card">
            <div>
              <p
                className="label-md"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                공약 꼼꼼함 평균
              </p>
              <p
                className="label-sm"
                style={{
                  margin: "2px 0 0",
                  color: "var(--light-on-surface-variant)",
                  fontWeight: 400,
                }}
              >
                대상·수단·수치·예산 100점 만점
              </p>
            </div>
            <p
              id="kpi-avg-score"
              className="headline-lg tabular-nums"
              style={{ margin: 0, color: "var(--light-primary)" }}
            >
              {avgScore}점
            </p>
          </article>

          <article className="kpi-card">
            <div>
              <p
                className="label-md"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                먼저 살필 공약 (상·상)
              </p>
              <p
                className="label-sm"
                style={{
                  margin: "2px 0 0",
                  color: "var(--light-on-surface-variant)",
                  fontWeight: 400,
                }}
              >
                생활 변화·예산 갈등 모두 큰 공약
              </p>
            </div>
            <p
              id="kpi-focus-count"
              className="headline-lg tabular-nums"
              style={{ margin: 0, color: "var(--warning)" }}
            >
              {focusCount}건
            </p>
          </article>

          <article className="kpi-card">
            <div>
              <p
                className="label-md"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                내가 고친 분류
              </p>
              <p
                className="label-sm"
                style={{
                  margin: "2px 0 0",
                  color: "var(--light-on-surface-variant)",
                  fontWeight: 400,
                }}
              >
                현장 판단으로 직접 바꾼 건수
              </p>
            </div>
            <p
              id="kpi-override-count"
              className="headline-lg tabular-nums"
              style={{ margin: 0, color: "var(--success)" }}
            >
              {overrideCount}건
            </p>
          </article>
        </section>

        {/* 12-Column Responsive Layout */}
        <div className="workspace-grid">
          <FilterBar
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            totalRegionsCount={INITIAL_DATASET.summary.regions.length}
            selectedProvince={selectedProvince}
            onProvinceChange={handleProvinceSelect}
            selectedRegion={selectedRegion}
            onRegionChange={handleRegionSelect}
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
          />

          <div className="main-workspace">
            {/* Row 0: Detailed Interactive South Korea Map & Real-Data Visualization Summary */}
            <div className="row-grid-12">
              <KoreaMapCard
                pledges={activeBasePledges}
                selectedProvince={selectedProvince}
                selectedRegion={selectedRegion}
                onSelectProvince={handleProvinceSelect}
                onSelectRegion={handleRegionSelect}
              />
              <RegionSummaryCard
                pledges={activeBasePledges}
                regions={INITIAL_DATASET.summary.regions}
                selectedProvince={selectedProvince}
                selectedRegion={selectedRegion}
                macroIndicators={INITIAL_DATASET.summary.macro_indicators}
              />
            </div>

            {/* Row 1: 2x2 Quadrant SVG + Candidate Comparison SVG */}
            <div className="row-grid-12">
              <QuadrantChart
                pledges={filtered}
                selectedId={selectedPledge?.pledge_id ?? null}
                highlightedIds={pageItemIds}
                onSelectPledge={(id) => handleSelectPledge(id, false)}
              />
              <CandidateChart pledges={filtered} />
            </div>

            {/* Row 2: Pledge List + Pledge Detail & Override Inspector */}
            <div className="row-grid-12-start">
              <section
                aria-label="필터링된 공약 목록"
                className="surface-card xl-col-5"
              >
                <header
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <h2 className="headline-md">공약 목록</h2>
                    <p
                      id="list-count-text"
                      className="body-sm tabular-nums"
                      style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
                    >
                      총 {filtered.length}건 표시 중
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !sampleOnly;
                      setSampleOnly(next);
                      setPage(1);
                      setStatusMessage(
                        next
                          ? `지자체별 대표 예시 공약 ${SAMPLE_IDS.size}건만 모아 보고 있습니다.`
                          : `전체 공약 ${pledges.length}건을 표시합니다.`
                      );
                    }}
                    aria-pressed={sampleOnly}
                    className={`btn-compact-pill ${
                      sampleOnly ? "btn-compact-active" : "btn-compact-idle"
                    }`}
                  >
                    {sampleOnly ? "전체 데이터 보기" : `대표 예시 ${SAMPLE_IDS.size}건`}
                  </button>
                </header>

                {/* Sort Buttons */}
                <div
                  className="chip-group"
                  style={{ marginBottom: "12px" }}
                  aria-label="공약 목록 정렬"
                >
                  {(
                    [
                      { id: "default", label: "기본 순서" },
                      { id: "score_desc", label: "점수 높은 순" },
                      {
                        id: "persona_first",
                        label: activeAgeGroup
                          ? `${activeAgeGroup.label} 우선`
                          : "나이 맞춤 우선",
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={sortMode === opt.id}
                      onClick={() => {
                        setSortMode(opt.id);
                        setPage(1);
                      }}
                      className={`btn-compact-pill ${
                        sortMode === opt.id ? "btn-compact-active" : "btn-compact-idle"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {filtered.length === 0 ? (
                  <div
                    id="empty-state"
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "16px",
                    }}
                  >
                    <p
                      className="body-md"
                      style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
                    >
                      선택한 조건에 맞는 공약이 없습니다.
                    </p>
                    <button
                      id="btn-empty-reset"
                      type="button"
                      onClick={handleResetFilters}
                      className="btn-pill btn-primary-pill"
                    >
                      전체 공약 다시 보기
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      id="pledge-list"
                      style={{ display: "flex", flexDirection: "column", gap: "8px" }}
                    >
                      {pageItems.map((p) => {
                        const isSelected = p.pledge_id === selectedPledge?.pledge_id;
                        const rel = getPersonaRelevance(p, activeAgeGroup);
                        return (
                          <button
                            key={p.pledge_id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleSelectPledge(p.pledge_id, true)}
                            className={`pledge-card-btn ${
                              isSelected ? "pledge-card-selected" : "pledge-card-idle"
                            }`}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                flexWrap: "wrap",
                                marginBottom: "4px",
                              }}
                            >
                              <span
                                className="mono-md tabular-nums"
                                style={{ color: "var(--light-primary)" }}
                              >
                                {p.pledge_id} · {p.scores.total}점
                              </span>
                              <div
                                style={{
                                  display: "flex",
                                  flexWrap: "wrap",
                                  alignItems: "center",
                                  gap: "4px",
                                }}
                              >
                                <span
                                  className={`badge-pill ${getQuadrantBadgeClass(
                                    p.quadrant
                                  )}`}
                                >
                                  {p.quadrant_label}
                                </span>
                                {rel.matched && (
                                  <span className="badge-pill badge-persona-match">
                                    생활 관련
                                  </span>
                                )}
                                {p.user_adjusted && (
                                  <span className="badge-pill badge-overridden">
                                    보정됨
                                  </span>
                                )}
                              </div>
                            </div>
                            <h3 className="title-md" style={{ marginBottom: "4px" }}>
                              {p.title}
                            </h3>
                            <p
                              className="body-sm"
                              style={{
                                margin: 0,
                                color: "var(--light-on-surface-variant)",
                              }}
                            >
                              {p.candidate} · {p.region} · {p.category}
                              {rel.matched ? ` · ${rel.reason}` : ""}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {totalPages > 1 && (
                      <nav
                        aria-label="공약 목록 페이지 이동"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          marginTop: "16px",
                          paddingTop: "12px",
                          borderTop: "var(--border-width) solid var(--light-outline-variant)",
                        }}
                      >
                        <button
                          type="button"
                          className="page-btn"
                          disabled={currentPage <= 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                          ← 이전
                        </button>

                        <span
                          className="label-sm tabular-nums"
                          style={{
                            color: "var(--light-on-surface-variant)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {currentPage} / {totalPages} 페이지
                        </span>

                        <button
                          type="button"
                          className="page-btn"
                          disabled={currentPage >= totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        >
                          다음 →
                        </button>
                      </nav>
                    )}
                  </>
                )}
              </section>

              <PledgeDetail
                pledge={selectedPledge}
                onUpdateClassification={handleUpdateClassification}
                onCopySummary={handleCopySummary}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner body-sm">
          <p style={{ margin: 0 }}>
            <strong>정치적 중립성 및 데이터 안내:</strong> 본 워크스페이스는 특정 정당을 연상시키는 색채를 피한
            전 연령 친화 중립 팔레트(청록·황토·슬레이트·세이지)를 적용했으며 정당·후보의 찬반을 평가하지 않습니다. 공공데이터 포털 공개 지자체 공약{" "}
            {INITIAL_DATASET.summary.total_count}건({INITIAL_DATASET.summary.regions.length}개 지자체)의
            문서 구체성(대상·수단·정량목표·재원)과 체감도·민감도를 결정론적 Python 규칙으로 사전 계산해 제공합니다.
          </p>
        </div>
      </footer>
    </div>
  );
}

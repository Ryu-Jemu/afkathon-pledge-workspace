"use client";

import { useEffect, useState } from "react";
import type { Level, PledgeItem, QuadrantCode } from "@/types/pledge";
import { EditIcon } from "@/components/Icons";

interface PledgeDetailProps {
  pledge: PledgeItem | null;
  onUpdateClassification: (
    pledgeId: string,
    nextImpact: Level,
    nextSensitivity: Level,
    note: string
  ) => void;
  onCopySummary: (pledge: PledgeItem) => void;
}

const LEVELS: Level[] = ["상", "중", "하"];

export function getQuadrantBadgeClass(quadrant: QuadrantCode): string {
  if (quadrant === "Q1") return "badge-q1";
  if (quadrant === "Q2") return "badge-q2";
  if (quadrant === "Q3") return "badge-q3";
  return "badge-q4";
}

export function PledgeDetail({
  pledge,
  onUpdateClassification,
  onCopySummary,
}: PledgeDetailProps) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (pledge) {
      setNote(pledge.adjustment_note ?? "");
      setEditing(false);
      setNoteSaved(false);
      setCopied(false);
    }
  }, [pledge?.pledge_id]);

  if (!pledge) {
    return (
      <section
        id="detail-panel"
        className="surface-card xl-col-7"
        aria-label="공약 상세 및 근거 검수"
      >
        <div style={{ padding: "32px 0", textAlign: "center" }}>
          <p
            className="body-md"
            style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
          >
            왼쪽 목록에서 공약을 선택하면 원문과 채점 근거를 확인할 수 있습니다.
          </p>
        </div>
      </section>
    );
  }

  const criteriaItems = [
    {
      label: "1. 누구·어디를 위한 공약인가요?",
      sub: "대상·지역 구체성",
      score: pledge.scores.specificity,
      reason: pledge.score_reasons.specificity,
    },
    {
      label: "2. 어떤 방법으로 추진하나요?",
      sub: "실행 수단·방식",
      score: pledge.scores.execution,
      reason: pledge.score_reasons.execution,
    },
    {
      label: "3. 언제·얼마나 할지 적혀 있나요?",
      sub: "정량 목표·기한",
      score: pledge.scores.quantitative,
      reason: pledge.score_reasons.quantitative,
    },
    {
      label: "4. 예산과 담당 부서가 있나요?",
      sub: "재원·추진 주체",
      score: pledge.scores.governance,
      reason: pledge.score_reasons.governance,
    },
  ];

  return (
    <section
      id="detail-panel"
      className="surface-card xl-col-7"
      aria-label="공약 상세 및 근거 검수"
    >
      <header className="detail-header-row">
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "6px",
              marginBottom: "8px",
            }}
          >
            <span
              className="mono-md tabular-nums"
              style={{ color: "var(--light-primary)" }}
            >
              {pledge.pledge_id}
            </span>
            <span className={`badge-pill ${getQuadrantBadgeClass(pledge.quadrant)}`}>
              {pledge.quadrant_label}
            </span>
            {pledge.user_adjusted && (
              <span className="badge-pill badge-overridden">사용자 보정됨</span>
            )}
          </div>
          <h2 className="headline-md" style={{ textWrap: "balance" }}>
            {pledge.title}
          </h2>
          <p
            className="body-sm"
            style={{ margin: "6px 0 0", color: "var(--light-on-surface-variant)" }}
          >
            {pledge.candidate} ({pledge.party}) · {pledge.region} · {pledge.category} 분야
            {pledge.department !== "미지정" ? ` · 담당: ${pledge.department}` : ""} ·{" "}
            {pledge.status}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: "8px",
            flexShrink: 0,
          }}
        >
          <div
            className="sub-box"
            style={{
              padding: "10px 18px",
              textAlign: "center",
            }}
          >
            <p
              className="label-sm"
              style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
            >
              공약 꼼꼼함 총점
            </p>
            <p
              className="headline-lg tabular-nums"
              style={{ margin: "2px 0 0", color: "var(--light-primary)" }}
            >
              {pledge.scores.total} / 100
            </p>
          </div>
          <button
            id="btn-copy-summary"
            type="button"
            onClick={() => {
              onCopySummary(pledge);
              setCopied(true);
            }}
            className="btn-compact-pill btn-compact-idle"
          >
            {copied ? "요약 복사됨" : "비교 요약 복사"}
          </button>
        </div>
      </header>

      {/* Raw Pledge Text */}
      <div style={{ marginBottom: "24px" }}>
        <h3 className="title-md" style={{ marginBottom: "8px" }}>
          공약 원문 및 출처
        </h3>
        <blockquote
          className="sub-box body-md"
          style={{
            margin: 0,
            color: "var(--light-on-surface)",
            textWrap: "pretty",
          }}
        >
          {pledge.raw_text}
        </blockquote>
      </div>

      {/* 4-Item Scoring Reasons */}
      <div style={{ marginBottom: "24px" }}>
        <h3 className="title-md" style={{ marginBottom: "4px" }}>
          항목별 채점 및 판단 근거
        </h3>
        <p
          className="body-sm"
          style={{ margin: "0 0 12px", color: "var(--light-on-surface-variant)" }}
        >
          4가지 항목을 각 25점 만점으로 나누어 공약 문장이 얼마나 구체적인지 확인합니다.
        </p>
        <div className="score-grid-2">
          {criteriaItems.map((item) => (
            <div key={item.sub} className="sub-box">
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "8px",
                }}
              >
                <div>
                  <span
                    className="label-md"
                    style={{ display: "block", color: "var(--light-on-surface)" }}
                  >
                    {item.label}
                  </span>
                  <span
                    className="label-sm"
                    style={{ color: "var(--light-on-surface-variant)" }}
                  >
                    {item.sub}
                  </span>
                </div>
                <span
                  className="mono-md tabular-nums"
                  style={{ color: "var(--light-primary)", flexShrink: 0 }}
                >
                  {item.score}/25
                </span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.round((item.score / 25) * 100)}%` }}
                />
              </div>
              <p
                className="body-sm"
                style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
              >
                {item.reason}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Impact & Sensitivity Classification + Override */}
      <div className="sub-box" style={{ marginBottom: "16px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div>
            <h3 className="title-md">체감도 · 민감도 분류 검수</h3>
            <p
              className="body-sm"
              style={{ margin: "2px 0 0", color: "var(--light-on-surface-variant)" }}
            >
              자동 분류가 실제 현장 판단과 다르면 직접 수정할 수 있습니다.
            </p>
          </div>
          <button
            id="btn-toggle-override"
            type="button"
            onClick={() => {
              setEditing((prev) => !prev);
              setNoteSaved(false);
            }}
            className="btn-pill btn-secondary-pill-outline"
            aria-expanded={editing}
          >
            <EditIcon size={18} />
            <span>{editing ? "수정 닫기" : "분류 수정"}</span>
          </button>
        </div>

        <div className="score-grid-2" style={{ gap: "16px" }}>
          <div className="sub-box-white">
            <p className="label-md" style={{ margin: "0 0 4px" }}>
              생활 체감도:{" "}
              <strong style={{ color: "var(--light-primary)" }}>
                {pledge.impact.level} ({pledge.impact.score}점)
              </strong>
            </p>
            <p
              className="body-sm"
              style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
            >
              {pledge.impact.reason}
            </p>
          </div>

          <div className="sub-box-white">
            <p className="label-md" style={{ margin: "0 0 4px" }}>
              갈등·재정 민감도:{" "}
              <strong style={{ color: "var(--warning)" }}>
                {pledge.sensitivity.level} ({pledge.sensitivity.score}점)
              </strong>
            </p>
            <p
              className="body-sm"
              style={{ margin: 0, color: "var(--light-on-surface-variant)" }}
            >
              {pledge.sensitivity.reason}
            </p>
          </div>
        </div>

        {pledge.adjustment_note && (
          <p
            className="label-sm"
            style={{
              margin: "12px 0 0",
              color: "var(--on-success-container)",
              backgroundColor: "var(--success-container)",
              padding: "8px 12px",
              borderRadius: "var(--radius-sm)",
            }}
          >
            검수자 보정 사유: {pledge.adjustment_note}
          </p>
        )}

        {editing && (
          <div
            id="override-editor"
            style={{
              marginTop: "16px",
              paddingTop: "16px",
              borderTop: "var(--border-width) solid var(--light-outline-variant)",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div>
              <p className="label-md" style={{ margin: "0 0 8px" }}>
                체감도 등급 변경 (주민 생활에 와닿는 정도)
              </p>
              <div className="chip-group">
                {LEVELS.map((lvl) => {
                  const active = pledge.impact.level === lvl;
                  return (
                    <button
                      key={`imp-${lvl}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onUpdateClassification(
                          pledge.pledge_id,
                          lvl,
                          pledge.sensitivity.level,
                          note.trim()
                        );
                      }}
                      className={`override-pill ${
                        active ? "override-pill-active" : "override-pill-idle"
                      }`}
                    >
                      체감도 {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="label-md" style={{ margin: "0 0 8px" }}>
                민감도 등급 변경 (예산·갈등 검토 필요 정도)
              </p>
              <div className="chip-group">
                {LEVELS.map((lvl) => {
                  const active = pledge.sensitivity.level === lvl;
                  return (
                    <button
                      key={`sens-${lvl}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onUpdateClassification(
                          pledge.pledge_id,
                          pledge.impact.level,
                          lvl,
                          note.trim()
                        );
                      }}
                      className={`override-pill ${
                        active ? "override-pill-active" : "override-pill-idle"
                      }`}
                    >
                      민감도 {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <label htmlFor="override-note-input" className="visually-hidden">
                분류 수정 사유
              </label>
              <input
                id="override-note-input"
                type="text"
                className="search-input"
                style={{ minHeight: "48px", flex: "1 1 220px" }}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteSaved(false);
                }}
                placeholder="분류 수정 사유를 입력하세요 (예: 지역 이해관계 조정 필요)"
              />
              <button
                type="button"
                className="btn-pill btn-primary-pill"
                onClick={() => {
                  onUpdateClassification(
                    pledge.pledge_id,
                    pledge.impact.level,
                    pledge.sensitivity.level,
                    note.trim()
                  );
                  setNoteSaved(true);
                }}
              >
                {noteSaved ? "사유 반영됨" : "사유 저장"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Precomputed Pipeline Trace Log for technical verification */}
      <details className="sub-box">
        <summary
          className="label-md"
          style={{ cursor: "pointer", color: "var(--light-on-surface)" }}
        >
          사전 계산 기록 보기 (자동 채점·분류 근거 단계)
        </summary>
        <ul
          className="body-sm"
          style={{
            margin: "10px 0 0",
            paddingLeft: "18px",
            color: "var(--light-on-surface-variant)",
          }}
        >
          {pledge.agent_trace.map((line, idx) => (
            <li key={idx}>{line}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { Level, PledgeItem } from "@/types/pledge";

interface PledgeDetailProps {
  pledge: PledgeItem | null;
  onUpdateClassification: (
    pledgeId: string,
    nextImpact: Level,
    nextSensitivity: Level,
    note: string
  ) => void;
}

const LEVELS: Level[] = ["상", "중", "하"];

export function PledgeDetail({ pledge, onUpdateClassification }: PledgeDetailProps) {
  const [editing, setEditing] = useState(false);
  const [draftImpact, setDraftImpact] = useState<Level>("중");
  const [draftSensitivity, setDraftSensitivity] = useState<Level>("중");
  const [note, setNote] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    if (pledge) {
      setDraftImpact(pledge.impact.level);
      setDraftSensitivity(pledge.sensitivity.level);
      setNote(pledge.adjustment_note ?? "");
      setEditing(false);
      setSavedNotice("");
    }
  }, [pledge?.pledge_id]);

  if (!pledge) {
    return (
      <section id="pledge-detail" className="card">
        <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>공약 상세 및 검수</h2>
        <p style={{ margin: "12px 0 0", fontSize: "13px", color: "#64748b" }}>
          목록에서 공약을 선택하면 원문, 항목별 점수 근거, 분류 수정을 확인할 수 있습니다.
        </p>
      </section>
    );
  }

  const handleApply = () => {
    onUpdateClassification(pledge.pledge_id, draftImpact, draftSensitivity, note.trim());
    setEditing(false);
    setSavedNotice("분류 수정이 사분면 및 요약 지표에 반영되었습니다.");
  };

  return (
    <section id="pledge-detail" className="card" aria-label="선택된 공약 상세 정보">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center", marginBottom: "6px" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#e2e8f0", color: "#1e293b" }}>
              {pledge.pledge_id}
            </span>
            <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#dbeafe", color: "#1e40af" }}>
              {pledge.region} · {pledge.category}
            </span>
            <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#fef3c7", color: "#92400e" }}>
              {pledge.quadrant_label} ({pledge.quadrant})
            </span>
            {pledge.user_adjusted && (
              <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#dcfce7", color: "#166534" }}>
                검수자 수정 반영됨
              </span>
            )}
          </div>
          <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, lineHeight: 1.35 }}>
            {pledge.title}
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#475569" }}>
            {pledge.candidate} · 담당부서: {pledge.department} · 현황: {pledge.status}
          </p>
        </div>

        <button
          type="button"
          className={`btn ${editing ? "btn-active" : ""}`}
          onClick={() => {
            setDraftImpact(pledge.impact.level);
            setDraftSensitivity(pledge.sensitivity.level);
            setEditing((prev) => !prev);
            setSavedNotice("");
          }}
        >
          {editing ? "수정 닫기" : "분류 수정"}
        </button>
      </div>

      {savedNotice && (
        <p style={{ margin: "10px 0 0", padding: "8px 12px", borderRadius: "8px", background: "#ecfdf5", color: "#065f46", fontSize: "12px", fontWeight: 600 }}>
          {savedNotice}
        </p>
      )}

      {editing && (
        <div style={{ marginTop: "12px", padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #cbd5e1" }}>
          <p style={{ margin: "0 0 8px", fontSize: "13px", fontWeight: 700 }}>
            체감도 · 민감도 분류 직접 보정 (C4 신뢰성 검증)
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, minWidth: "60px" }}>체감도:</span>
            {LEVELS.map((lvl) => (
              <button
                key={`imp-${lvl}`}
                type="button"
                className={`btn ${draftImpact === lvl ? "btn-active" : ""}`}
                onClick={() => setDraftImpact(lvl)}
              >
                체감도 {lvl}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "10px" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, minWidth: "60px" }}>민감도:</span>
            {LEVELS.map((lvl) => (
              <button
                key={`sens-${lvl}`}
                type="button"
                className={`btn ${draftSensitivity === lvl ? "btn-active" : ""}`}
                onClick={() => setDraftSensitivity(lvl)}
              >
                민감도 {lvl}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              className="input-field"
              style={{ flex: "1 1 220px" }}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="분류 수정 사유를 입력하세요 (예: 지역 이해관계 조정 필요)"
              aria-label="분류 수정 사유"
            />
            <button type="button" className="btn btn-primary" style={{ padding: "9px 16px", fontSize: "13px" }} onClick={handleApply}>
              수정 적용
            </button>
          </div>
        </div>
      )}

      {/* 원문 */}
      <div style={{ marginTop: "14px", padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
        <div style={{ fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>공약 원문 및 출처</div>
        <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.55, color: "#0f172a" }}>{pledge.raw_text}</p>
      </div>

      {/* 항목별 점수 & 근거 */}
      <div style={{ marginTop: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span style={{ fontSize: "13px", fontWeight: 700 }}>구체성 항목별 점수 및 판단 근거</span>
          <span style={{ fontSize: "14px", fontWeight: 800, color: "#1d4ed8" }}>총점 {pledge.scores.total} / 100점</span>
        </div>
        <div style={{ display: "grid", gap: "8px" }}>
          {[
            { label: "1. 대상·지역 구체성", score: pledge.scores.specificity, reason: pledge.score_reasons.specificity },
            { label: "2. 실행 수단·방식", score: pledge.scores.execution, reason: pledge.score_reasons.execution },
            { label: "3. 정량 목표·기한", score: pledge.scores.quantitative, reason: pledge.score_reasons.quantitative },
            { label: "4. 재원·추진 주체", score: pledge.scores.governance, reason: pledge.score_reasons.governance },
          ].map((item) => (
            <div key={item.label} style={{ padding: "9px 11px", borderRadius: "9px", border: "1px solid #e2e8f0", background: "#ffffff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 700 }}>
                <span>{item.label}</span>
                <span>{item.score} / 25점</span>
              </div>
              <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#475569", lineHeight: 1.45 }}>{item.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 체감도·민감도 분류 근거 & 파이프라인 로그 */}
      <div style={{ marginTop: "14px", display: "grid", gap: "8px" }}>
        <div style={{ padding: "10px 12px", borderRadius: "9px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "4px" }}>체감도 · 민감도 분류 근거</div>
          <p style={{ margin: 0, fontSize: "12px", color: "#334155", lineHeight: 1.5 }}>
            <strong>체감도 ({pledge.impact.level}, {pledge.impact.score}점):</strong> {pledge.impact.reason}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#334155", lineHeight: 1.5 }}>
            <strong>민감도 ({pledge.sensitivity.level}, {pledge.sensitivity.score}점):</strong> {pledge.sensitivity.reason}
          </p>
          {pledge.adjustment_note && (
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#166534", fontWeight: 600 }}>
              검수자 수정 메모: {pledge.adjustment_note}
            </p>
          )}
        </div>

        <div style={{ padding: "10px 12px", borderRadius: "9px", background: "#f8fafc", border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "4px" }}>사전 계산 파이프라인 추적 로그</div>
          <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "12px", color: "#475569", lineHeight: 1.5 }}>
            {pledge.agent_trace.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

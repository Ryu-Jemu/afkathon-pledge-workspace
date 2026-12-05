"""Classify pledges into Impact (체감도) x Sensitivity (민감도) 2x2 quadrants."""

from __future__ import annotations

from typing import Any

HIGH_IMPACT_CATEGORIES = {"교통·도로", "복지·돌봄", "주거·도시", "도시·주거", "환경·안전"}
DIRECT_BENEFIT_KEYWORDS = (
    "버스", "지하철", "배차", "주차장", "택시", "돌봄", "어린이집", "유치원", "경로당",
    "수당", "바우처", "접종", "무료", "주거", "임대", "방음", "CCTV", "안심", "가스",
    "스포츠", "공원", "소상공인", "일자리", "취업", "산후", "난임", "예체능", "분진",
)
INDIRECT_IMPACT_KEYWORDS = (
    "행정지원체계", "투자유치", "국산화", "원·부자재", "공간정보", "GIS", "재단",
    "전면 재점검", "발전계획", "반환공여지", "첨단산업", "지식산업",
)

HIGH_SENSITIVITY_KEYWORDS = (
    "철도", "지하철", "호선", "GTX", "연장", "대교", "도로", "재개발", "재건축",
    "소각장", "저지", "군부대", "이전", "신설", "건립", "조성", "개발", "전면",
    "재검토", "준공영제", "수당", "보증", "융자", "국산화", "스타월드", "복합단지",
    "방음터널", "지중화", "요양시설", "증축", "환승센터", "임대", "분양전환",
)
MOD_SENSITIVITY_KEYWORDS = (
    "확충", "확대", "설치", "개선", "개보수", "추진", "지원", "도입", "구축", "개편",
)

QUADRANT_META = {
    "Q1": {
        "code": "Q1",
        "label": "집중 검토형",
        "description": "체감도 상 · 민감도 상 — 주민 생활 파급과 재정·이해충돌 쟁점이 모두 높아 최우선 검토가 필요한 공약",
    },
    "Q2": {
        "code": "Q2",
        "label": "생활 밀착형",
        "description": "체감도 상 · 민감도 중·하 — 이해충돌이 적고 일상 체감 효과가 커 신속한 실무 반영에 적합한 공약",
    },
    "Q3": {
        "code": "Q3",
        "label": "구조 쟁점형",
        "description": "체감도 중·하 · 민감도 상 — 일상 체감은 간접적이나 대규모 예산·규제·제도 조정이 수반되어 장기 리스크 점검이 필요한 공약",
    },
    "Q4": {
        "code": "Q4",
        "label": "기반 보완형",
        "description": "체감도 중·하 · 민감도 중·하 — 중장기 행정·기반 정비 성격으로 보조 참고 분류에 적합한 공약",
    },
}


def _matched(text: str, keywords: tuple[str, ...]) -> list[str]:
    return [kw for kw in keywords if kw in text]


def _clamp(val: int, lo: int = 10, hi: int = 95) -> int:
    return max(lo, min(hi, val))


def classify_pledge(pledge: dict[str, Any], score_info: dict[str, Any]) -> dict[str, Any]:
    """Assign impact (체감도), sensitivity (민감도), 2x2 quadrant, and rationale texts."""
    title = pledge["title"]
    category = pledge["category"]
    dept = pledge["department"]
    detail_text = pledge.get("detail_text", "")
    eval_text = f"{title} {detail_text}"

    # --- Impact (체감도: 0~100 -> 상 >= 60, 중 35~59, 하 < 35) ---
    direct_hits = _matched(eval_text, DIRECT_BENEFIT_KEYWORDS)
    indirect_hits = _matched(eval_text, INDIRECT_IMPACT_KEYWORDS)
    impact_score = 32
    if category in HIGH_IMPACT_CATEGORIES:
        impact_score += 22
    elif category in {"문화·체육·관광", "경제·일자리"}:
        impact_score += 14
    else:
        impact_score += 6

    impact_score += min(32, len(direct_hits) * 14)
    impact_score -= min(18, len(indirect_hits) * 10)
    # Deterministic spread using structural specificity score
    impact_score += round((score_info["scores"]["specificity"] - 12) * 0.6)
    impact_score = _clamp(impact_score)

    if impact_score >= 60:
        impact_level = "상"
    elif impact_score >= 38:
        impact_level = "중"
    else:
        impact_level = "하"

    if direct_hits:
        impact_reason = (
            f"분야({category}) 및 직접 수혜 키워드({', '.join(direct_hits[:3])})가 확인되어 "
            f"체감도 '{impact_level}'({impact_score}점)로 판정."
        )
    elif indirect_hits:
        impact_reason = (
            f"간접 지원·기반 성격({', '.join(indirect_hits[:2])}) 중심으로 "
            f"체감도 '{impact_level}'({impact_score}점)로 판정."
        )
    else:
        impact_reason = f"분야({category}) 특성을 기준으로 체감도 '{impact_level}'({impact_score}점)로 판정."

    # --- Sensitivity (민감도: 0~100 -> 상 >= 60, 중 35~59, 하 < 35) ---
    high_sens = _matched(eval_text, HIGH_SENSITIVITY_KEYWORDS)
    mod_sens = _matched(eval_text, MOD_SENSITIVITY_KEYWORDS)
    sens_score = 26
    sens_score += min(45, len(high_sens) * 18)
    sens_score += min(18, len(mod_sens) * 7)
    if category in {"교통·도로", "도시·주거"}:
        sens_score += 12
    elif category == "환경·안전" and ("소각장" in title or "방음" in title):
        sens_score += 16
    sens_score += round((score_info["scores"]["governance"] - 14) * 0.5)
    sens_score = _clamp(sens_score)

    if sens_score >= 60:
        sens_level = "상"
    elif sens_score >= 38:
        sens_level = "중"
    else:
        sens_level = "하"

    if high_sens:
        sens_reason = (
            f"대규모 인프라·재정·이해조정 관련 표현({', '.join(high_sens[:3])})이 포함되어 "
            f"민감도 '{sens_level}'({sens_score}점)로 판정."
        )
    elif mod_sens:
        sens_reason = (
            f"일반 사업 집행 표현({', '.join(mod_sens[:2])}) 중심이며 갈등·규제 쟁점이 제한적이어서 "
            f"민감도 '{sens_level}'({sens_score}점)로 판정."
        )
    else:
        sens_reason = f"구조적 갈등·대규모 재정 쟁점 키워드가 적어 민감도 '{sens_level}'({sens_score}점)로 판정."

    # --- 2x2 Quadrant (상 vs 중·하 기준 교차) ---
    is_high_impact = impact_level == "상"
    is_high_sens = sens_level == "상"
    if is_high_impact and is_high_sens:
        q_code = "Q1"
    elif is_high_impact and not is_high_sens:
        q_code = "Q2"
    elif not is_high_impact and is_high_sens:
        q_code = "Q3"
    else:
        q_code = "Q4"

    q_meta = QUADRANT_META[q_code]
    agent_trace = [
        f"[1단계 문서 정규화] 출처 '{pledge['source_file']}' 행을 '{category}' 분야 · '{pledge['region']}' 권역 스키마로 매핑",
        f"[2단계 구체성 채점] 대상/수단/정량/주체 4항목 합계 {score_info['scores']['total']}/100점 산출",
        f"[3단계 유형 분류] 체감도 {impact_level}({impact_score}) × 민감도 {sens_level}({sens_score}) → '{q_meta['label']}'({q_code}) 배정",
    ]

    return {
        "impact": {
            "level": impact_level,
            "score": impact_score,
            "reason": impact_reason,
        },
        "sensitivity": {
            "level": sens_level,
            "score": sens_score,
            "reason": sens_reason,
        },
        "quadrant": q_code,
        "quadrant_label": q_meta["label"],
        "quadrant_description": q_meta["description"],
        "agent_trace": agent_trace,
    }

"""Rule-based neutral pledge specificity scoring (4 criteria, 25 pts each = 100 pts)."""

from __future__ import annotations

import re
from typing import Any

TARGET_KEYWORDS = (
    "청년", "어르신", "노인", "아동", "어린이", "영유아", "청소년", "학생", "신혼",
    "다자녀", "다문화", "장애인", "여성", "경력단절", "소상공인", "중소기업", "기업",
    "주민", "시민", "군민", "구민", "근로자", "은퇴자", "위기가구", "보훈", "취약", "독거",
    "농업인", "농민", "임산부", "산모", "가정", "맞벌이", "학부모",
)

LOCATION_KEYWORDS = (
    "역", "지구", "산단", "단지", "노선", "도로", "사거리", "광장", "공원",
    "고속도로", "미사", "감북", "초이", "덕풍", "풍산", "강일", "위례", "수석",
    "하남", "남동", "소래", "계룡", "엄사", "골목", "원도심", "취약지역", "안심거리",
    "서초", "양재", "반포", "방배", "잠원", "우면", "내곡", "경부",
    "수원", "광교", "영통", "팔달", "권선", "장안", "양평", "용문", "옥천", "두물머리",
    "대구", "달성", "비슬", "현풍", "옥포", "화원", "유가", "구지", "다사", "신공항", "군공항",
)

EXECUTION_STRONG = (
    "건립", "설치", "구축", "조성", "신설", "증축", "개설", "개편", "지중화", "개보수",
    "확장", "도입", "지원", "융자", "바우처", "수당", "접종", "매칭", "설립", "준공영제",
    "플랫폼", "센터", "서비스", "조례", "지급", "공급", "유치", "완공", "연장", "이전",
    "복합개발", "입체화", "리모델링", "정비", "협약", "지정",
)

EXECUTION_GENERAL = ("추진", "확대", "강화", "활성화", "개선", "운영", "발굴", "검토", "계획", "육성", "저지", "최소화", "완화")

QUANT_PATTERN = re.compile(
    r"(\d+(?:\.\d+)?\s*(?:호선|대|개소|%|억|만|원|년|월|일|km|m|세|인|명|차|단계|개|건|회|종)?|단계별|조기|차질\s*없는|제로화|전면|무료)"
)

BUDGET_KEYWORDS = (
    "예산", "재원", "국비", "도비", "시비", "구비", "군비", "기금", "수당", "지원금",
    "바우처", "융자", "신용보증", "무료", "투자", "준공영제", "보상", "유치단", "재단",
    "민자", "민간제안", "국고", "KDI",
)


def _find_matches(text: str, keywords: tuple[str, ...]) -> list[str]:
    found: list[str] = []
    for kw in keywords:
        if kw in text and kw not in found:
            found.append(kw)
    return found


def score_pledge(pledge: dict[str, Any]) -> dict[str, Any]:
    """Compute neutral 100-point structure/specificity scores with transparent rationales."""
    title = pledge["title"]
    dept = pledge["department"]
    status = pledge["status"]
    raw_cat = pledge.get("raw_category", "")
    detail_text = pledge.get("detail_text", "")
    eval_text = f"{title} {detail_text} {raw_cat}"

    # 1. 대상·지역 구체성 (25점)
    targets = _find_matches(eval_text, TARGET_KEYWORDS)
    locations = _find_matches(eval_text, LOCATION_KEYWORDS)
    if targets and locations:
        s1 = 25
        r1 = f"수혜 대상({', '.join(targets[:3])})과 지역·공간({', '.join(locations[:3])})이 모두 명시됨 (25/25)."
    elif targets:
        s1 = 18
        r1 = f"수혜 대상({', '.join(targets[:3])})은 명시되었으나 세부 지역·공간 표기는 제한적임 (18/25)."
    elif locations:
        s1 = 16
        r1 = f"지역·공간({', '.join(locations[:3])})은 특정되었으나 수혜 대상 집단 표기가 일반적임 (16/25)."
    else:
        s1 = 8
        r1 = "원문 제목과 지표상 특정 수혜 대상이나 세부 위치 표기가 확인되지 않음 (8/25)."

    # 2. 실행 수단·방식 (25점)
    exec_text = f"{title} {detail_text}"
    strong_exec = _find_matches(exec_text, EXECUTION_STRONG)
    gen_exec = _find_matches(exec_text, EXECUTION_GENERAL)
    if len(strong_exec) >= 2:
        s2 = 25
        r2 = f"구체적 이행 수단({', '.join(strong_exec[:3])})이 복수로 제시됨 (25/25)."
    elif len(strong_exec) == 1:
        s2 = 20
        r2 = f"실행 수단({strong_exec[0]})이 확인되나 세부 전달 절차는 추가 자료 필요 (20/25)."
    elif gen_exec:
        s2 = 12
        r2 = f"방향성 표현({', '.join(gen_exec[:2])}) 중심이며 구체적 수단 명시가 부족함 (12/25)."
    else:
        s2 = 6
        r2 = "이행 수단·방식을 나타내는 구체적 동사/수단어가 부족함 (6/25)."

    # 3. 정량 목표·기한 (25점)
    quant_matches = [m.group(0).strip() for m in QUANT_PATTERN.finditer(exec_text)]
    has_rate = "%" in status or "완료" in status or "이행 후" in status
    if quant_matches and has_rate:
        s3 = 25
        r3 = f"문안 내 정량·목표 표현({', '.join(quant_matches[:2])})과 추진상태({status})가 확인됨 (25/25)."
    elif quant_matches:
        s3 = 20
        r3 = f"문안 내 수치·목표연도·범위 표현({', '.join(quant_matches[:2])})이 포함됨 (20/25)."
    elif has_rate:
        s3 = 14
        r3 = f"추진상태({status})로 이행 단계는 추적 가능하나 문안 내 목표 수치·기한이 없음 (14/25)."
    else:
        s3 = 7
        r3 = "문안 내 수치 목표·완료 기한 표기가 확인되지 않음 (7/25)."

    # 4. 재원·추진 주체 (25점)
    budget_hits = _find_matches(eval_text, BUDGET_KEYWORDS)
    has_dept = bool(dept and dept != "미지정")
    if has_dept and budget_hits:
        s4 = 25
        r4 = f"담당 주체({dept})와 재정·제도 키워드({', '.join(budget_hits[:2])})가 함께 확인됨 (25/25)."
    elif has_dept:
        s4 = 16
        r4 = f"담당 부서({dept})는 명시되었으나 재원 조달 규모·방식 문구는 없음 (16/25)."
    elif budget_hits:
        s4 = 14
        r4 = f"재정 수단({', '.join(budget_hits[:2])}) 언급은 있으나 전담 부서가 미기재됨 (14/25)."
    else:
        s4 = 6
        r4 = "담당 부서 및 재원 조달 근거가 원문에서 확인되지 않음 (6/25)."

    total = s1 + s2 + s3 + s4
    return {
        "scores": {
            "specificity": s1,
            "execution": s2,
            "quantitative": s3,
            "governance": s4,
            "total": total,
        },
        "score_reasons": {
            "specificity": r1,
            "execution": r2,
            "quantitative": r3,
            "governance": r4,
        },
    }

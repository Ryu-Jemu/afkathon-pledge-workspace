"""Load and normalize municipal pledge CSV/XLSX files into a unified schema."""

from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Any

REGION_FILE_META: list[tuple[str, dict[str, str]]] = [
    ("서초구", {"prefix": "SEOCHO", "candidate": "서울 서초구", "party": "서울특별시 서초구", "region": "서울 서초"}),
    ("수원시", {"prefix": "SUWON", "candidate": "경기 수원시", "party": "경기도 수원시", "region": "경기 수원"}),
    ("양평군", {"prefix": "YANGPYEONG", "candidate": "경기 양평군", "party": "경기도 양평군", "region": "경기 양평"}),
    ("하남시", {"prefix": "HANAM", "candidate": "경기 하남시", "party": "경기도 하남시", "region": "경기 하남"}),
    ("남동구", {"prefix": "NAMDONG", "candidate": "인천 남동구", "party": "인천광역시 남동구", "region": "인천 남동"}),
    ("계룡시", {"prefix": "GYERYONG", "candidate": "충남 계룡시", "party": "충청남도 계룡시", "region": "충남 계룡"}),
    ("달성군", {"prefix": "DALSEONG", "candidate": "대구 달성군", "party": "대구광역시 달성군", "region": "대구 달성"}),
    ("대구광역시", {"prefix": "DAEGU", "candidate": "대구광역시", "party": "대구광역시", "region": "대구 본청"}),
]

CATEGORY_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("교통·도로", ("교통", "도로", "호선", "지하철", "트램", "버스", "주차장", "주차", "역", "환승", "교량", "대교", "택시", "GTX", "철도", "신공항", "공항", "간선도로", "IC")),
    ("도시·주거", ("도시재생", "도시개발", "도시계획", "신도시", "원도심", "주택", "건축", "재개발", "재건축", "임대", "주거", "지중화", "정비", "스마트시티", "공간정보", "단지", "청사")),
    ("복지·돌봄", ("복지", "보육", "돌봄", "노인", "어르신", "아동", "장애인", "여성", "가족", "다문화", "다자녀", "유치원", "어린이집", "경로당", "산후", "요양", "보훈", "수당", "출산", "의료", "건강", "보건", "청년")),
    ("경제·일자리", ("경제", "일자리", "기업", "소상공인", "산업", "창업", "취업", "고용", "투자", "바이오", "소부장", "국산화", "농림", "농업", "은퇴자", "상권", "시장", "로봇", "미래산업", "ABB")),
    ("문화·체육·관광", ("문화", "체육", "관광", "스포츠", "공원", "정원", "축제", "생활관", "골프", "게이트볼", "힐링", "숲", "예체능", "스타월드", "도서관", "박물관", "미술관")),
    ("환경·안전", ("환경", "안전", "CCTV", "소각장", "분진", "방음", "안심", "가스", "기후", "재난", "탄소", "하천", "녹지", "수질", "미세먼지", "대기")),
    ("교육·행정", ("교육", "평생", "자치", "행정", "기획", "회계", "민원", "이통장", "민군", "학교", "인재", "소통", "규제")),
]


def read_csv_rows(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    """Read CSV rows trying common Korean encodings (UTF-8-SIG, UTF-8, CP949, EUC-KR)."""
    last_error: Exception | None = None
    for encoding in ("utf-8-sig", "utf-8", "cp949", "euc-kr"):
        try:
            with path.open("r", encoding=encoding, newline="") as fp:
                reader = csv.DictReader(fp)
                headers = [(h or "").strip() for h in (reader.fieldnames or []) if h is not None]
                rows: list[dict[str, str]] = []
                for row in reader:
                    cleaned = {
                        (k or "").strip(): (v or "").strip()
                        for k, v in row.items()
                        if k is not None
                    }
                    if any(cleaned.values()):
                        rows.append(cleaned)
                return headers, rows
        except UnicodeDecodeError as exc:
            last_error = exc
    raise ValueError(f"CSV 인코딩을 해석할 수 없습니다: {path.name} ({last_error})")


def read_xlsx_rows(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    """Read first worksheet rows from an Excel (.xlsx) file when openpyxl is available."""
    try:
        import openpyxl  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            ".xlsx 파일 로드를 위해 openpyxl 패키지가 필요합니다. CSV 파일을 사용하거나 openpyxl을 설치해 주세요."
        ) from exc

    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.active
    rows_iter = ws.iter_rows(values_only=True)
    headers = [str(h).strip() if h is not None else "" for h in next(rows_iter)]
    result: list[dict[str, str]] = []
    for raw in rows_iter:
        item = {
            headers[idx]: (str(val).strip() if val is not None else "")
            for idx, val in enumerate(raw)
            if idx < len(headers) and headers[idx]
        }
        if any(item.values()):
            result.append(item)
    return [h for h in headers if h], result


def is_macro_indicator_table(filename: str, headers: list[str]) -> bool:
    """Detect aggregate indicator tables (not individual pledges), e.g., 대구광역시_민선7기 공약지표."""
    if "공약지표" in filename:
        return True
    header_set = set(headers)
    return {"대분류", "중분류", "소분류"}.issubset(header_set)


def infer_category(title: str, department: str, raw_category: str = "") -> str:
    """Normalize policy category across heterogeneous municipal datasets."""
    combined = f"{title} {raw_category} {department}"
    for category, keywords in CATEGORY_RULES:
        if any(kw.lower() in combined.lower() for kw in keywords):
            return category
    return "교육·행정"


def _detect_source_meta(filename: str) -> dict[str, str]:
    for key, meta in REGION_FILE_META:
        if key in filename:
            return meta
    stem = Path(filename).stem
    return {
        "prefix": "CUSTOM",
        "candidate": stem,
        "party": stem,
        "region": "기타 지역",
    }


def _extract_date_from_filename(filename: str) -> str:
    match = re.search(r"(\d{4})(\d{2})(\d{2})", filename)
    if match:
        return f"{match.group(1)}-{match.group(2)}-{match.group(3)}"
    return "기준일 미기재"


def normalize_row(row: dict[str, str], idx: int, source_file: str) -> dict[str, Any]:
    """Normalize one raw row into the canonical pledge schema."""
    meta = _detect_source_meta(source_file)

    main_title = (
        row.get("title")
        or row.get("공약사업명")
        or row.get("공약 사업명")
        or row.get("공약과제명")
        or row.get("공약명")
        or row.get("사업명")
        or ""
    ).strip()
    main_title = " ".join(main_title.split())

    sub_title = (row.get("세부사업명") or "").strip()
    sub_title = " ".join(sub_title.split())

    if sub_title and sub_title != main_title:
        clean_main = re.sub(r"^\d+\.\s*", "", main_title)
        title = f"{clean_main} — {sub_title}"
    else:
        title = main_title

    department = (
        row.get("department")
        or row.get("관리부서명")
        or row.get("사업부서")
        or row.get("추진부서")
        or row.get("담당부서")
        or row.get("주관부서")
        or (f"{row['분과']}" if row.get("분과") else "")
        or "미지정"
    ).strip()

    raw_category = " ".join(
        part
        for part in (
            row.get("category", ""),
            row.get("분야명", ""),
            row.get("분야", ""),
            row.get("분과", ""),
            row.get("전략명", ""),
            row.get("전략", ""),
            row.get("목표", ""),
        )
        if part and part.strip()
    ).strip()

    category = infer_category(title, department, raw_category)

    progress_rate = (row.get("추진율") or "").strip()
    status = (
        row.get("진행상황명")
        or row.get("이행현황")
        or row.get("추진현황")
        or row.get("추진상황")
        or row.get("추진상태")
        or (f"추진율 {progress_rate}%" if progress_rate else "")
        or row.get("status")
        or "현황 미기재"
    ).strip()

    base_date = (row.get("데이터기준일자") or "").strip() or _extract_date_from_filename(source_file)
    target_year = (row.get("목표년도") or "").strip()

    raw_id = (
        row.get("pledge_id")
        or row.get("관리번호")
        or row.get("사업번호")
        or row.get("순번")
        or row.get("번호")
        or str(idx)
    ).strip()
    pledge_id = f"{meta['prefix']}-{idx:03d}"

    candidate = (row.get("candidate") or meta["candidate"]).strip()
    party = (row.get("party") or meta["party"]).strip()
    region = (row.get("region") or meta["region"]).strip()

    indicator = (row.get("추진 목표(확인지표)") or "").strip()
    division = (row.get("구분") or row.get("민선 구분") or "").strip()

    detail_parts: list[str] = []
    if main_title and sub_title and sub_title != main_title:
        detail_parts.append(f"상위 공약: {main_title}")
    if indicator:
        detail_parts.append(f"추진 목표·지표: {indicator}")
    if raw_category:
        detail_parts.append(f"원본 분류: {raw_category}")
    if target_year:
        detail_parts.append(f"목표년도: {target_year}년")
    if division:
        detail_parts.append(f"구분: {division}")

    detail_text = " / ".join(detail_parts)

    explicit_raw_text = (row.get("raw_text") or "").strip()
    if explicit_raw_text:
        raw_text = explicit_raw_text
    else:
        meta_tail = f"담당부서: {department}, 추진현황: {status}, 기준일자: {base_date}, 출처: {source_file}"
        if detail_text:
            raw_text = f"{title} ({detail_text} / {meta_tail})"
        else:
            raw_text = f"{title} ({meta_tail})"

    return {
        "pledge_id": pledge_id,
        "source_id": raw_id,
        "candidate": candidate,
        "party": party,
        "region": region,
        "category": category,
        "raw_category": raw_category,
        "detail_text": detail_text,
        "department": department,
        "status": status,
        "base_date": base_date,
        "title": title,
        "raw_text": raw_text,
        "source_file": source_file,
    }


def load_directory(raw_dir: Path) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
    """Load all CSV/XLSX files inside raw_dir and return normalized pledges, filenames, and macro indicators."""
    files = sorted(
        [p for p in raw_dir.iterdir() if p.is_file() and p.suffix.lower() in (".csv", ".xlsx")]
    )
    if not files:
        raise FileNotFoundError(f"입력 데이터 파일을 찾을 수 없습니다: {raw_dir}")

    pledges: list[dict[str, Any]] = []
    source_files: list[str] = []
    macro_indicators: list[dict[str, Any]] = []

    for file_path in files:
        source_files.append(file_path.name)
        headers, rows = (
            read_csv_rows(file_path)
            if file_path.suffix.lower() == ".csv"
            else read_xlsx_rows(file_path)
        )
        if is_macro_indicator_table(file_path.name, headers):
            for row in rows:
                macro_indicators.append({"source_file": file_path.name, **row})
            continue

        for idx, row in enumerate(rows, start=1):
            normalized = normalize_row(row, idx, file_path.name)
            if normalized["title"]:
                pledges.append(normalized)

    return pledges, source_files, macro_indicators

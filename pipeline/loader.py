"""Load and normalize municipal pledge CSV/XLSX files into a unified schema."""

from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

REGION_FILE_META = {
    "하남시": {
        "prefix": "HANAM",
        "candidate": "하남시 (민선8기)",
        "party": "경기도 하남시",
        "region": "경기 하남",
    },
    "남동구": {
        "prefix": "NAMDONG",
        "candidate": "인천 남동구 (민선8기)",
        "party": "인천광역시 남동구",
        "region": "인천 남동",
    },
    "계룡시": {
        "prefix": "GYERYONG",
        "candidate": "충남 계룡시 (민선8기)",
        "party": "충청남도 계룡시",
        "region": "충남 계룡",
    },
}

CATEGORY_RULES: list[tuple[str, tuple[str, ...]]] = [
    ("교통·도로", ("교통", "도로", "호선", "지하철", "버스", "주차장", "역", "환승", "교량", "대교", "택시", "GTX", "철도")),
    ("도시·주거", ("도시", "주택", "건축", "재개발", "재건축", "임대", "주거", "지중화", "정비", "신도시", "스마트시티", "공간정보", "단지")),
    ("복지·돌봄", ("복지", "보육", "돌봄", "노인", "어르신", "아동", "장애인", "여성", "가족", "다문화", "다자녀", "유치원", "어린이집", "경로당", "산후", "요양", "보훈", "수당")),
    ("경제·일자리", ("경제", "일자리", "기업", "소상공인", "산업", "창업", "취업", "고용", "투자", "바이오", "소부장", "국산화", "농림", "은퇴자")),
    ("문화·체육·관광", ("문화", "체육", "관광", "스포츠", "공원", "정원", "축제", "생활관", "골프", "게이트볼", "힐링", "숲", "예체능", "스타월드")),
    ("환경·안전", ("환경", "안전", "CCTV", "소각장", "분진", "방음", "안심", "가스", "기후", "재난")),
    ("교육·행정", ("교육", "평생", "자치", "행정", "기획", "회계", "민원", "이통장", "민군", "청사")),
]


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    """Read CSV rows trying common Korean encodings (UTF-8-SIG, UTF-8, CP949, EUC-KR)."""
    last_error: Exception | None = None
    for encoding in ("utf-8-sig", "utf-8", "cp949", "euc-kr"):
        try:
            with path.open("r", encoding=encoding, newline="") as fp:
                reader = csv.DictReader(fp)
                rows: list[dict[str, str]] = []
                for row in reader:
                    cleaned = {
                        (k or "").strip(): (v or "").strip()
                        for k, v in row.items()
                        if k is not None
                    }
                    if any(cleaned.values()):
                        rows.append(cleaned)
                return rows
        except UnicodeDecodeError as exc:
            last_error = exc
    raise ValueError(f"CSV 인코딩을 해석할 수 없습니다: {path.name} ({last_error})")


def read_xlsx_rows(path: Path) -> list[dict[str, str]]:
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
    return result


def infer_category(title: str, department: str, raw_category: str = "") -> str:
    """Normalize policy category across heterogeneous municipal datasets."""
    combined = f"{raw_category} {department} {title}"
    for category, keywords in CATEGORY_RULES:
        if any(kw.lower() in combined.lower() for kw in keywords):
            return category
    return "교육·행정"


def _detect_source_meta(filename: str) -> dict[str, str]:
    for key, meta in REGION_FILE_META.items():
        if key in filename:
            return meta
    stem = Path(filename).stem
    return {
        "prefix": "CUSTOM",
        "candidate": stem,
        "party": stem,
        "region": "기타 지역",
    }


def normalize_row(row: dict[str, str], idx: int, source_file: str) -> dict[str, Any]:
    """Normalize one raw row into the canonical pledge schema."""
    meta = _detect_source_meta(source_file)

    title = (
        row.get("title")
        or row.get("공약사업명")
        or row.get("공약과제명")
        or row.get("공약명")
        or ""
    ).strip()
    title = " ".join(title.split())

    department = (
        row.get("department")
        or row.get("관리부서명")
        or row.get("사업부서")
        or row.get("추진부서")
        or "미지정"
    ).strip()

    raw_category = (row.get("category") or row.get("분야명") or "").strip()
    category = infer_category(title, department, raw_category)

    status = (
        row.get("진행상황명")
        or row.get("추진상황")
        or (f"추진율 {row['추진율']}%" if row.get("추진율") else "")
        or row.get("status")
        or "현황 미기재"
    ).strip()

    base_date = (row.get("데이터기준일자") or "").strip()
    if not base_date:
        if "20260430" in source_file:
            base_date = "2026-04-30"
        elif "20251023" in source_file:
            base_date = "2025-10-23"
        elif "20230614" in source_file:
            base_date = "2023-06-14"
        else:
            base_date = "기준일 미기재"

    raw_id = (row.get("pledge_id") or row.get("관리번호") or row.get("순번") or row.get("번호") or str(idx)).strip()
    pledge_id = f"{meta['prefix']}-{idx:03d}" if raw_id.isdigit() else f"{meta['prefix']}-{raw_id}"

    candidate = (row.get("candidate") or meta["candidate"]).strip()
    party = (row.get("party") or meta["party"]).strip()
    region = (row.get("region") or meta["region"]).strip()

    explicit_raw_text = (row.get("raw_text") or "").strip()
    if explicit_raw_text:
        raw_text = explicit_raw_text
    else:
        field_part = f"원본분야: {raw_category} / " if raw_category else ""
        raw_text = (
            f"{title} ({field_part}담당부서: {department}, "
            f"추진현황: {status}, 기준일자: {base_date}, 출처: {source_file})"
        )

    return {
        "pledge_id": pledge_id,
        "source_id": raw_id,
        "candidate": candidate,
        "party": party,
        "region": region,
        "category": category,
        "raw_category": raw_category,
        "department": department,
        "status": status,
        "base_date": base_date,
        "title": title,
        "raw_text": raw_text,
        "source_file": source_file,
    }


def load_directory(raw_dir: Path) -> tuple[list[dict[str, Any]], list[str]]:
    """Load all CSV/XLSX files inside raw_dir and return normalized pledges and filenames."""
    files = sorted(
        [p for p in raw_dir.iterdir() if p.is_file() and p.suffix.lower() in (".csv", ".xlsx")]
    )
    if not files:
        raise FileNotFoundError(f"입력 데이터 파일을 찾을 수 없습니다: {raw_dir}")

    pledges: list[dict[str, Any]] = []
    source_files: list[str] = []
    for file_path in files:
        source_files.append(file_path.name)
        rows = (
            read_csv_rows(file_path)
            if file_path.suffix.lower() == ".csv"
            else read_xlsx_rows(file_path)
        )
        for idx, row in enumerate(rows, start=1):
            normalized = normalize_row(row, idx, file_path.name)
            if normalized["title"]:
                pledges.append(normalized)

    return pledges, source_files

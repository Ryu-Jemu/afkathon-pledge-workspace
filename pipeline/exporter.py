"""Aggregate precomputed pledge scores/classifications and export static JSON."""

from __future__ import annotations

import json
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def build_summary(
    pledges: list[dict[str, Any]],
    source_files: list[str],
    macro_indicators: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Compute pre-aggregated metrics for static Next.js rendering."""
    quadrant_counts = Counter(p["quadrant"] for p in pledges)
    category_counts = Counter(p["category"] for p in pledges)
    region_counts = Counter(p["region"] for p in pledges)

    by_candidate: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for item in pledges:
        by_candidate[item["candidate"]].append(item)

    candidate_stats: list[dict[str, Any]] = []
    for candidate, items in by_candidate.items():
        n = len(items)
        avg = lambda key: round(sum(x["scores"][key] for x in items) / n, 1)
        candidate_stats.append(
            {
                "candidate": candidate,
                "party": items[0]["party"],
                "region": items[0]["region"],
                "count": n,
                "avg_total": avg("total"),
                "avg_specificity": avg("specificity"),
                "avg_execution": avg("execution"),
                "avg_quantitative": avg("quantitative"),
                "avg_governance": avg("governance"),
                "avg_impact": round(sum(x["impact"]["score"] for x in items) / n, 1),
                "avg_sensitivity": round(sum(x["sensitivity"]["score"] for x in items) / n, 1),
            }
        )

    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source_files": source_files,
        "total_count": len(pledges),
        "categories": [k for k, _ in category_counts.most_common()],
        "regions": [k for k, _ in region_counts.most_common()],
        "quadrant_counts": {
            "Q1": quadrant_counts.get("Q1", 0),
            "Q2": quadrant_counts.get("Q2", 0),
            "Q3": quadrant_counts.get("Q3", 0),
            "Q4": quadrant_counts.get("Q4", 0),
        },
        "candidate_stats": candidate_stats,
        "macro_indicators": macro_indicators or [],
    }


def export_json(
    pledges: list[dict[str, Any]],
    source_files: list[str],
    output_paths: list[Path],
    macro_indicators: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Write the precomputed payload to one or more target JSON paths."""
    payload = {
        "summary": build_summary(pledges, source_files, macro_indicators),
        "pledges": pledges,
    }
    text = json.dumps(payload, ensure_ascii=False, indent=2)
    for path in output_paths:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return payload
